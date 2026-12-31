import { imageFeatureOrigin, type FeatureLocale } from './routes';

// The local /survey is a single example, not the published review collection.
const resources = [
  { slug: 'research', zh: '研究问题', en: 'Research Questions', published: false },
  { slug: 'blog', zh: '论文解读', en: 'Insights', published: false },
  { slug: 'survey', zh: '综述库', en: 'Review Library', published: true },
  { slug: 'user-blog', zh: '用户分享', en: 'Community Papers', published: false },
  { slug: 'learn', zh: '科研指南', en: 'Research Guides', published: true },
  { slug: 'examples', zh: '案例库', en: 'Example Gallery', published: false },
  { slug: 'faq', zh: '常见问题', en: 'FAQ', published: false },
] as const;

export function academicResources(locale: FeatureLocale) {
  return resources.map(item => ({
    ...item,
    label: item[locale],
    href: (item.published ? imageFeatureOrigin : '') + '/' + locale + '/' + item.slug,
  }));
}
