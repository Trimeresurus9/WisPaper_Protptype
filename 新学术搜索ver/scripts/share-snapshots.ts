import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { deserialize, serialize } from 'node:v8';
import type { Card, Managed, Preview, ReviewItem, Shared } from '../src/components/image-share/types';
import { consentVersion } from '../src/components/image-share/consent';

export type Entry = Omit<Managed, 'views' | 'trials'> & {
  owner: string;
  views: Set<string>;
  trials: Set<string>;
  consent?: { version: string; granted: number; original?: boolean; snapshot: string };
  published?: number;
};

export function authorized(e: Entry) {
  // Check the original scope on legacy approvals without exposing the old attachment.
  const hadAttachment = 'original' in e.preview && !!e.preview.original;
  return e.locale && e.consent?.version === consentVersion && e.consent.snapshot === e.id &&
    e.consent.granted > 0 && !!e.consent.original === hadAttachment;
}

export function isPublic(e: Entry) {
  return e.status === 'published' && e.published && authorized(e);
}

function imagePath(e: Entry, part: string) {
  return (e.status === 'link' ? '/share-preview/' : '/community-preview/') + e.id + '/' + part;
}

export function card(e: Entry): Card {
  const { id, format, title, byline, locale, caption } = e;
  return { id, format, title, byline, locale, caption, poster: imagePath(e, 'poster') };
}

// Older SVG snapshots kept one path separate from the base. Their poster
// contains the complete drawing, at the same resolution as the base.
export function resultPreview(e: Entry): Preview {
  const { width, height, poster, base, text } = e.preview;
  return e.format === 'svg'
    ? { width, height, base: poster, poster }
    : { width, height, base, poster, text };
}

export function visible(e: Entry, author = false): Shared {
  const { id, format, title, byline, locale, caption, revision } = e;
  const preview = resultPreview(e);
  return {
    id, format, title, byline, locale, caption, revision,
    preview: author ? preview : { ...preview, poster: imagePath(e, 'poster'), base: imagePath(e, 'base') },
  };
}

export function reviewItem(e: Entry): ReviewItem {
  const { id, format, title, byline, locale, caption, status, reports } = e;
  return { id, format, title, byline, locale, caption, status, reports, preview: resultPreview(e) };
}

export function managed(e: Entry): Managed {
  return { ...visible(e, true), work: e.work, status: e.status, reason: e.reason,
    reports: e.reports, views: e.views.size, trials: e.trials.size };
}

type Snapshot = {
  entries: Map<string, Entry>;
  gone: Set<string>;
  flags: Map<string, string[]>;
  revision: number;
};

// Local prototype only. Keep snapshots outside both the Vite root and static
// build; replace a complete file atomically, including revocation tombstones.
export function openSnapshots(port: number) {
  const directory = join(homedir(), '.local', 'share', 'wispaper-image-shares');
  const file = join(directory, port + '.bin');
  const read = (): Snapshot => existsSync(file) ? deserialize(readFileSync(file)) : {
    entries: new Map(), gone: new Set(), flags: new Map(), revision: 0,
  };
  const state = read();
  for (const e of state.entries.values()) {
    if (e.status === 'link' || authorized(e)) continue;
    if (e.status === 'published') state.gone.add(e.id);
    e.status = 'returned';
    e.reason = e.locale === 'en' ? 'Please confirm the new publication terms.' : '公开范围已更新，请重新确认授权。';
  }
  function save() {
    try {
      mkdirSync(directory, { recursive: true, mode: 0o700 });
      writeFileSync(file + '.tmp', serialize(state), { mode: 0o600 });
      renameSync(file + '.tmp', file);
    } catch (error) {
      Object.assign(state, read());
      throw error;
    }
  }
  const published = () => [...state.entries.values()].filter(isPublic)
    .sort((a,b) => b.published! - a.published! || b.revision - a.revision)
    .map(card);
  return { state, save, published };
}
