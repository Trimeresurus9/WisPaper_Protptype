import type { Format, Locale } from './types';

// Keep file names, prompts and author identities out of public metadata.
export function defaultTitle(format: Format, locale: Locale, sample = false) {
  if (sample) {
    if (format === 'svg') return locale === 'zh' ? '双光路干涉实验装置' : 'Two-beam interferometer';
    return locale === 'zh' ? '时序信号分类流程' : 'Time series classification';
  }
  return format.toUpperCase() + (locale === 'zh' ? ' 转换结果' : ' conversion result');
}
