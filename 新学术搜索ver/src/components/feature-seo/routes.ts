import type { Brand, Feature, Locale } from './content';

export type { Brand as FeatureBrand, Feature as FeatureSlug, Locale as FeatureLocale } from './content';
// `variant` keeps an earlier design reachable for comparison (?v=3); it is never indexed.
export type FeatureRoute = { brand: Brand; feature: Feature; locale: Locale; variant?: 'v3' };

export type SvgRoute = { brand:Brand; locale:Locale; feature:'image-to-svg'; variant?:undefined };
export type PublicFeatureRoute = FeatureRoute | SvgRoute;

export function featureVariant(search: string, route: PublicFeatureRoute | null): FeatureRoute['variant'] {
  return route?.feature === 'literature-review' && new URLSearchParams(search).get('v') === '3' ? 'v3' : undefined;
}

export const featureSlugs: Feature[] = ['paper-review', 'literature-review', 'idea-discovery', 'nsfc-proposal'];
export const featureOrigins = { wispaper: 'https://www.wispaper.ai', qiewen: 'https://qiewenpaper.com' };
const researchRoutes = featureSlugs.flatMap((feature): FeatureRoute[] => [
  { brand: 'wispaper', locale: 'en', feature },
  { brand: 'wispaper', locale: 'zh', feature },
  { brand: 'qiewen', locale: 'zh', feature },
]);

export const featureRoutes: PublicFeatureRoute[] = [...researchRoutes,
  {brand:'wispaper',locale:'zh',feature:'image-to-svg'},
  {brand:'wispaper',locale:'en',feature:'image-to-svg'},
  {brand:'qiewen',locale:'zh',feature:'image-to-svg'},
];

export function isQiewenHost(hostname: string) {
  return /^(?:www\.)?qiewenpaper\.com$/i.test(hostname.split(':')[0]);
}

export function matchFeatureRoute(pathname: string, hostname = ''): PublicFeatureRoute | null {
  const match = /^\/(qiewen\/)?(zh|en)\/([a-z-]+)\/?$/.exec(pathname);
  if (!match) return null;
  const brand = match[1] || isQiewenHost(hostname) ? 'qiewen' : 'wispaper';
  return featureRoutes.find(route => route.brand === brand && route.locale === match[2] && route.feature === match[3]) ?? null;
}

export function featurePath({ brand, feature, locale }: PublicFeatureRoute, previewQiewen = false) {
  return (previewQiewen && brand === 'qiewen' ? '/qiewen' : '') + '/' + locale + '/' + feature;
}

export type CommunityRoute =
  | { brand: 'wispaper'; locale: Locale; feature: 'image-to-pptx' }
  | { brand: Brand; locale: Locale; feature: 'examples'; detail: boolean; peerPath?: string };
export type FramePage = PublicFeatureRoute | CommunityRoute
  | { brand: 'wispaper'; locale: Locale; feature: 'desktop' };

export const imageFeatureOrigin = 'https://wispaper.ai';
export function canonicalFeatureOrigin(route: FramePage) {
  return route.brand === 'wispaper' && ['image-to-svg', 'image-to-pptx', 'examples', 'literature-review', 'desktop'].includes(route.feature)
    ? imageFeatureOrigin : featureOrigins[route.brand];
}

export function canonicalFeatureUrl(route: PublicFeatureRoute) {
  return canonicalFeatureOrigin(route) + featurePath(route);
}

// Marketing pages also run on the prototype's single local preview domain.
export function isWisPaperMarketing() {
  return typeof window === 'undefined' || (!isQiewenHost(window.location.hostname) && !window.location.pathname.startsWith('/qiewen/'));
}

export function marketingFeatureHref(feature: PublicFeatureRoute['feature'], locale: Locale) {
  const preview = typeof window !== 'undefined' && window.location.pathname.startsWith('/qiewen/');
  const brand = preview || (typeof window !== 'undefined' && isQiewenHost(window.location.hostname)) ? 'qiewen' : 'wispaper';
  return featurePath({ brand, locale: brand === 'qiewen' ? 'zh' : locale, feature }, preview);
}

export const featureLabels: Record<PublicFeatureRoute['feature'], Record<Locale, string>> = {
  'paper-review': { en: 'Paper Review', zh: '论文评审' },
  'literature-review': { en: 'Literature Review', zh: '文献综述' },
  'idea-discovery': { en: 'Idea Discovery', zh: '灵感发现' },
  'nsfc-proposal': { en: 'NSFC Proposal', zh: '国自然申请书' },
  'image-to-svg': { en: 'Image to SVG', zh: '图片转 SVG' },
};

export const navigationFeatures: Feature[] = ['idea-discovery', 'literature-review', 'paper-review', 'nsfc-proposal'];

export function navigationLabel(feature: PublicFeatureRoute['feature'], locale: Locale, brand: Brand) {
  if (brand === 'wispaper' && feature === 'paper-review') return locale === 'zh' ? '同行评审' : 'Peer Review';
  return featureLabels[feature][locale];
}

export function marketingFeatureLinks(locale: Locale) {
  const brand = isWisPaperMarketing() ? 'wispaper' : 'qiewen';
  const order = brand === 'wispaper' ? navigationFeatures : featureSlugs;
  const links = order.map(feature => ({ label: navigationLabel(feature, locale, brand), href: marketingFeatureHref(feature, locale) }));
  if (brand === 'wispaper') {
    links.push({ label: locale === 'zh' ? '图片转 PPTX' : 'Image to PPTX', href: '/' + locale + '/image-to-pptx' });
  }
  links.push({ label: featureLabels['image-to-svg'][locale], href: marketingFeatureHref('image-to-svg', locale) });
  return links;
}
