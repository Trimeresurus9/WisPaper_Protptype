import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { deserialize, serialize } from 'node:v8';
import type { Preview, ShareLink, Shared } from '../src/components/image-share/types';

type Entry = ShareLink & {
  owner: string;
  work: string;
  status: string;
  preview: Preview;
};

// Older SVG snapshots kept one path separate from the base. Their poster
// contains the complete drawing, at the same resolution as the base.
export function resultPreview(e: Entry): Preview {
  const { width, height, poster, base, text } = e.preview;
  return e.format === 'svg'
    ? { width, height, base: poster, poster }
    : { width, height, base, poster, text };
}

export function metadata({ id, format, revision }: Entry): ShareLink {
  return { id, format, revision };
}

export function visible(e: Entry): Shared {
  const path = '/share-preview/' + e.id + '/';
  return {
    ...metadata(e), title: '', byline: '',
    preview: { ...resultPreview(e), poster: path + 'poster', base: path + 'base' },
  };
}

type Snapshot = {
  entries: Map<string, Entry>;
  revision: number;
};

// Keep the original store intact, including retired records. Only link
// snapshots are visible to readers or eligible for updates and revocation.
export function openSnapshots(port: number) {
  const directory = join(homedir(), '.local', 'share', 'wispaper-image-shares');
  const file = join(directory, port + '.bin');
  const read = (): Snapshot => existsSync(file) ? deserialize(readFileSync(file)) : {
    entries: new Map(), revision: 0,
  };
  let state = read();
  function save() {
    try {
      mkdirSync(directory, { recursive: true, mode: 0o700 });
      writeFileSync(file + '.tmp', serialize(state), { mode: 0o600 });
      renameSync(file + '.tmp', file);
    } catch (error) {
      state = read();
      throw error;
    }
  }

  function get(id: string) {
    const entry = state.entries.get(id);
    return entry?.status === 'link' ? entry : undefined;
  }

  function forWork(owner: string, work: string) {
    for (const entry of state.entries.values()) {
      if (entry.status === 'link' && entry.owner === owner && entry.work === work) return entry;
    }
  }

  function put(data: Omit<Entry, 'status' | 'revision'>) {
    const entry = { ...data, status: 'link', revision: ++state.revision };
    state.entries.set(entry.id, entry);
    save();
    return metadata(entry);
  }

  function remove(entry: Entry) {
    state.entries.delete(entry.id);
    save();
  }

  return { get, forWork, put, remove };
}
