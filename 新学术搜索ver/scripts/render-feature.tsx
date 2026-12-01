import React from 'react';
import { renderToString } from 'react-dom/server';
import FeatureSeoPage from '../src/components/feature-seo/FeatureSeoPage';
import { getContent } from '../src/components/feature-seo/content';
import { canonicalFeatureUrl, featureOrigins, type FeatureRoute } from '../src/components/feature-seo/routes';
import { getLandingCopy } from '../src/components/feature-seo/landingContent';

// Feature artwork exists for three pages; the proposal page falls back to the brand mark.
const artwork = new Set(['idea-discovery', 'literature-review', 'paper-review']);

function structuredData(route: FeatureRoute, canonical: string, brandName: string, lang: string) {
  const content = getContent(route.feature, route.brand, route.locale);
  const copy = getLandingCopy(route.feature, route.brand, route.locale);
  const origin = featureOrigins[route.brand];
  const organization = { '@type': 'Organization', '@id': origin + '/#organization', name: brandName, url: origin,
    logo: origin + '/feature-seo/' + route.brand + '.webp' };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      { '@type': 'WebApplication', name: brandName + ' ' + content.name, url: canonical, description: content.seoDescription,
        applicationCategory: 'EducationalApplication', operatingSystem: 'Web', inLanguage: lang,
        featureList: copy.output.points.map(point => point.title), publisher: { '@id': organization['@id'] } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: brandName, item: origin },
        { '@type': 'ListItem', position: 2, name: content.name, item: canonical },
      ] },
      { '@type': 'FAQPage', mainEntity: [...content.questions, ...copy.questions].map(({ question, answer }) => ({
        '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
      })) },
    ],
  };
}

export function renderFeature(route: FeatureRoute, script: string, styles: string[]) {
  const { seoTitle, seoDescription } = getContent(route.feature, route.brand, route.locale);
  const canonical = canonicalFeatureUrl(route);
  const alternate = (locale: 'zh' | 'en') => canonicalFeatureUrl({ ...route, locale });
  const lang = route.locale === 'en' ? 'en' : 'zh-CN';
  const brandName = route.brand === 'wispaper' ? 'WisPaper' : '切问学术';
  const image = featureOrigins[route.brand] + '/feature-seo/' + (artwork.has(route.feature) ? route.feature : route.brand) + '.webp';
  const jsonLd = JSON.stringify(structuredData(route, canonical, brandName, lang)).replace(/</g, '\\u003c');
  const page = <html lang={lang}>
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{seoTitle}</title>
      <link rel="icon" type="image/webp" href={'/feature-seo/' + route.brand + '.webp'} />
      <meta name="description" content={seoDescription} />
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
      <div id="root" dangerouslySetInnerHTML={{ __html: renderToString(<FeatureSeoPage {...route} />) }} />
      <script type="module" src={script}></script>
    </body>
  </html>;
  return '<!doctype html>\n' + renderToString(page);
}
