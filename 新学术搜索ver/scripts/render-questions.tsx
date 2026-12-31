import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BookOpenText, CircleHelp, Files, LayoutGrid, LibraryBig, MessageCircleQuestion, Monitor, NotebookText, UsersRound } from 'lucide-react';
import { academicResources } from '../src/components/feature-seo/academicResources';
import { featureLabels, imageFeatureOrigin } from '../src/components/feature-seo/routes';
import { WisPaperFooterLinks } from '../src/components/feature-seo/WisPaperFooterLinks';
import directoryStyles from '../src/components/feature-seo/resource-directory.css?inline';
import footerStyles from '../src/components/feature-seo/wispaper-footer.css?inline';
import { questionPath, type QuestionPage } from '../src/components/questions/routes';
import { extractPage, layoutResearch } from './question-pages/extract';
import { renderFaq } from './question-pages/faq';
import { renderResearch } from './question-pages/research';
import { answers, cachedAnswer, cachedList } from './question-pages/oss/library';
import { loadAnswer, type Answer } from './question-pages/oss/objects';
import { renderDirectory, type DirectoryRequest } from './question-pages/directory/render';
import { articleSlugs, renderBlog } from './question-pages/user-blog/render';
import { ReadingAction } from './question-pages/ReadingAction';

const origin = imageFeatureOrigin;
const examples = {
  research: Object.keys(answers.zh.research),
  faq: Object.keys(answers.zh.faq),
  'user-blog': articleSlugs('user-blog'),
  blog: articleSlugs('blog'),
};

// Local public snapshots and edited guide fragments. Live pages are sanitized by extractPage.
const snapshots = import.meta.glob<string>('./question-pages/*-{shell,faq-detail}.html', { query: '?raw', import: 'default', eager: true });

export function questionRoutes() {
  return (['zh', 'en'] as const).flatMap(locale =>
    (Object.keys(examples) as QuestionPage['section'][]).flatMap(section =>
      [undefined, ...examples[section], 'sitemap.xml'].map(slug => ({ locale, section, slug }))));
}

const menuIcons = {
  desktop: Monitor, 'literature-review': Files,
  research: MessageCircleQuestion, blog: BookOpenText, survey: LibraryBig,
  'user-blog': UsersRound, learn: NotebookText, examples: LayoutGrid, faq: CircleHelp,
};

function HeaderLinks({ page, mobile, products }: { page: QuestionPage; mobile?: boolean; products?: boolean }) {
  const { locale } = page;
  const entries = products ? [
    { slug: 'desktop', href: '/' + locale + '/desktop', label: 'Harness', published: false },
    { slug: 'literature-review', href: '/' + locale + '/literature-review', label: featureLabels['literature-review'][locale], published: false },
  ] as const : academicResources(locale);
  return <>{entries.map(({ slug, href, label, published }) => {
    const Icon = menuIcons[slug];
    return <a key={slug} href={href} className={mobile ? 'HomeHeader_quick-item__tfem_' : 'HomeHeader_sub-item__M_zsb'}
      aria-current={!page.slug && page.section === slug ? 'page' : undefined}
      target={published ? '_blank' : undefined} rel={published ? 'noopener noreferrer' : undefined}>
      {mobile ? <span>{label}</span> : <span className="HomeHeader_sub-item-label__I1ZFR">
        <span className="HomeHeader_sub-item-icon__0ChWI" aria-hidden="true"><Icon size={23} strokeWidth={1.4}/></span>
        {label}
      </span>}
    </a>;
  })}</>;
}

export function renderQuestions(page: QuestionPage, script: string, snapshot?: string, request?: DirectoryRequest, live?: Answer) {
  const { locale, section, slug } = page;
  if (slug === 'sitemap.xml') {
    const pages = questionRoutes().filter(p => p.locale === locale && p.section === section && p.slug !== slug);
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      pages.map(p => '  <url><loc>' + origin + questionPath(p) + '</loc></url>').join('\n') + '\n</urlset>\n';
  }

  const prefix = './question-pages/' + locale + '-';
  const blog = section === 'user-blog' || section === 'blog';
  const answer = live ?? cachedAnswer(page);
  const fragment = blog ? renderBlog(page, snapshot, request)
    : !slug ? renderDirectory(page, snapshot ?? '', request)
    : answer?.section === 'faq' ? renderFaq(page, answer, snapshots[prefix + 'faq-detail.html'])
    : answer?.section === 'research' ? renderResearch(page, answer)
    : snapshot && section === 'research' ? layoutResearch(snapshot) : snapshot;
  if (!fragment) return null;
  const shell = snapshots[prefix + 'shell.html'];
  const header = shell.slice(0, shell.indexOf('<footer'))
    .replace('<!--product-links-->', () => renderToStaticMarkup(<HeaderLinks page={page} products />))
    .replace('<!--mobile-product-links-->', () => renderToStaticMarkup(<HeaderLinks page={page} products mobile />))
    .replace('<!--resource-links-->', () => renderToStaticMarkup(<HeaderLinks page={page} />))
    .replace('<!--mobile-resource-links-->', () => renderToStaticMarkup(<HeaderLinks page={page} mobile />));
  // The desktop language control is hidden on phones. Keep the post's
  // content-language suffix when switching just the site chrome.
  const other = locale === 'zh' ? 'en' : 'zh';
  const menu = blog || !slug ? header.replace('<button type="button" aria-label="Close menu"', button =>
    renderToStaticMarkup(<a className="blog-language" lang={other} href={questionPath({ ...page, locale: other })}>
      {other === 'en' ? 'English' : '中文'}
    </a>) + button) : header;
  const footer = shell.slice(shell.indexOf('<footer'), shell.indexOf('</footer>') + 9)
    .replace('<!--footer-links-->', () => renderToStaticMarkup(<WisPaperFooterLinks locale={locale} active={slug ? undefined : section} />));
  const trigger = shell.slice(shell.indexOf('</footer>') + 9);
  const stylesheet = slug ? (blog ? 'research' : section) : 'index';
  const content = fragment
    .replace('<header></header>', () => menu)
    .replace('<footer></footer>', () => footer)
    .replace(/<(section|div) class="[^"]*" data-agent-card=""><\/\1>/, () => renderToStaticMarkup(<ReadingAction {...page}/>));
  const schema = {
    '@context': 'https://schema.org', inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
    '@type': 'WebSite', name: 'WisPaper', url: origin,
  };
  return '<!doctype html>\n<html lang="' + locale + '"><head><meta charset="utf-8">' +
    '<link rel="icon" href="/question-pages/logo.webp"><link rel="stylesheet" href="/question-pages/site.css">' +
    '<style>' + footerStyles + '</style>' +
    '<link rel="stylesheet" href="/question-pages/local.css">' +
    '<link rel="stylesheet" href="/question-pages/' + stylesheet + '.css">' +
    (slug ? '' : '<style>' + directoryStyles + '</style>') +
    (blog || slug ? '<link rel="stylesheet" href="/question-pages/reading.css">' : '') +
    (blog ? '' : '<script type="application/ld+json">' + JSON.stringify(schema) + '</script>\n') +
    content + trigger + '<script type="module" src="' + script + '"></script></body></html>';
}

// Search and distant page discovery use the public index. Some legacy FAQ
// hits have no OSS object; keep the sanitized website fallback distinguishable.
export async function serveQuestions(page: QuestionPage, query: URLSearchParams, script: string) {
  const { section, slug } = page;
  const url = new URL(questionPath(page), origin);
  const question = section === 'research' || section === 'faq';
  if (slug && slug !== 'sitemap.xml' && (slug.length > 204 || slug.startsWith('-'))) return null;
  if (!slug) {
    const term = query.get('q');
    const number = query.get('page');
    if ((term && term.length > 500) || (number && !/^[1-9]\d{0,5}$/.test(number))) return null;
    if (term) url.searchParams.set('q', term);
    if (number && number !== '1') url.searchParams.set('page', number);
  }
  const request = {
    term: url.searchParams.get('q') || '', number: url.searchParams.get('page') || '1', topic: query.get('topic'), paged: query.has('page') && section !== 'faq',
  };
  if (!slug && (!url.search || (!request.term && cachedList(page, request.number)))) {
    return renderQuestions(page, script, undefined, request);
  }
  if (slug === 'sitemap.xml' || (slug && examples[section].includes(slug))) return renderQuestions(page, script);

  if (slug && question) {
    if (slug.length > 200 || slug.startsWith('-')) return null;
    // Do not turn an invalid or temporarily unavailable live object into
    // an error page if a validated public article exists at the same route.
    const live = await loadAnswer({ locale: page.locale, section, slug }).catch(error => {
      console.warn('Unavailable OSS answer:', section, page.locale, slug, error.name);
      return null;
    });
    if (live) return renderQuestions(page, script, undefined, undefined, live);
  }
  if (slug && section === 'blog') return null;
  const unavailable = () => renderQuestions(page, script, undefined, { ...request, failed: true });
  let response: Response;
  let source: string;
  try {
    response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
    source = await response.text();
  } catch (error) {
    if (slug) throw error;
    return unavailable();
  }
  if (!response.ok && !slug) return unavailable();
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('WisPaper returned ' + response.status);
  let snapshot = section === 'user-blog' ? source : extractPage(source, slug && section === 'faq' ? page.locale : undefined);
  if (slug && question && snapshot) {
    const className = section === 'faq' ? 'FAQDetailPage_container__' : 'ResearchPage_container__';
    if (!snapshot.includes(className) || /open access button|bypass expensive paywalls|绕过昂贵的付费墙/i.test(snapshot)) return null;
    snapshot = snapshot.replace('<div class="' + className, '<div data-source="wispaper.ai" class="' + className);
  }
  const html = snapshot && renderQuestions(page, script, snapshot, request);
  return !slug && !html ? unavailable() : html;
}
