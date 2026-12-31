import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { imageFeatureOrigin } from '../../../src/components/feature-seo/routes';
import { questionPath, type QuestionPage } from '../../../src/components/questions/routes';
import { readPost, tabs, type Block, type Post } from './extract';
import { readList } from '../directory/read';
import { Directory, directoryTitle, localPosts, type DirectoryRequest } from '../directory/render';
import { readingIssue, subject } from '../directory/reading';
import { paperFor } from './papers';
import zhInsights from '../directory/zh-index.json';
import enInsights from '../directory/en-index.json';
import zhList from './zh-index.json';
import enList from './en-index.json';
import zhPost from './zh-post.json';
import enPost from './en-post.json';
import figureIndex from './figures.json';
import { coverPath, Illustration } from './Illustration';
import { studies } from './studies';

// Sanitized public editions. The file key binds the art and diagram to a specific
// post; a link change must never silently reuse a different paper's illustration.
const snapshots: Record<string, Post> = {
  ...import.meta.glob<Post>('./articles/*.json', { eager: true, import: 'default' }),
  './articles/zh-watermark.json': zhPost as Post,
  './articles/en-factors.json': enPost as Post,
};
const arXiv: Record<string, string> = {
  'jwst': '2603.05014',
  'black-hole': '2605.03922',
  'lensing': '2605.06321',
  'chaos': '2602.20021',
  'aletheia': '2602.21201',
  'skyreels': '2602.21818v1',
  'search-r1': '2602.19526',
  'distributed': '2602.22437',
  'geoworld': '2602.23058',
  'vgg': '2602.23361',
  'lessmimic': '2602.21723',
  'skillorchestra': '2602.19672',
  'wog': '2602.22010',
  'tool-description': '2602.20426',
  'consistency': '2602.23152',
  'interleaved': '2602.21371',
  'dualpath': '2602.21548',
  'physicedit': '2602.21778',
  'imagination': '2602.22766'
};
type Feature = { id: string; href: string; image: string };
function snapshot({ id, href }: Feature) {
  const post = snapshots['./articles/' + id + '.json'];
  if (!post || !href.endsWith('/' + post.slug) || !studies[id]) throw new Error('Missing article edition: ' + href);
  return post;
}
export function articleSlugs(section: 'user-blog' | 'blog') {
  const prefix = '/' + section + '/';
  return [...localPosts.keys()].filter(path => path.startsWith(prefix)).map(path => path.slice(prefix.length));
}
const origin = imageFeatureOrigin;
const lists = { blog: { zh: zhInsights, en: enInsights }, 'user-blog': { zh: zhList, en: enList } };
type Locale = QuestionPage['locale'];

type Paper = ReturnType<typeof paperFor>;
function PaperCredit({ paper, zh }: { paper: Paper; zh: boolean }) {
  const author = paper?.firstAuthor;
  if (!author) return null;
  return <p className="blog-credit" lang={zh ? 'zh' : 'en'}>
    <span>{zh ? '论文第一作者' : 'First author of the paper'}</span>
    {author.scholar
      ? <a href={author.scholar} target="_blank" rel="noopener noreferrer">
          <strong>{author.name}</strong><span>Google Scholar <span aria-hidden="true">↗</span></span>
        </a>
      : <strong>{author.name}</strong>}
  </p>;
}

function Summary({ post, locale }: { post: Post; locale: Locale }) {
  if (!post.panels.length) return null;
  return <div className="blog-panels" role="group" aria-label={locale === 'zh' ? '论文概览' : 'Paper overview'}>
    {post.panels.map(({ key, value }, i) => <React.Fragment key={key}>
      <input type="radio" id={'tab-' + key} name="overview" defaultChecked={i === 0} aria-controls={'panel-' + key}/>
      <label htmlFor={'tab-' + key} lang={locale}>{tabs[key][locale]}</label>
      <p id={'panel-' + key}>{value}</p>
    </React.Fragment>)}
  </div>;
}

type ImageAsset = { file: string; w: number; h: number; source?: string; label?: string };
type FigureAsset = ImageAsset & { before?: ImageAsset };
const figures: Record<string, FigureAsset & { en?: FigureAsset }> = figureIndex;

// Two editions may cite different tables from the same page of a paper.
function articleFigure(src: string, feature?: Feature) {
  const asset = figures[src];
  return feature?.id.startsWith('en-') && asset?.en || asset;
}

function OriginalImage({ asset, alt }: { asset: ImageAsset; alt: string }) {
  const url = '/question-pages/user-blog/' + asset.file;
  return <a href={url} target="_blank" rel="noopener noreferrer">
    <img src={url} alt={alt} width={asset.w} height={asset.h} loading="lazy"/>
  </a>;
}

function renderBlock(block: Block, key: number, feature?: Feature, publication?: string): React.ReactNode {
  if (typeof block === 'string') return block;
  const { tag, id, alt, src, href, children } = block;
  const zh = feature?.id.startsWith('zh-');
  if (tag === 'img' && src) {
    const asset = articleFigure(src, feature);
    if (asset) return <React.Fragment key={key}>
      {asset.before && <OriginalImage asset={asset.before} alt={asset.before.label || alt || ''}/>}
      <OriginalImage asset={asset} alt={alt || asset.label || (zh ? '论文插图' : 'Paper figure')}/>
    </React.Fragment>;
    if (feature) return null;
    if (src.includes('/jobs/')) return alt;
    return <a key={key} href={src} target="_blank" rel="noopener noreferrer">
      <img src={src} alt={alt} loading="lazy"/>
    </a>;
  }
  const content = children.map((child, i) => renderBlock(child, i, feature, publication));
  const image = children[0];
  if (feature && tag === 'figure' && typeof image !== 'string' && image?.src) {
    const asset = articleFigure(image.src, feature);
    // Do not display a caption without the figure it describes.
    if (!asset) return publication && <p className="source-note" key={key} id={'paper-source-' + key}>
      <a href={href || publication} target="_blank" rel="noopener noreferrer">
        {zh ? '查阅原论文' : 'View original paper'} ↗
      </a>
    </p>;
    if (asset.source) return <figure key={key} id={'paper-figure-' + key} className="paper-figure">
      <div className={asset.before ? 'figure-pair' : undefined}>{content[0]}</div>
      {content.slice(1)}
      {asset.before && <a className="figure-origin" href={asset.before.source} target="_blank" rel="noopener noreferrer">
        {asset.before.label} ↗
      </a>}
      <a className="figure-origin" href={asset.source} target="_blank" rel="noopener noreferrer">
        {asset.label || (zh ? '论文原图' : 'Source figure')} ↗
      </a>
    </figure>;
  }
  return createElement(tag, { key, id, href }, ...content);
}

type TopicLink = { id: string; label: string };

function Article({ post, page, paper, feature, related, publication }: {
  publication?: string;
  post: Post; page: QuestionPage; paper: Paper; feature?: Feature; related: TopicLink[];
}) {
  const { locale, section } = page;
  const zh = locale === 'zh';
  const language = post.slug.endsWith('/zho') ? 'zh-CN' : 'en';
  const index = '/' + locale + '/' + section;
  const study = feature && studies[feature.id];
  const anchor = study && 'section-' + study.section;
  const heading = anchor ? post.body.findIndex(block => typeof block !== 'string' && block.id === anchor) : -1;
  if (study && heading === -1) throw new Error('Missing illustration anchor: ' + post.slug);
  // Do not split a short introductory sentence from its list.
  let insertAt = heading;
  for (let i = heading + 1; i < post.body.length && study; i++) {
    const block = post.body[i];
    if (typeof block === 'string') continue;
    if (block.tag === 'p' && insertAt === heading) { insertAt = i; continue; }
    if (['ol', 'ul'].includes(block.tag) && study.kind !== 'accuracy' && study.kind !== 'frames') insertAt = i;
    break;
  }
  return <main className="ResearchPage_content__Kd_43">
    <nav className="ResearchPage_breadcrumb__kv7Wo" aria-label="Breadcrumb">
      <a href={'/' + locale + '/home'}>{zh ? '首页' : 'Home'}</a><span>/</span>
      <a href={index}>{directoryTitle(page)}</a>
    </nav>
    <article className="ResearchPage_article__cGzhc" lang={language}>
      <div>
        <h1 id="title">{post.title}</h1>
        <p className="blog-paper">{publication && (zh ? '阅读论文：' : 'Read the paper: ')}{publication
          ? <a href={publication} target="_blank" rel="noopener noreferrer">{post.paper}</a>
          : post.paper}</p>
        <PaperCredit paper={paper} zh={zh}/>
        {feature && <img className="blog-panorama" src={coverPath(feature.image)} alt="" loading="eager"/>}
      </div>
      <Summary post={post} locale={locale}/>
      {related.length > 0 && <nav className="reading-links" aria-label={language === 'en' ? 'Related topics' : '相关主题'}>
        {related.map(({ id, label }) => <a key={id}
          href={'/' + language.slice(0, 2) + '/' + section + '?topic=' + id + '#journal-curation'}>
          <span aria-hidden="true">#</span>{label}
        </a>)}
      </nav>}
      <div className="blog-body">
        {post.body.map((block, i) => <React.Fragment key={i}>
          {renderBlock(block, i, feature, publication)}
          {feature && i === insertAt && <Illustration id={feature.id} article={origin + feature.href} paper={publication}/>}
        </React.Fragment>)}
      </div>
      {feature && <a className="blog-original" href={origin + feature.href} target="_blank" rel="noopener noreferrer">
        {zh ? '在 WisPaper 查看解读' : 'Read the article on WisPaper'} ↗
      </a>}
      {!!post.examples.length && <section className="blog-similar" lang={locale}>
        <h2>{zh ? '发现相似论文' : 'Find Similar Papers'}</h2>
        <form action={index} method="get">
          <input name="q" type="search" placeholder={post.examples[0]} aria-label={zh ? '查找相似论文' : 'Find similar papers'} required/>
          <button type="submit" aria-label={zh ? '搜索' : 'Search'}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5"/>
            </svg>
          </button>
        </form>
        {post.examples.map(example => <a href={index + '?q=' + encodeURIComponent(example)} key={example}>{example}</a>)}
      </section>}
    </article>
    <aside className="ResearchPage_side__aULrv" aria-label={zh ? '文章导航' : 'Article navigation'}>
      <div className="ResearchPage_sticky___IrMy">
        <div className="blog-agent" data-agent-card=""/>
        {!!post.chapters.length && <details className="ResearchPage_side-card__6Cgdn" data-blog-nav="" open>
          <summary>{zh ? '目录' : 'Contents'}</summary>
          <nav className="ResearchPage_toc__ot_6m" lang={language}>
            {post.chapters.map(({ id, title, sub }) =>
              <React.Fragment key={id}>
                <a href={'#' + id} className={sub ? 'subheading' : undefined}>{title}</a>
                {study && id === anchor && <a href="#study-figure" className="subheading">{study.title}</a>}
              </React.Fragment>)}
          </nav>
        </details>}
      </div>
    </aside>
  </main>;
}

export function renderBlog(page: QuestionPage, source?: string, request?: DirectoryRequest) {
  const { locale, slug, section } = page;
  const feature = localPosts.get(questionPath(page).slice(3));
  const post = feature ? snapshot(feature) : slug && source ? readPost(source, slug) : null;
  const list = !slug && (source ? readList(source, page) : lists[section === 'blog' ? 'blog' : 'user-blog'][locale]);
  if (!post && !list) return null;
  const paper = post && section === 'user-blog' ? paperFor(post.slug, locale) : undefined;
  const path = questionPath(page);
  const edition = post ? (post.slug.endsWith('/zho') ? 'zh' : 'en') : locale;
  const language = edition === 'zh' ? 'zh-CN' : 'en';
  const issue = readingIssue(edition, section)!;
  const story = post ? issue.stories.find(s => s.href === feature?.href) : issue.lead;
  const related = feature ? issue.related(feature.image) : [];
  const term = list && (request?.term || list.term);
  const number = list && !term && !request?.failed && list.pages.find(p => p.active)?.title;
  const suffix = number && number !== '1' ? '?page=' + number : '';
  const canonical = origin + path + suffix;
  const heading = post ? post.title : issue.heading.join('');
  const context = term ? (locale === 'zh' ? '搜索：' : 'Search: ') + term
    : suffix ? (locale === 'zh' ? '第 ' + number + ' 页' : 'Page ' + number) : '';
  const title = (context ? context + ' · ' : '') + (post ? heading + ' — WisPaper' : issue.seoTitle);
  const description = post ? story?.deck || post.panels[0]?.value || post.paper : issue.intro;
  const keywords = feature ? [subject(feature.image, edition), ...related.map(link => link.label)]
    : post ? [post.paper] : issue.keywords;
  const image = story && origin + '/question-pages/' + (['watermark', 'factors'].includes(story.image)
    ? 'share/' + story.image + '.jpg' : 'covers/' + story.image + '.webp');
  // Community editions are different papers. Only pair actual translations,
  // not the same front-page slot or a different language for just the chrome.
  const alternates = (['zh', 'en'] as const).flatMap(lang => {
    const href = !post ? '/' + lang + '/' + section + suffix
      : section === 'blog' ? readingIssue(lang, section)!.stories.find(s => s.image === feature?.image)?.href
      : lang === edition ? '/' + lang + '/' + section + '/' + slug : undefined;
    return href ? [{ language: lang === 'zh' ? 'zh-CN' : 'en', href: origin + href }] : [];
  });
  const publication = feature && arXiv[feature.image] ? 'https://arxiv.org/abs/' + arXiv[feature.image] : paper?.url;
  const author = paper?.firstAuthor;
  const schema = {
    '@context': 'https://schema.org', url: canonical, description, inLanguage: language, keywords, image,
    ...(post ? {
      '@type': 'BlogPosting', headline: post.title, mainEntityOfPage: canonical,
      citation: publication && {
        '@type': 'ScholarlyArticle', name: post.paper, url: publication,
        author: author && { '@type': 'Person', name: author.name, sameAs: author.scholar ? [author.scholar] : undefined },
      },
    } : {
      '@type': 'CollectionPage', name: heading,
    }),
  };
  const meta = renderToStaticMarkup(<>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <title>{title}</title><meta name="description" content={description}/>
    <meta name="keywords" content={keywords.join(', ')}/>
    <link rel="canonical" href={canonical}/>
    {alternates.map(alt => <link key={alt.language} rel="alternate" hrefLang={alt.language} href={alt.href}/>)}
    {(term || request?.failed) && <meta name="robots" content="noindex,follow"/>}
    <meta property="og:type" content={post ? 'article' : 'website'}/>
    <meta property="og:site_name" content="WisPaper"/>
    <meta property="og:locale" content={edition === 'zh' ? 'zh_CN' : 'en_US'}/>
    <meta property="og:title" content={title}/><meta property="og:description" content={description}/>
    <meta property="og:url" content={canonical}/>
    {image && <meta property="og:image" content={image}/>}
    <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'}/>
    <meta name="twitter:title" content={title}/><meta name="twitter:description" content={description}/>
    {image && <meta name="twitter:image" content={image}/>}
    <link rel="stylesheet" href="/question-pages/user-blog.css"/>
  </>);
  const body = renderToStaticMarkup(<div className="ResearchPage_container__Qqf_5 user-blog">
    <div className="ResearchPage_header-wrapper__EqdS_"><header/><div className="Header_header-spacer__Uhs11" aria-hidden="true"/></div>
    <div className="ResearchPage_body__mF39Z">
      {post ? <Article post={post} page={page} paper={paper} feature={feature} related={related} publication={publication}/> : list && <Directory page={page} list={list} request={request}/>}
    </div>
    <footer/>
  </div>);
  return meta + '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') +
    '</script></head><body>' + body;
}
