import type { Brand, Feature, Locale } from './content';

export type { Brand as FeatureBrand, Feature as FeatureSlug, Locale as FeatureLocale } from './content';
// `variant` keeps an earlier design reachable for comparison (?v=3); it is never indexed.
export type FeatureRoute = { brand: Brand; feature: Feature; locale: Locale; variant?: 'v3' };

export function featureVariant(search: string, route: FeatureRoute | null): FeatureRoute['variant'] {
  return route?.feature === 'literature-review' && new URLSearchParams(search).get('v') === '3' ? 'v3' : undefined;
}

export const featureSlugs: Feature[] = ['paper-review', 'literature-review', 'idea-discovery', 'nsfc-proposal'];
export const featureOrigins = { wispaper: 'https://www.wispaper.ai', qiewen: 'https://qiewenpaper.com' };
export const featureRoutes = featureSlugs.flatMap((feature): FeatureRoute[] => [
  { brand: 'wispaper', locale: 'en', feature },
  { brand: 'wispaper', locale: 'zh', feature },
  { brand: 'qiewen', locale: 'zh', feature },
]);

export function isQiewenHost(hostname: string) {
  return /^(?:www\.)?qiewenpaper\.com$/i.test(hostname.split(':')[0]);
}

export function matchFeatureRoute(pathname: string, hostname = ''): FeatureRoute | null {
  const match = /^\/(qiewen\/)?(zh|en)\/([a-z-]+)\/?$/.exec(pathname);
  if (!match) return null;
  const brand = match[1] || isQiewenHost(hostname) ? 'qiewen' : 'wispaper';
  return featureRoutes.find(route => route.brand === brand && route.locale === match[2] && route.feature === match[3]) ?? null;
}

export function featurePath({ brand, feature, locale }: FeatureRoute, previewQiewen = false) {
  return (previewQiewen && brand === 'qiewen' ? '/qiewen' : '') + '/' + locale + '/' + feature;
}

export function canonicalFeatureUrl(route: FeatureRoute) {
  return featureOrigins[route.brand] + featurePath(route);
}

// Marketing pages also run on the prototype's single local preview domain.
export function marketingFeatureHref(feature: Feature, locale: Locale) {
  const preview = window.location.pathname.startsWith('/qiewen/');
  const brand = preview || isQiewenHost(window.location.hostname) ? 'qiewen' : 'wispaper';
  return featurePath({ brand, locale: brand === 'qiewen' ? 'zh' : locale, feature }, preview);
}

export const featureLabels: Record<Feature, Record<Locale, string>> = {
  'paper-review': { en: 'Paper Review', zh: '论文评审' },
  'literature-review': { en: 'Literature Review', zh: '文献综述' },
  'idea-discovery': { en: 'Idea Discovery', zh: '灵感发现' },
  'nsfc-proposal': { en: 'NSFC Proposal', zh: '国自然申请书' },
};
