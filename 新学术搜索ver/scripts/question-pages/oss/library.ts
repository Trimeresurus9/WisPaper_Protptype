import type { QuestionPage } from '../../../src/components/questions/routes';
import type { DirectoryList } from '../directory/read';
import type { Library, Link, Section } from './objects';
import raw from './snapshot.json?raw';

// Server only. The static build and dev server read exactly the same edition.
const snapshot: { index: Record<Section, { pages: string[][]; totalPages: number }>; articles: Library } = JSON.parse(raw);
export const answers = snapshot.articles;

export function cachedAnswer({ locale, section, slug }: QuestionPage) {
  if (!slug || (section !== 'research' && section !== 'faq')) return;
  const articles = answers[locale][section];
  return Object.hasOwn(articles, slug) ? articles[slug] : undefined;
}

export function linkTitle(page: QuestionPage, item: Link) {
  return cachedAnswer({ ...page, slug: item.slug })?.title ?? item.title;
}

export function cachedList({ locale, section }: QuestionPage, number = '1'): DirectoryList | undefined {
  if (section !== 'research' && section !== 'faq') return;
  const index = snapshot.index[section];
  const n = Number(number);
  const slugs = index.pages[n - 1];
  if (!slugs) return;
  const path = '/' + locale + '/' + section;
  const posts = slugs.map(slug => ({ href: path + '/' + slug, title: answers[locale][section][slug].title }));
  const last = index.totalPages;
  const page = (target: number, title = String(target)) => ({
    title, active: n === target, href: target < 1 || target > last ? '' : path + (target === 1 ? '' : '?page=' + target),
  });
  const middle = section === 'research' ? [{ title: n + ' / ' + last, href: '', active: true }]
    : [...Array.from({ length: n + 1 }, (_, i) => page(i + 1)), page(0, '...'), page(last)];
  return { posts, term: '', pages: [page(n - 1, '‹'), ...middle, page(n + 1, '›')] };
}
