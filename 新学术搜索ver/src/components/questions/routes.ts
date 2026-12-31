import type { Locale } from '../feature-seo/content';
import { isQiewenHost } from '../feature-seo/routes';

export const sections = {
  research: { zh: '研究问题', en: 'Research Questions' },
  faq: { zh: '常见问题', en: 'FAQ' },
  'user-blog': { zh: '用户博客', en: 'User Blog' },
  blog: { zh: '论文解读', en: 'Insights' },
};

export type Section = keyof typeof sections;
export type QuestionPage = { locale: Locale; section: Section; slug?: string };

export function questionPath({ locale, section, slug }: QuestionPage) {
  return '/' + locale + '/' + section + (slug ? '/' + slug : '');
}

export function matchQuestionPage(pathname: string, host: string): QuestionPage | null {
  // A post's content language is independent of the site's UI locale.
  const match = /^\/(zh|en)\/(research|faq)(?:\/([a-z0-9-]+|sitemap\.xml))?\/?$/.exec(pathname)
    ?? /^\/(zh|en)\/(user-blog|blog)(?:\/([a-z0-9-]+\/(?:zho|eng)|sitemap\.xml))?\/?$/.exec(pathname);
  if (!match || isQiewenHost(host)) return null;
  return { locale: match[1] as Locale, section: match[2] as Section, slug: match[3] };
}

export function questionLinks(locale: Locale) {
  return (Object.keys(sections) as Section[]).map(section => ({
    section, label: sections[section][locale], href: questionPath({ locale, section }),
  }));
}
