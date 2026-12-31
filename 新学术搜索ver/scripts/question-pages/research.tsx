import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArrowUpRight, BookText, Check } from 'lucide-react';
import type { QuestionPage } from '../../src/components/questions/routes';
import type { Answer } from './oss/objects';
import { linkTitle } from './oss/library';
import { questionHead } from './metadata';

type Research = Extract<Answer, { section: 'research' }>;

function paragraph(value: string) {
  return <p>{value.split(/(\[\d+\])/g).map((part, index) => index % 2
    ? <a key={index} className="ResearchPage_citation__pDSQA" href={'#paper-' + Number(part.slice(1, -1))}>{part}</a>
    : part)}</p>;
}

function Reference({ paper, zh }: { paper: Research['papers'][number]; zh: boolean }) {
  const { number, title, finding, authors, journal, year, url, reader } = paper;
  return <article id={'paper-' + number} className="ResearchPage_paper-item__87uu8">
    <div className="ResearchPage_paper-number__dkQWM">{number}</div>
    <div className="ResearchPage_paper-body__WAynJ">
      <h3 className="ResearchPage_paper-title___Ibqw">{title}</h3>
      <p className="ResearchPage_paper-finding__JUB7C">{finding}</p>
      <div className="ResearchPage_paper-footer__hkqht">
        <div className="ResearchPage_paper-meta__DlFds">
          {year && <strong>{year}</strong>}
          {authors && <>{year && ' · '}{authors}</>}
          {journal && <>{(year || authors) && ' · '}<em>{journal}</em></>}
        </div>
        {(url || reader) && <div className="ResearchPage_paper-actions__r0gPv">
          {url && <a className="ResearchPage_paper-action__5N_NJ" href={url} target="_blank" rel="noopener noreferrer">
            <ArrowUpRight aria-hidden="true"/>{zh ? '原文' : 'Original'}
          </a>}
          {reader && <a className="ResearchPage_paper-action__5N_NJ ResearchPage_primary__JftxF" data-reader=""
            href={reader} target="_blank" rel="noopener noreferrer"><BookText aria-hidden="true"/>WisPaper</a>}
        </div>}
      </div>
    </div>
  </article>;
}

export function renderResearch(page: QuestionPage, item: Research) {
  const { locale } = page;
  const zh = locale === 'zh';
  const path = '/' + locale + '/research';
  const sources = zh ? '本文引用的文献' : 'Sources used in this answer';
  const related = zh ? '相关研究问题' : 'Related research questions';
  const count = item.papers.length;
  const citation = item.papers.map(paper => paper.url ?? paper.title);
  return questionHead(page, item.title, item.description, item.keywords, undefined,
    { datePublished: item.publishedAt, citation }) + renderToStaticMarkup(
    <div className="ResearchPage_container__Qqf_5">
      <div className="ResearchPage_header-wrapper__EqdS_"><header/><div className="Header_header-spacer__Uhs11" aria-hidden="true"/></div>
      <div className="ResearchPage_body__mF39Z">
        <main className="ResearchPage_content__Kd_43">
          <nav className="ResearchPage_breadcrumb__kv7Wo" aria-label="Breadcrumb">
            <a href={'/' + locale + '/home'}>{zh ? '首页' : 'Home'}</a><span>/</span>
            <a href={path}>{zh ? '研究问题' : 'Research Questions'}</a>
          </nav>
          <article className="ResearchPage_article__cGzhc" data-source="object">
            <div className="ResearchPage_hero-left__FfsjN">
              <h1>{item.title}</h1>
              <p className="ResearchPage_intro__7dmDy">{item.description}</p>
              <div className="research-meta">
                <span>{zh ? '发布于 ' : 'Published '}<time dateTime={item.publishedAt}>{item.publishedAt}</time></span>
                <a className="ResearchPage_evidence-summary__5HReu" href="#sources">
                  <strong>{count}</strong>{' '}<span>{zh ? '篇文献引用' : count === 1 ? 'source cited' : 'sources cited'}</span>
                </a>
              </div>
              <div className="ResearchPage_answer-card__mrm99">
                <div className="ResearchPage_answer-label__cuYaf"><Check aria-hidden="true"/>{zh ? '直接答案' : 'Direct answer'}</div>
                {paragraph(item.answer)}
              </div>
            </div>
            {item.sections.map(section => <section key={section.id} className="ResearchPage_section__PiDQM" id={section.id}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((p, i) => <React.Fragment key={i}>{paragraph(p)}</React.Fragment>)}
            </section>)}
            <section className="ResearchPage_section__PiDQM" id="sources">
              <h2>{sources}</h2>
              <p>{zh ? '本文由 WisPaper 驱动的搜索和论文分析生成。' : 'This article was generated with WisPaper-powered search and paper analysis.'}</p>
              <div className="ResearchPage_content-box__gQnR_">
                <div className="ResearchPage_paper-list__a7d1r">{item.papers.map(paper =>
                  <Reference key={paper.number} paper={paper} zh={zh}/>)}</div>
              </div>
            </section>
            {item.related.length > 0 && <section className="ResearchPage_section__PiDQM" id="related">
              <h2>{related}</h2>
              <div className="ResearchPage_content-box__gQnR_">
                <ul className="ResearchPage_related-list__fylpk">
                  {item.related.map(link => <li key={link.slug}>
                    <a href={path + '/' + link.slug}>{linkTitle(page, link)}</a>
                  </li>)}
                </ul>
              </div>
            </section>}
          </article>
          <aside className="ResearchPage_side__aULrv" aria-label="Research navigation">
            <div className="ResearchPage_sticky___IrMy">
              <section className="ResearchPage_side-card__6Cgdn ResearchPage_product-card__CCkEA" data-agent-card=""/>
              <details className="ResearchPage_side-card__6Cgdn" open>
                <summary>{zh ? '本页内容' : 'On this page'}</summary>
                <nav className="ResearchPage_toc__ot_6m">
                  {item.sections.map(s => <a key={s.id} href={'#' + s.id}>{s.heading}</a>)}
                  <a href="#sources">{sources}</a>
                  {item.related.length > 0 && <a href="#related">{related}</a>}
                </nav>
              </details>
            </div>
          </aside>
        </main>
        <footer/>
      </div>
    </div>
  );
}
