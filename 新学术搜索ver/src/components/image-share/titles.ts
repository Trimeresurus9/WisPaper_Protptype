import type { Format, Locale } from './types';

// Keep file names, prompts and author identities out of shared previews.
export function defaultTitle(format: Format, locale: Locale) {
  return format.toUpperCase() + (locale === 'zh' ? ' 转换结果' : ' conversion result');
}
