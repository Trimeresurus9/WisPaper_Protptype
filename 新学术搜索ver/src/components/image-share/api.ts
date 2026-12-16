/// <reference types="vite/client" />
import { useEffect, useRef } from 'react';
import type { Format, Locale, Managed } from './types';
import { pptxToolPath, svgToolPath } from '../image-to-svg/content';

export const home = (format: Format, locale: Locale) => '/' + locale + '/image-to-' + format;
export const tool = (format: Format, locale: Locale) => (format === 'svg' ? svgToolPath : pptxToolPath) + '?lang=' + locale;
export const detail = (format: Format, locale: Locale, id: string, link = false) =>
  home(format, locale) + (link ? '/share/' : '/examples/') + id;
export const toUrl = (item: Pick<Managed, 'id' | 'format' | 'locale' | 'status'>, locale: Locale) =>
  location.origin + detail(item.format, item.locale || locale, item.id, item.status === 'link');
export const strings = (locale: Locale) => (zh: string, en: string) => (locale === 'zh' ? zh : en);
export const nameOf = (format: Format, locale: Locale) => (locale === 'zh' ? '图片转 ' : 'Image to ') + format.toUpperCase();
export { defaultTitle } from './titles';

export const isLocal = () => !import.meta.env.SSR && import.meta.env.DEV && ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
export const collection = (locale: Locale, format?: Format, page = 1) =>
  (format ? home(format, locale) : '/' + locale) + '/examples' + (page > 1 ? '?page=' + page : '');
const accountKey = 'wispaper-image-share-account';
const channel = 'image-shares:refresh';

export async function api<T>(action: string, body: object = {}): Promise<T> {
  if (!isLocal()) throw Error('Local preview only');
  let browser = localStorage.getItem(accountKey);
  if (!browser) {
    browser = crypto.randomUUID();
    localStorage.setItem(accountKey, browser);
  }
  const response = await fetch('/local-image-shares/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Prototype-Visitor': browser },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw Error('Share request failed');
  return response.json();
}

export function useRefresh(callback: () => void, enabled = true) {
  const ref = useRef(callback);
  ref.current = callback;
  useEffect(() => {
    if (!enabled) return;
    const refresh = () => ref.current();
    refresh();
    import.meta.hot?.on(channel, refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      import.meta.hot?.off(channel, refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [enabled]);
}
