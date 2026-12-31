import { parse } from 'parse5';
import { matchQuestionPage, questionPath, type QuestionPage } from '../../../src/components/questions/routes';
import { attribute, text, find } from '../nodes';

type Link = { title: string; href: string };
export type DirectoryList = { posts: Link[]; pages: (Link & { active: boolean })[]; term: string };

export function readList(source: string, page: QuestionPage): DirectoryList | null {
  const faq = page.section === 'faq';
  const blog = page.section === 'blog' || page.section === 'user-blog';
  const [list] = find(parse(source), faq ? 'FAQList_container' : 'List_inner');
  if (!list) return null;
  const posts = find(list, faq ? 'FAQList_faq-item' : blog ? 'List_blog-item' : 'List_research-item').flatMap(item => {
    const href = attribute(item, 'href');
    const title = text(blog ? find(item, 'List_blog-text')[0] : item).trim();
    if (!title) return [];
    const route = matchQuestionPage(href, 'wispaper.ai');
    if (route?.section !== page.section || route.locale !== page.locale || !route.slug || route.slug === 'sitemap.xml') return [];
    return [{ title, href }];
  });

  const [input] = find(list, faq ? 'FAQList_search-input' : 'List_search');
  if (!input) return null;
  const term = attribute(input, 'value');
  const [pager] = find(list, faq ? 'FAQList_pagination' : 'List_pagination');
  const pages = (pager?.childNodes ?? []).flatMap(item => {
    if (!('tagName' in item)) return [];
    const raw = attribute(item, 'href');
    let href = '';
    if (raw) {
      const { pathname, searchParams } = new URL(raw, 'https://wispaper.ai');
      const number = searchParams.get('page');
      if (pathname !== questionPath(page) || (number && !/^\d+$/.test(number))) return [];
      const params = new URLSearchParams();
      if (term) params.set('q', term);
      if (number) params.set('page', number);
      href = pathname + (params.size ? '?' + params : '');
    }
    return [{ title: text(item), href, active: attribute(item, 'aria-current') === 'page' || attribute(item, 'class').includes('List_active__') }];
  });
  return { posts, pages, term };
}
