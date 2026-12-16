import React from 'react';
import { renderToString } from 'react-dom/server';
import { imageFeatureOrigin as origin } from '../src/components/feature-seo/routes';
import { InitialPosts, catalog, publishedSamples, type Case } from '../src/components/image-share/catalog';
import { collection, detail, home, nameOf, strings } from '../src/components/image-share/api';
import { Community, type CommunityModel } from '../src/components/image-share/Community';
import type { Card, Format, Locale } from '../src/components/image-share/types';

const limit = 12;
const languages: Locale[] = ['zh','en'];
const kinds: Format[] = ['svg','pptx'];

// Editorial order only for the built-in works, which have no publication dates.
const lead = ['optics','pipeline','network','expression','curves','signaling','fusion','community','cells','benchmark',
  'lora-gralora','corpus','beam-splitter','matrix','dailyclue','lora','robot-training'];

function inventory(locale: Locale, posts: Card[]) {
  const samples = kinds.flatMap(format => publishedSamples(format, locale))
    .sort((a,b) => lead.indexOf(a.id) - lead.indexOf(b.id));
  const cards: Case[] = [...posts.map(c => ({...c, source: 'community' as const})), ...samples];
  return [...new Map(cards.map(c => [c.format + '/' + c.id, c])).values()];
}

export function communityPaths(posts: Card[] = [], includeLegacy = false) {
  const paths = new Set<string>();
  for (const locale of languages) {
    paths.add(home('pptx',locale));
    const cards = inventory(locale,posts);
    for (const format of [undefined, ...kinds]) {
      const count = cards.filter(c => !format || c.format === format).length;
      for (let page = 1; page <= Math.ceil(count / limit); page++) paths.add(collection(locale,format,page));
    }
    for (const c of cards) paths.add(detail(c.format, c.locale || locale, c.id));
    if (includeLegacy) for (const c of catalog('pptx',locale)) paths.add(detail(c.format,locale,c.id));
  }
  return [...paths];
}

export function communitySitemap(posts: Card[]) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + communityPaths(posts).map(p => '  <url><loc>' + origin + p + '</loc></url>').join('\n')
    + '\n</urlset>\n';
}

export function initialData(posts: Card[], model?: CommunityModel) {
  return <script id="image-data" type="application/json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify({posts,model}).replace(/</g,'\\u003c') }} />;
}

export function communityModel(path: string, posts: Card[]): CommunityModel | undefined {
  const url = new URL(path, origin);
  const locale = url.pathname.split('/')[1] as Locale;
  if (url.pathname === home('pptx', locale)) return {kind:'pptx', locale};
  const cards = inventory(locale, posts);
  const formats = kinds.filter(f => cards.some(c => c.format === f));
  const format = formats.find(f => url.pathname.startsWith(collection(locale,f)));
  const group = cards.filter(c => !format || c.format === format);
  if (url.pathname === collection(locale,format)) {
    const page = Number(url.searchParams.get('page') ?? 1);
    const pages = Math.ceil(group.length / limit);
    if (Number.isSafeInteger(page) && page >= 1 && page <= pages)
      return {kind:'collection', locale, format, formats, page, pages, cards:group.slice((page-1)*limit, page*limit)};
  } else if (format && !url.searchParams.has('page')) {
    const item = group.find(c => detail(format, c.locale || locale, c.id) === url.pathname)
      ?? catalog(format,locale).find(c => detail(format,locale,c.id) === url.pathname);
    if (item) return {kind:'detail', locale, item, related:group.filter(c => c.id !== item.id).slice(0,3)};
  }
}

export function renderCommunity(model: CommunityModel, posts: Card[], script: string, styles: string[]) {
  const { locale } = model;
  const t = strings(locale);
  const item = model.kind === 'detail' ? model.item : undefined;
  const format = model.kind === 'collection' ? model.format : undefined;
  const legacy = item?.source === 'illustration' && item.format === 'pptx';
  const url = (lang: Locale) => origin + (model.kind === 'pptx' ? home('pptx',lang)
    : model.kind === 'detail' ? detail(model.item.format,lang,model.item.id)
    : collection(lang,model.format,model.page));
  const title = (item ? item.title + ' – ' + nameOf(item.format,locale) + t(' 案例',' Example')
    : model.kind === 'pptx' ? nameOf('pptx',locale)
    : format ? nameOf(format,locale) + t(' 案例：科研插图与图表',' Examples: Research Figures and Charts')
    : t('图片转 SVG 与 PPTX 社区案例','Image to SVG and PPTX Community Examples'))
    + (model.kind === 'collection' && model.page > 1 ? t(' · 第 ' + model.page + ' 页',' · Page ' + model.page) : '')
    + ' | WisPaper';
  const description = item?.caption || item?.title || title;
  const previews = model.kind === 'pptx' ? posts.filter(c => c.format === 'pptx').slice(0,3) : [];
  const body = renderToString(<InitialPosts.Provider value={previews}><Community model={model}/></InitialPosts.Provider>);
  const page = <html lang={t('zh-CN','en')}>
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" type="image/webp" href="/feature-seo/wispaper.webp" />
      <title>{title}</title>
      <link rel="canonical" href={url(locale)} />
      {legacy && <meta name="robots" content="noindex" />}
      {!item?.locale && languages.map(lang =>
        <link key={lang} rel="alternate" hrefLang={lang === 'zh' ? 'zh-CN' : 'en'} href={url(lang)} />)}
      <meta name="description" content={description} />
      <meta property="og:title" content={title}/>
      <meta property="og:url" content={url(locale)}/>
      <meta property="og:description" content={description}/>
      {item && <meta property="og:image" content={origin + item.poster}/>}
      {styles.map(href => <link key={href} rel="stylesheet" href={href} />)}
    </head>
    <body>
      <div id="root" dangerouslySetInnerHTML={{__html:body}}/>
      {initialData(previews,model)}
      <script type="module" src={script}></script>
    </body>
  </html>;
  return '<!doctype html>\n' + renderToString(page);
}
