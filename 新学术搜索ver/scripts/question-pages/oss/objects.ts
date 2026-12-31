import diffusion from './diffusion.json' with { type: 'json' };
import { faqContent } from './faq-content.ts';

export type Section = 'research' | 'faq';
export type Locale = 'zh' | 'en';
export type Route = { locale: Locale; section: Section; slug: string };
export type Link = { slug: string; title: string };
type Fields = Record<string, unknown>;

function fields(value: unknown): Fields {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected JSON object');
  return value as Fields;
}

function text(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Missing text');
  return value.trim();
}

function array(value: unknown, min = 1): unknown[] {
  if (!Array.isArray(value) || value.length < min) throw new Error('Invalid collection');
  return value;
}

function identifier(value: unknown) {
  if (typeof value !== 'string' || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(value)) throw new Error('Invalid slug');
  return value;
}

export function keys({ section, locale, slug }: Route) {
  identifier(slug);
  if (!['zh', 'en'].includes(locale) || !['faq', 'research'].includes(section)) throw new Error('Invalid route');
  const suffix = locale === 'zh' ? '.zh.json' : '.json';
  if (section === 'faq') return ['faq/' + slug + '/article' + suffix];
  return ['research/' + (locale === 'zh' ? 'zh/' : '') + slug + '.json',
    'alternate/' + slug + suffix];
}

function link(value: unknown): Link {
  const entry = fields(value);
  return { slug: identifier(entry.slug), title: text(entry.title) };
}

const publicationHosts = new Set([
  'arxiv.org', 'www.semanticscholar.org', 'pubmed.ncbi.nlm.nih.gov', 'proceedings.mlr.press',
  'proceedings.iclr.cc', 'search.proquest.com', 'escholarship.org', 'hdl.handle.net',
  'api.taylorfrancis.com', 'www.jetir.org', 'doi.org',
]);

function original(p: Fields) {
  const doi = typeof p.doi === 'string' && p.doi.replace(/^https?:\/\/doi\.org\//i, '');
  if (doi && /^10\.\d{4,9}\/[^\s]+$/.test(doi)) return 'https://doi.org/' + doi.split('/').map(encodeURIComponent).join('/');
  if (typeof p.url !== 'string' || !URL.canParse(p.url)) return;
  const url = new URL(p.url);
  if (url.protocol === 'https:' && !url.username && !url.password && !url.port && [...url.searchParams.keys()].every(key =>
    ['pq-origsite', 'cbl', 'identifierName', 'identifierValue', 'type'].includes(key)) && publicationHosts.has(url.hostname)) return url.href;
}

function researchBody(row: Fields, { locale, slug }: Route) {
  // Both prefixes may contain the same slug. A review is not an answer, even
  // when its title matches. Require the actual answer + section + paper schema.
  if (row.pageType && !['research_synthesis', 'research_question'].includes(text(row.pageType))) {
    throw new Error('Unsupported research page type');
  }
  const review = slug === diffusion.slug ? diffusion[locale] : undefined;
  const sections = array(row.sections).map(value => {
    const section = fields(value);
    return { id: identifier(section.id), heading: text(section.heading), paragraphs: array(section.paragraphs).map(text) };
  });
  if (new Set(['sources', 'related', ...sections.map(s => s.id)]).size !== sections.length + 2) {
    throw new Error('Duplicate section anchor');
  }
  const papers = array(row.papers).map((value, index) => {
    const p = fields(value);
    const number = index + 1;
    if (p.number !== number) throw new Error('Invalid paper number');
    const id = text(p.id);
    const edit = review?.papers[index];
    if (review && (edit?.id !== id || edit.number !== number)) throw new Error('Reviewed paper changed');
    const url = edit?.url ?? original(p);
    const reader = typeof p.wispaperUrl === 'string' && /^https:\/\/(?:www\.)?wispaper\.ai\/app\/library\/files\/(?:[a-zA-Z0-9-]+|pubmed:\d+)$/.test(p.wispaperUrl)
      ? p.wispaperUrl : undefined;
    return {
      number, title: edit?.title ?? text(p.title), finding: edit?.finding ?? text(p.finding),
      authors: p.authors ? text(p.authors).replace(/[\w.+'-]+@[\w.-]+\.[a-z]{2,}/gi, '').trim() : undefined, journal: p.journal ? text(p.journal) : undefined,
      year: typeof p.year === 'number' && Number.isInteger(p.year) ? p.year : undefined, url,
      reader: edit ? (edit.reader && url ? 'https://wispaper.ai/app/library/parser?url=' + encodeURIComponent(url) : undefined) : reader,
    };
  });
  const answer = text(fields(row.hero).direct_answer);
  if (review && (review.papers.length !== papers.length || review.sections.length !== sections.length ||
    sections.some((s, i) => s.id !== review.sections[i].id))) throw new Error('Reviewed evidence changed');
  const body = { answer: review?.answer ?? answer, sections: review?.sections ?? sections, papers };
  for (const line of [body.answer, ...body.sections.flatMap(s => s.paragraphs)]) {
    for (const [, ref] of line.matchAll(/\[(\d+)\]/g)) {
      if (!papers[Number(ref) - 1]) throw new Error('Unresolved citation ' + ref);
    }
  }
  return body;
}

export function normalize(route: Route, key: string, data: unknown) {
  const { locale, section, slug } = route;
  const row = fields(data);
  const title = text(row.title);
  if (!keys(route).includes(key) || row.slug !== slug || (row.lang != null && row.lang !== locale) ||
      (locale === 'zh') !== /\p{Script=Han}/u.test(title)) throw new Error('Object does not match route or language');
  const publishedAt = text(row.publishedAt);
  if (!/^\d{4}-\d\d-\d\d$/.test(publishedAt) || new Date(publishedAt).toISOString().slice(0, 10) !== publishedAt) {
    throw new Error('Invalid publication date');
  }
  const extra = fields(row.extraData);
  const related = new Map<string, Link>();
  for (const item of array(extra.relatedArticles ?? [], 0)) {
    const entry = link(item);
    if (entry.slug !== slug) related.set(entry.slug, entry);
  }
  const base = { source: key.split('/')[0], title, publishedAt, slug, category: text(row.category), description: text(row.description),
    related: [...related.values()] };
  if (section === 'faq') {
    if (row.category !== 'FAQ') throw new Error('Not a FAQ');
    const content = faqContent(locale, slug, text(row.content));
    const intro = content.intro;
    // Unedited descriptions are often a fixed prefix cut mid-word.
    const description = intro && (content.title || !/[。.!！?？]$/.test(base.description)) ? intro : base.description;
    const answer = { ...base, title: content.title ?? title, description,
      section, tags: content.tags ?? array(row.tags, 0).map(text), intro, body: content.body,
      previous: extra.prevArticle ? link(extra.prevArticle) : null, next: extra.nextArticle ? link(extra.nextArticle) : null } as const;
    if (/open access button|bypass expensive paywalls|绕过昂贵的付费墙/i.test(answer.description + answer.body)) {
      throw new Error('Outdated access guidance needs review');
    }
    return answer;
  }
  const review = slug === diffusion.slug ? diffusion[locale] : undefined;
  return { ...base, section, ...researchBody(row, route), description: review?.description ?? base.description,
    keywords: review?.keywords ?? [base.category, title],
    related: review ? review.related.map(slug => ({ slug, title: '' })) : base.related } as const;
}

export type Answer = ReturnType<typeof normalize>;
export type Library = Record<Locale, Record<Section, Record<string, Answer>>>;

export async function getObject(key: string) {
  // Only the server knows storage locations. A missing configuration means
  // that this edition can use the public page fallback, not a remote default.
  const roots: Record<string, string | undefined> = {
    research: process.env.RESOURCE_RESEARCH_BASE,
    alternate: process.env.RESOURCE_RESEARCH_ALT_BASE,
    faq: process.env.RESOURCE_FAQ_BASE,
  };
  const [source, ...parts] = key.split('/');
  const root = roots[source];
  if (!root) return null;
  const base = new URL(root);
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash ||
      !base.pathname.endsWith('/') || parts.some(part => !/^[a-z0-9-][a-z0-9.-]*$/.test(part))) {
    throw new Error('Expected HTTPS directory and relative object path');
  }
  const response = await fetch(new URL(parts.join('/'), base), { redirect: 'error', signal: AbortSignal.timeout(12000) });
  if (response.status === 404) { await response.body?.cancel(); return null; }
  if (!response.ok || !response.body) throw new Error('OSS HTTP ' + response.status);
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > 2_097_152) throw new Error('Oversize object');
    chunks.push(chunk);
  }
  return fields(JSON.parse(Buffer.concat(chunks).toString()));
}

// A missing primary may use a compatible secondary. Never merge their papers,
// substitute an unrelated review, or mask a transport or validation failure.
export async function loadAnswer(route: Route, get: (key: string) => Promise<unknown> = getObject) {
  for (const key of keys(route)) {
    const data = await get(key);
    if (data !== null) return normalize(route, key, data);
  }
  return null;
}
