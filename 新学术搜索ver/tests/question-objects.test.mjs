// Node 22.18+ • node --test tests/question-objects.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { keys, loadAnswer, normalize } from '../scripts/question-pages/oss/objects.ts';

const snapshot = JSON.parse(await readFile(new URL('../scripts/question-pages/oss/snapshot.json', import.meta.url), 'utf8'));
test('the public snapshot contains no storage keys, contacts or signed query parameters', () => {
  assert.doesNotMatch(JSON.stringify(snapshot), /"key":|[\w.+-]+@[\w.-]+\.[a-z]{2,}|[?&](?:x-oss-|signature=|accesskey|token=)/i);
});

const route = { section: 'research', locale: 'en', slug: 'example-question' };
const sample = {
  title: 'A question?', slug: route.slug, publishedAt: '2026-05-25', category: 'Science',
  description: 'Summary', hero: { direct_answer: 'Answer [1]' }, extraData: {},
  sections: [{ id: 'chapter', heading: 'Evidence', paragraphs: ['Text [1]'] }],
  papers: [{ number: 1, id: 'p1', title: 'Article', finding: 'Result', doi: '10.1234/example' }],
};

test('the saved bilingual routes point to distinct, traceable objects with valid citations', () => {
  for (const section of ['faq', 'research']) {
    const pages = snapshot.index[section].pages.flat();
    assert.equal(new Set(pages).size, pages.length);
    assert.deepEqual(Object.keys(snapshot.articles.zh[section]), Object.keys(snapshot.articles.en[section]));
    for (const locale of ['zh', 'en']) {
      const entries = snapshot.articles[locale][section];
      for (const slug of pages) assert.ok(entries[slug]?.title, slug);
      for (const [slug, item] of Object.entries(entries)) {
        assert.equal(slug, item.slug);
        assert.ok(keys({ section, locale, slug }).some(key => key.startsWith(item.source + '/')));
        if (section === 'faq') {
          assert.doesNotMatch(item.body ?? '', /<script| onerror=|Open Access Button|javascript:/i);
          continue;
        }
        for (const line of [item.answer, ...item.sections.flatMap(s => s.paragraphs)]) {
          for (const [, n] of line.matchAll(/\[(\d+)\]/g)) assert.equal(item.papers[+n - 1]?.number, +n);
        }
      }
    }
  }
});

test('a second key is read only on a 404; a review or mismatched edition cannot fill a question', async () => {
  const [primary, secondary] = keys(route);
  const calls = [];
  const hit = await loadAnswer(route, async key => { calls.push(key); return sample; });
  assert.deepEqual(calls, [primary]);
  assert.equal(hit.source, 'research');
  const next = await loadAnswer(route, async key => key === primary ? null : sample);
  assert.equal(next.source, 'alternate');
  assert.equal(next.papers[0].url, 'https://doi.org/10.1234/example');
  await assert.rejects(loadAnswer(route, async key => key === primary ? null : { ...sample, pageType: 'review' }));
  for (const invalid of [{ slug: 'other' }, { lang: 'zh' }, { hero: {} }, { papers: [] },
    { hero: { direct_answer: 'Invalid [2]' } }, { sections: [...sample.sections, ...sample.sections] }]) {
    assert.throws(() => normalize(route, primary, { ...sample, ...invalid }));
  }
  assert.throws(() => keys({ ...route, slug: '../elsewhere' }));
  const paper = { ...sample.papers[0], doi: '', url: 'javascript:alert(1)', wispaperUrl: 'https://www.wispaper.ai@invalid.example/path' };
  const [clean] = normalize(route, primary, { ...sample, papers: [paper] }).papers;
  assert.equal(clean.url, undefined);
  assert.equal(clean.reader, undefined);
});

test('FAQ Markdown keeps readable text but cannot insert markup, arbitrary external links or unsafe navigation', () => {
  const faq = { ...route, section: 'faq' };
  const [key] = keys(faq);
  const row = { ...sample, category: 'FAQ', tags: ['Reading'], content:
    'Start here.\n\n### Next\n\n**Keep** [words](https://evil.invalid) [search](https://www.wispaper.ai/en/scholar-search) <script>bad()</script> ![pic](https://evil.invalid/pic)' };
  const result = normalize(faq, key, row);
  assert.match(result.body, /<h2>Next<\/h2>.*<strong>Keep<\/strong>.*words.*href="https:\/\/wispaper.ai\/en\/scholar-search"/s);
  assert.doesNotMatch(result.body, /<script|<img|evil.invalid/);
  assert.throws(() => normalize(faq, key, { ...row, extraData: { relatedArticles: [{ slug: '//evil.invalid', title: 'x' }] } }));
});
