import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Brand, Locale } from './content';
import { SourceMarketHome, SourcePage, sourceName } from './sourcePages';
import type { SourceRoute } from './sourceRoutes';

function render(title: string, locale: Locale, body: React.ReactNode, script?: string) {
  return '<!doctype html>\n' + renderToStaticMarkup(<html lang={locale === 'en' ? 'en' : 'zh-CN'}>
    <head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
      <title>{title}</title><meta name="robots" content="noindex,follow"/>
    </head><body>{body}{script && <script type="module" src={script}/>}</body>
  </html>);
}

export function renderSource(route: SourceRoute, script?: string) {
  const name = route.brand === 'wispaper' ? 'WisPaper' : '切问学术';
  return render(sourceName(route.source,route.locale) + ' | ' + name, route.locale, <SourcePage {...route}/>, script);
}

export function renderHome(market: { brand: Brand; locale: Locale }, script?: string) {
  const name = market.brand === 'qiewen' ? '切问学术' : 'WisPaper';
  const title = market.locale === 'en' ? 'Research tools and resources' : '科研工具与资源';
  return render(title + ' | ' + name, market.locale, <SourceMarketHome {...market}/>, script);
}
