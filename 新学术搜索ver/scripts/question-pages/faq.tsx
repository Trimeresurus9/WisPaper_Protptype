import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { QuestionPage } from '../../src/components/questions/routes';
import { questionHead } from './metadata';
import type { Answer, Link } from './oss/objects';
import { linkTitle } from './oss/library';

export function renderFaq(page: QuestionPage, item: Extract<Answer, { section: 'faq' }>, fullTextGuide: string) {
  const { locale } = page;
  const zh = locale === 'zh';
  const path = '/' + locale + '/faq';
  const date = new Date(item.publishedAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US',
    { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

  function adjacent(link: Link, next: boolean) {
    return <a className={'FAQDetailPage_nav-link__sLFQR' + (next ? ' FAQDetailPage_nav-link-next__O3D_7' : '')}
      href={path + '/' + link.slug}>
      {!next && <span className="FAQDetailPage_nav-icon__210Xr">←</span>}
      <div className="FAQDetailPage_nav-content__5LNBN">
        <span className="FAQDetailPage_nav-label__jH1cI">{next ? (zh ? '下一篇' : 'Next') : (zh ? '上一篇' : 'Previous')}</span>
        <span className="FAQDetailPage_nav-title__5ycvg">{linkTitle(page, link)}</span>
      </div>
      {next && <span className="FAQDetailPage_nav-icon__210Xr">→</span>}
    </a>;
  }

  // Only allow-listed Markdown output or the locally reviewed full-text guide.
  return questionHead(page, item.title, item.description, item.tags, undefined, { datePublished: item.publishedAt }) + renderToStaticMarkup(
    <div className="FAQDetailPage_container__X_B7n">
      <div className="FAQDetailPage_header-wrapper__OtCOI"><header/><div className="Header_header-spacer__Uhs11" aria-hidden="true"/></div>
      <div className="FAQDetailPage_content__3sgyx">
        <main className="FAQDetailPage_inner__In5RL">
          <nav className="FAQDetailPage_breadcrumbs__9sz3l" aria-label={zh ? '面包屑' : 'Breadcrumb'}>
            <a href={'/' + locale + '/home'}>{zh ? '首页' : 'Home'}</a><span>/</span>
            <a href={path}>{zh ? '常见问题' : 'FAQ'}</a>
          </nav>
          <article className="FAQDetailPage_main-content__XyNb3" data-source="object">
            <div className="FAQDetailPage_faq-detail__1y_3f">
              <h1 className="FAQDetailPage_title__KC8JM">{item.title}</h1>
              <div className="FAQDetailPage_meta__xJfYb">
                <time className="FAQDetailPage_date__WBCNf" dateTime={item.publishedAt}>{date}</time>
                <div className="FAQDetailPage_tags__YnvAR">
                  {item.tags.map(tag => <span key={tag} className="FAQDetailPage_tag__oEZPV">{tag}</span>)}
                </div>
              </div>
              <div className="FAQDetailPage_article-content__YIL2u">
                {item.intro && <p>{item.intro}</p>}
                <div dangerouslySetInnerHTML={{ __html: item.body ?? fullTextGuide }}/>
              </div>
              <nav className="FAQDetailPage_article-navigation__UWX_q">
                {item.previous && adjacent(item.previous, false)}
                {item.next && adjacent(item.next, true)}
              </nav>
            </div>
          </article>
          <aside className="FAQDetailPage_sidebar__dhjEG">
            <div className="FAQDetailPage_ad-block__OCxOe" data-agent-card=""/>
            {item.related.length > 0 && <nav className="FAQDetailPage_related-articles___OqRl">
              <h2 className="FAQDetailPage_related-title__NOLFu">{zh ? '相关问题' : 'Related questions'}</h2>
              <ul className="FAQDetailPage_related-list__oCgAl">
                {item.related.map(link => <li key={link.slug}><a href={path + '/' + link.slug}>{linkTitle(page, link)}</a></li>)}
              </ul>
            </nav>}
          </aside>
        </main>
        <footer/>
      </div>
    </div>
  );
}
