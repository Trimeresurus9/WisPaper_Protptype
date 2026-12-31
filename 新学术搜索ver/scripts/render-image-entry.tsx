import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResearchLanding } from '../src/components/ResearchLanding';
import DesktopLanding from '../src/components/desktop/DesktopLanding';
import { Gallery } from '../src/components/image-share/Gallery';
import { nameOf, home } from '../src/components/image-share/api';
import type { Format, Locale } from '../src/components/image-share/types';

// Initial, non-interactive HTML for the existing app routes. main.tsx takes
// over with the workspace and its browser-only task state when JS is enabled.
export function renderEntry(locale: Locale, format?: Format | 'desktop') {
  if (format === 'desktop') return renderToStaticMarkup(<DesktopLanding locale={locale} />);
  const noop = () => {};
  if (!format) return renderToStaticMarkup(
    <ResearchLanding language={locale} onLanguageChange={noop} onSearch={noop}
      onOpenWorkspace={noop} onOpenLibrary={noop} onOpenAgent={noop} onOpenPricing={noop} />
  );
  return renderToStaticMarkup(<main style={{margin:'32px auto',width:'92%',maxWidth:'1200px'}}>
    <h1><a href={home(format,locale)}>{nameOf(format,locale)}</a></h1>
    <p>{locale === 'zh' ? '请启用 JavaScript 以上传和转换图片。' : 'Enable JavaScript to upload and convert images.'}</p>
    <Gallery locale={locale} format={format} external />
  </main>);
}
