// Node 22.18+ • node scripts/question-pages/oss/refresh.mts [--section faq|research] [--slug <slug>]
// Fetch only the first two public index pages, editorial selections and known
// search hits. OSS has no anonymous ListObjects API; HTML supplies IDs, not answers.
import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { parse } from 'parse5';
import { attribute, find, text } from '../nodes.ts';
import { getObject, loadAnswer, type Route, type Locale, type Section, type Library } from './objects.ts';
import headlines from '../directory/titles.json' with { type: 'json' };
import selection from '../directory/zh-research.json' with { type: 'json' };
import tasks from '../directory/faq-tasks.json' with { type: 'json' };
import diffusion from './diffusion.json' with { type: 'json' };

const { values } = parseArgs({ options: {
  section: { type: 'string' }, slug: { type: 'string' }, 'from-dir': { type: 'string' },
} });
const dir = values['from-dir'];
const output = join(import.meta.dirname, 'snapshot.json');
const locales = ['zh', 'en'] as const;
const sections = ['research', 'faq'] as const;
type Snapshot = { index: Record<Section, { pages: string[][]; totalPages: number }>; articles: Library };
const selected = sections.filter(section => !values.section || values.section === section);
if (!selected.length || (values.slug && !values.section)) throw new Error('Specify --section research or --section faq');

async function discover(section: Section, locale: Locale, page: number) {
  const path = '/' + locale + '/' + section;
  const html = dir ? await readFile(join(dir, 'index', locale + '-' + section + '-' + page + '.html'), 'utf8')
    : await fetch('https://wispaper.ai' + path + (page > 1 ? '?page=' + page : ''),
      { redirect: 'error', signal: AbortSignal.timeout(15000) }).then(res => {
        if (!res.ok) throw new Error('Index HTTP ' + res.status);
        return res.text();
      });
  const root = parse(html);
  const faq = section === 'faq';
  const links = find(root, faq ? 'FAQList_faq-item' : 'List_research-item');
  const slugs = links.map(item => {
    const href = attribute(item, 'href');
    if (!href.startsWith(path + '/')) throw new Error('Unrecognized directory link');
    return href.slice(path.length + 1);
  });
  const pager = find(root, faq ? 'FAQList_pagination' : 'List_pagination')[0];
  const total = faq ? Number(find(pager, 'FAQList_page-number').at(-1)?.childNodes.map(text).join(''))
    : Number(text(pager).match(/\/\s*(\d+)/)?.[1]);
  if (!Number.isInteger(total) || total < page || links.length !== (faq ? 30 : 60)) throw new Error('Index contract changed: ' + path);
  return { slugs, total };
}

async function index(section: Section) {
  const [zh, en] = await Promise.all(locales.map(async locale =>
    [await discover(section, locale, 1), await discover(section, locale, 2)]));
  if (JSON.stringify(zh) !== JSON.stringify(en) || zh[0].total !== zh[1].total) throw new Error('Directory editions diverged');
  const pages = zh.map(p => p.slugs);
  const pinned = section === 'faq' ? tasks.flatMap(t => t.slugs)
    : [selection.lead, ...selection.topics.flatMap(t => t.stories)].map(post => post.href.split('/').pop()!);
  if (pinned.some(slug => !pages[0].includes(slug)) || new Set(pages.flat()).size !== pages.flat().length) {
    throw new Error('Review the paginated index before replacing a pinned or duplicate question');
  }
  return { pages, totalPages: zh[0].total };
}

async function local(key: string) {
  try { return JSON.parse(await readFile(join(dir!, key), 'utf8')); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}
async function read(route: Route) {
  if (dir) return loadAnswer(route, local);
  return loadAnswer(route, async key => {
    try { return await getObject(key); }
    catch (error) {
      if (!(error instanceof TypeError || error instanceof DOMException)) throw error;
      return getObject(key);
    }
  });
}

const empty = () => ({ research: {}, faq: {} });
const snapshot: Snapshot = values.section
  ? JSON.parse(await readFile(output, 'utf8'))
  : { index: {} as Snapshot['index'], articles: { zh: empty(), en: empty() } };
const jobs: Route[] = [];
for (const section of selected) {
  if (!values.slug) snapshot.index[section] = await index(section);
  const slugs = new Set(snapshot.index[section].pages.flat());
  if (section === 'research') {
    for (const href of Object.keys(headlines)) if (href.startsWith('/zh/research/')) slugs.add(href.split('/')[3]);
    for (const slug of [...diffusion.zh.related, ...diffusion.en.related]) slugs.add(slug);
  }
  if (values.slug && !slugs.has(values.slug)) throw new Error('Not in pinned index');
  for (const locale of locales) {
    if (!values.slug) snapshot.articles[locale][section] = {};
    for (const slug of values.slug ? [values.slug] : slugs) jobs.push({ locale, section, slug });
  }
}

const errors: string[] = [];
const counts = new Map<string, number>();
let cursor = 0;
async function worker() {
  while (cursor < jobs.length) {
    const route = jobs[cursor++];
    const { section, locale, slug } = route;
    try {
      const result = await read(route);
      if (!result) throw new Error('No matching OSS object');
      snapshot.articles[locale][section][slug] = result;
      const group = section + '/' + locale;
      counts.set(group, (counts.get(group) ?? 0) + 1);
    } catch (error) {
      errors.push([section, locale, slug, error instanceof SyntaxError ? 'invalid JSON' : String(error)].join(' '));
    }
  }
}

await Promise.all(Array.from({ length: 4 }, worker));
console.log(Object.fromEntries(counts));
if (errors.length) {
  console.error(errors.join('\n'));
  throw new Error('Refresh aborted; previous snapshot unchanged');
}
for (const { section, locale } of selected.flatMap(section => locales.map(locale => ({ section, locale })))) {
  const entries = snapshot.articles[locale][section];
  snapshot.articles[locale][section] = Object.fromEntries(Object.keys(entries).sort().map(k => [k, entries[k]]));
}
const pending = output + '.' + process.pid + '.tmp';
await writeFile(pending, JSON.stringify(snapshot, null, 2) + '\n');
await rename(pending, output);
console.log('Refreshed ' + jobs.length + ' answers');
