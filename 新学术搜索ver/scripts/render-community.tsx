import React from 'react';
import { renderToString } from 'react-dom/server';
import directoryStyles from '../src/components/feature-seo/resource-directory.css?inline';
import { featureOrigins, imageFeatureOrigin, type FeatureBrand } from '../src/components/feature-seo/routes';
import { catalog, featuredExamples, featuredIds, publishedSamples } from '../src/components/image-share/catalog';
import { collection, detail, home, nameOf, strings } from '../src/components/image-share/api';
import { Community, type CommunityModel } from '../src/components/image-share/Community';
import type { Format, Locale } from '../src/components/image-share/types';

const communityOrigins = { wispaper: imageFeatureOrigin, qiewen: featureOrigins.qiewen };
const limit = 12;
const languages: Locale[] = ['zh','en'];
const kinds: Format[] = ['svg','pptx'];

// Display order for the curated library, independent of personal links.
const lead = ['optics','pipeline','network','expression','curves','signaling','fusion','community','cells','benchmark',
  'lora-gralora','corpus','beam-splitter','matrix','dailyclue','lora','robot-training'];

function inventory(locale: Locale) {
  return kinds.flatMap(format => publishedSamples(format, locale))
    .sort((a,b) => lead.indexOf(a.id) - lead.indexOf(b.id));
}

export function communityPaths(includeLegacy = false, brand: FeatureBrand = 'wispaper') {
  if (brand === 'qiewen') return [collection('zh', 'svg'), ...featuredIds.svg.map(id => detail('svg', 'zh', id))];
  const paths = new Set<string>();
  for (const locale of languages) {
    paths.add(home('pptx',locale));
    const cards = inventory(locale);
    for (const format of [undefined, ...kinds]) {
      const count = cards.filter(c => !format || c.format === format).length;
      for (let page = 1; page <= Math.ceil(count / limit); page++) paths.add(collection(locale,format,page));
    }
    for (const c of cards) paths.add(detail(c.format, locale, c.id));
    if (includeLegacy) for (const c of catalog('pptx',locale)) paths.add(detail(c.format,locale,c.id));
  }
  return [...paths];
}

export function communitySitemap(brand: FeatureBrand = 'wispaper') {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + communityPaths(false, brand).map(p => '  <url><loc>' + communityOrigins[brand] + p + '</loc></url>').join('\n')
    + '\n</urlset>\n';
}

function initialData(model: CommunityModel) {
  return <script id="image-data" type="application/json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify({model}).replace(/</g,'\\u003c') }} />;
}

export function communityModel(path: string, brand: FeatureBrand = 'wispaper'): CommunityModel | undefined {
  const url = new URL(path, communityOrigins[brand]);
  const locale = url.pathname.split('/')[1] as Locale;
  if (brand === 'qiewen' && !communityPaths(false, brand).includes(url.pathname)) return;
  if (brand === 'wispaper' && url.pathname === home('pptx', locale)) return {kind:'pptx', brand, locale};
  const cards = brand === 'qiewen' ? featuredExamples('svg', locale) : inventory(locale);
  const formats = kinds.filter(f => cards.some(c => c.format === f));
  const format = formats.find(f => url.pathname.startsWith(collection(locale,f)));
  const group = cards.filter(c => !format || c.format === format);
  if (url.pathname === collection(locale,format)) {
    const page = Number(url.searchParams.get('page') ?? 1);
    const pages = Math.ceil(group.length / limit);
    if (Number.isSafeInteger(page) && page >= 1 && page <= pages)
      return {kind:'collection', brand, locale, format, formats, page, pages, cards:group.slice((page-1)*limit, page*limit)};
  } else if (format && !url.searchParams.has('page')) {
    const item = group.find(c => detail(format, locale, c.id) === url.pathname)
      ?? (brand === 'wispaper' && catalog(format,locale).find(c => detail(format,locale,c.id) === url.pathname));
    if (item) return {kind:'detail', brand, locale, item};
  }
}

export function renderCommunity(model: CommunityModel, script: string, styles: string[]) {
  const { locale, brand } = model;
  const origin = communityOrigins[brand];
  const t = strings(locale);
  const item = model.kind === 'detail' ? model.item : undefined;
  const format = model.kind === 'collection' ? model.format : undefined;
  const legacy = item?.source === 'illustration' && item.format === 'pptx';
  const url = (lang: Locale) => origin + (model.kind === 'pptx' ? home('pptx',lang)
    : model.kind === 'detail' ? detail(model.item.format,lang,model.item.id)
    : collection(lang,model.format,model.page));
  const examples = brand === 'wispaper' && model.kind === 'collection' && !format;
  const title = (item ? item.title + ' – ' + nameOf(item.format,locale) + t(' 案例',' Example')
    : model.kind === 'pptx' ? nameOf('pptx',locale)
    : format ? nameOf(format,locale) + t(' 案例：科研插图与图表',' Examples: Research Figures and Charts')
    : t('科研绘图案例：SVG 与 PPTX','Research Figure Examples: SVG and PPTX'))
    + (model.kind === 'collection' && model.page > 1 ? t(' · 第 ' + model.page + ' 页',' · Page ' + model.page) : '')
    + (brand === 'qiewen' ? '｜切问学术' : examples && locale === 'zh' ? '｜WisPaper' : ' | WisPaper');
  const description = examples
    ? t('放大查看 SVG 插图，或在 PPTX 中试改文字、放映幻灯片。', 'Zoom in on SVG figures or try editing text and presenting slides in PPTX examples.')
    : item?.caption || item?.title || title;
  const body = renderToString(<Community model={model}/>);
  const page = <html lang={t('zh-CN','en')}>
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" type="image/webp" href={'/feature-seo/' + brand + '.webp'} />
      <title>{title}</title>
      <link rel="canonical" href={url(locale)} />
      {examples && <>
        <meta name="twitter:title" content={title}/>
        <meta name="twitter:description" content={description}/>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: url(locale), description, inLanguage: locale,
        }) }}/>
      </>}
      {legacy && <meta name="robots" content="noindex" />}
      {brand === 'wispaper' && languages.map(lang =>
        <link key={lang} rel="alternate" hrefLang={lang === 'zh' ? 'zh-CN' : 'en'} href={url(lang)} />)}
      <meta name="description" content={description} />
      <meta property="og:title" content={title}/>
      <meta property="og:url" content={url(locale)}/>
      <meta property="og:description" content={description}/>
      {brand === 'qiewen' && <meta property="og:site_name" content="切问学术"/>}
      {item && <meta property="og:image" content={origin + item.poster}/>}
      {styles.map(href => <link key={href} rel="stylesheet" href={href} />)}
      {brand === 'wispaper' && model.kind === 'collection' && <style dangerouslySetInnerHTML={{ __html: directoryStyles }}/>}
    </head>
    <body>
      <div id="root" dangerouslySetInnerHTML={{__html:body}}/>
      {initialData(model)}
      <script type="module" src={script}></script>
    </body>
  </html>;
  return '<!doctype html>\n' + renderToString(page);
}
