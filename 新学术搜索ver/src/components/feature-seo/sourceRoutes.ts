import type { Brand, Locale } from './content';
import { isQiewenHost } from './routes';

export type Source = 'search' | 'survey' | 'guide';
export type SourceRoute = { brand: Brand; locale: Locale; source: Source };

export const sourceSlugs: Record<Source, string> = {
  search: 'scholar-search',
  survey: 'survey',
  guide: 'learn/research-topic-ideas',
};
export const markets: { brand: Brand; locale: Locale }[] = [
  { brand: 'wispaper', locale: 'en' },
  { brand: 'wispaper', locale: 'zh' },
  { brand: 'qiewen', locale: 'zh' },
];

export const sourceRoutes: SourceRoute[] = markets.flatMap(market =>
  (Object.keys(sourceSlugs) as Source[]).map(source => ({ ...market, source })));

export function sourcePath(route: SourceRoute, previewQiewen = false) {
  const prefix = route.brand === 'qiewen' && previewQiewen ? '/qiewen' : '';
  return prefix + '/' + route.locale + '/' + sourceSlugs[route.source];
}

export function matchSourceRoute(pathname: string, hostname = '') {
  const preview = pathname.startsWith('/qiewen/');
  const brand = preview || isQiewenHost(hostname) ? 'qiewen' : 'wispaper';
  const normalized = pathname.replace(/\/$/, '');
  return sourceRoutes.find(route => route.brand === brand && normalized === sourcePath(route, preview)) ?? null;
}

export function matchMarketHome(pathname: string, hostname = '') {
  const match = /^\/(qiewen\/)?(zh|en)\/home\/?$/.exec(pathname);
  if (!match) return null;
  const brand: Brand = match[1] || isQiewenHost(hostname) ? 'qiewen' : 'wispaper';
  const locale: Locale = match[2] === 'en' ? 'en' : 'zh';
  return brand === 'qiewen' && locale === 'en' ? null : { brand, locale };
}

export function marketingSourceHref(source: Source, locale: Locale) {
  const preview = typeof window !== 'undefined' && window.location.pathname.startsWith('/qiewen/');
  const brand = preview || (typeof window !== 'undefined' && isQiewenHost(window.location.hostname)) ? 'qiewen' : 'wispaper';
  return sourcePath({ source, locale: brand === 'qiewen' ? 'zh' : locale, brand }, preview);
}
