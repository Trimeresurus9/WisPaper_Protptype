import React from 'react';
import { InitialPosts } from '../src/components/image-share/catalog';
import type { Card } from '../src/components/image-share/types';
import { initialData } from './render-community';
export { communityModel, communityPaths, renderCommunity, communitySitemap } from './render-community';
import { renderToString } from 'react-dom/server';
import FeatureSeoPage from '../src/components/feature-seo/FeatureSeoPage';
import { getContent } from '../src/components/feature-seo/content';
import { svgCopy } from '../src/components/image-to-svg/content';
import { canonicalFeatureUrl, type PublicFeatureRoute } from '../src/components/feature-seo/routes';
import { literatureHeroCases } from '../src/components/feature-seo/literatureCaseSources';
import { getLandingCopy, type FaqItem } from '../src/components/feature-seo/landingContent';

// Feature artwork exists for these pages; the proposal page falls back to the brand mark.
const artwork = new Set(['idea-discovery', 'literature-review', 'paper-review', 'image-to-svg']);

function structuredData(route: PublicFeatureRoute, canonical: string, brandName: string, lang: string) {
  const svg = svgCopy[route.locale];
  const {content, copy, faq, featureList} = route.feature === 'image-to-svg'
    ? { content:svg, copy:undefined, faq:svg.faq as readonly FaqItem[],
        featureList:svg.steps.items.map(step => step.name) }
    : (() => {
        const content = getContent(route.feature,route.brand,route.locale);
        const copy = getLandingCopy(route.feature,route.brand,route.locale);
        return {content,copy,faq:!route.variant && copy.litV4 ? copy.litV4.faq : [...content.questions,...copy.questions],
          featureList:copy.output.points.map(point => point.title)};
      })();
  const origin = new URL(canonical).origin;
  const organization = { '@type': 'Organization', '@id': origin + '/#organization', name: brandName, url: origin,
    logo: origin + '/feature-seo/' + route.brand + '.webp' };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      { '@type': 'WebApplication', name: brandName + ' ' + content.name, url: canonical, description: content.seoDescription,
        applicationCategory: route.feature === 'image-to-svg' ? 'DesignApplication' : 'EducationalApplication', operatingSystem: 'Web', inLanguage: lang,
        featureList, publisher: { '@id': origin + '/#organization' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: brandName, item: origin },
        { '@type': 'ListItem', position: 2, name: content.name, item: canonical },
      ] },
      ...(!route.variant && route.feature === 'literature-review' && route.brand === 'wispaper' ? [{
        '@type': 'ItemList', name: route.locale === 'zh' ? '综述案例' : 'Review cases',
        itemListElement: literatureHeroCases.map((item, i) => ({
          '@type': 'ListItem', position: i + 1, name: item.copy[route.locale].name, url: item.url,
        })),
      }] : []),
      // The single case recording slot of the archived version, once a file is set.
      ...(route.variant && copy?.litV3?.video.src ? [{ '@type': 'VideoObject', name: copy.litV3.video.title, description: content.seoDescription,
        contentUrl: new URL(copy.litV3.video.src, origin).href, thumbnailUrl: new URL(copy.litV3.video.poster ?? '/feature-seo/' + route.feature + '.webp', origin).href,
        uploadDate: copy.litV3.video.uploadDate, duration: copy.litV3.video.duration, inLanguage: lang }] : []),
      ...(route.feature === 'image-to-svg' ? [{ '@type': 'HowTo', name: svgCopy[route.locale].steps.title, inLanguage: lang,
        step: svgCopy[route.locale].steps.items.map((step, i) => ({ '@type': 'HowToStep', position: i + 1, name: step.name, text: step.text,
          url: canonical + '#svg-step-' + (i + 1) })) }] : []),
      { '@type': 'FAQPage', mainEntity: faq.map(({ question, answer, example, resource }) => ({
        '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer',
          text: [answer, example, resource?.label[route.locale]].filter(Boolean).join('\n\n') },
      })) },
    ],
  };
}

export function renderFeature(route: PublicFeatureRoute, script: string, styles: string[], posts: Card[] = []) {
  const { seoTitle, seoDescription } = route.feature === 'image-to-svg' ? svgCopy[route.locale] : getContent(route.feature, route.brand, route.locale);
  const canonical = canonicalFeatureUrl(route);
  const alternate = (locale: 'zh' | 'en') => canonicalFeatureUrl({ ...route, locale });
  const lang = route.locale === 'en' ? 'en' : 'zh-CN';
  const brandName = route.brand === 'wispaper' ? 'WisPaper' : '切问学术';
  const image = new URL(canonical).origin + '/feature-seo/' + (artwork.has(route.feature) ? route.feature : route.brand) + '.webp';
  const jsonLd = JSON.stringify(structuredData(route, canonical, brandName, lang)).replace(/</g, '\\u003c');
  const page = <html lang={lang}>
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{seoTitle}</title>
      <link rel="icon" type="image/webp" href={'/feature-seo/' + route.brand + '.webp'} />
      <meta name="description" content={seoDescription} />
      {/* An archived variant points at the live page and stays out of the index. */}
      {route.variant && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={canonical} />
      {route.brand === 'wispaper' && <link rel="alternate" hrefLang="en" href={alternate('en')} />}
      <link rel="alternate" hrefLang="zh-CN" href={alternate('zh')} />
      <link rel="alternate" hrefLang="x-default" href={alternate(route.brand === 'wispaper' ? 'en' : 'zh')} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={brandName} />
      <meta property="og:locale" content={lang === 'en' ? 'en_US' : 'zh_CN'} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />
      <meta name="twitter:image" content={image} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      {styles.map(href => <link key={href} rel="stylesheet" href={href} />)}
    </head>
    <body>
      <div id="root" dangerouslySetInnerHTML={{ __html: renderToString(<InitialPosts.Provider value={posts}><FeatureSeoPage {...route} /></InitialPosts.Provider>) }} />
      {posts.length > 0 && initialData(posts)}
      <script type="module" src={script}></script>
    </body>
  </html>;
  return '<!doctype html>\n' + renderToString(page);
}
