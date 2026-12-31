import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { questionPath, type QuestionPage } from '../../src/components/questions/routes';
import { imageFeatureOrigin } from '../../src/components/feature-seo/routes';

const origin = imageFeatureOrigin;

export function questionHead(page: QuestionPage, title: string, description: string, keywords: string[],
  query?: { term: string; number: string; failed?: boolean },
  article?: { datePublished: string; citation?: string[] }) {
  const { locale, slug } = page;
  const zh = locale === 'zh';
  const number = query?.number || '1';
  const term = query?.term;
  const context = term ? (zh ? '搜索：' : 'Search: ') + term
    : number !== '1' ? (zh ? '第 ' + number + ' 页' : 'Page ' + number) : '';
  const suffix = !term && number !== '1' ? '?page=' + number : '';
  const canonical = (language: QuestionPage['locale']) => origin + questionPath({ ...page, locale: language }) + suffix;
  const url = canonical(locale);
  const label = (context ? context + ' · ' : '') + title + (zh ? '｜WisPaper' : ' | WisPaper');
  const schema = {
    '@context': 'https://schema.org', '@type': slug ? 'Article' : 'CollectionPage',
    url, name: title, description, keywords, inLanguage: zh ? 'zh-CN' : 'en',
    ...(slug && { headline: title, mainEntityOfPage: url, ...article }),
  };
  return renderToStaticMarkup(<>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <title>{label}</title>
    <meta name="description" content={description}/>
    <meta name="keywords" content={keywords.join(', ')}/>
    {(term || query?.failed) && <meta name="robots" content="noindex,follow"/>}
    <link rel="canonical" href={url}/>
    <link rel="alternate" hrefLang="en" href={canonical('en')}/>
    <link rel="alternate" hrefLang="zh-CN" href={canonical('zh')}/>
    <link rel="alternate" hrefLang="x-default" href={canonical('en')}/>
    <meta property="og:title" content={label}/>
    <meta property="og:description" content={description}/>
    <meta property="og:url" content={url}/>
    <meta property="og:type" content={slug ? 'article' : 'website'}/>
    <meta property="og:locale" content={zh ? 'zh_CN' : 'en_US'}/>
    <meta property="og:site_name" content="WisPaper"/>
    <meta property="og:image" content={origin + '/assets/logo.png'}/>
    <meta name="twitter:card" content="summary"/>
    <meta name="twitter:title" content={label}/>
    <meta name="twitter:description" content={description}/>
  </>) + '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') +
    '</script></head><body>';
}
