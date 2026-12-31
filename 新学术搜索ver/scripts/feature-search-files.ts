import { canonicalFeatureUrl, featureOrigins, imageFeatureOrigin, featureRoutes, type FeatureBrand } from '../src/components/feature-seo/routes';

export const crawlFiles = ['robots.txt', 'sitemap.xml', 'sitemap-features.xml'] as const;
export type CrawlFile = typeof crawlFiles[number];

export function crawlFileContent(brand: FeatureBrand, name: CrawlFile) {
  const origin = featureOrigins[brand];
  const isWisPaper = brand === 'wispaper';
  if (name === 'robots.txt') {
    const excluded = ['/base-ssr/', '/base-search/', '/base/assets/'];
    if (!isWisPaper) excluded.push('/en/faq/', '/zh/faq/', '/app/survey/');
    return ['User-agent: *', ...excluded.map(path => 'Disallow: ' + path),
      '', 'User-agent: ' + (isWisPaper ? 'Baiduspider' : 'Googlebot'), 'Disallow: /',
      '', 'Host: ' + origin, 'Sitemap: ' + origin + '/sitemap.xml', ''].join('\n');
  }

  const header = '<?xml version="1.0" encoding="UTF-8"?>\n';
  const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
  if (name === 'sitemap.xml') {
    // Keep the published content indexes; features live in their own child sitemap.
    const paths = ['/sitemap-pages.xml'];
    if (isWisPaper) {
      for (const section of ['blog', 'user-blog', 'learn', 'survey', 'faq', 'research']) {
        for (const locale of ['en', 'zh']) paths.push('/' + locale + '/' + section + '/sitemap.xml');
      }
    }
    paths.push('/sitemap-features.xml', '/sitemap-examples.xml');
    return header + '<sitemapindex xmlns="' + namespace + '">' + paths.map(path =>
      '\n  <sitemap><loc>' + (isWisPaper && (path === '/sitemap-examples.xml' || /^\/(zh|en)\/(research|faq|blog|user-blog)\//.test(path)) ? imageFeatureOrigin : origin) + path + '</loc></sitemap>').join('') + '\n</sitemapindex>\n';
  }
  const routes = featureRoutes.filter(route => route.brand === brand);
  return header + '<urlset xmlns="' + namespace + '">' + routes.map(route =>
    '\n  <url><loc>' + canonicalFeatureUrl(route) + '</loc></url>').join('') + '\n</urlset>\n';
}
