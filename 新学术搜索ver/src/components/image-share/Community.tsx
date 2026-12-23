import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FeatureHero, FeaturePageFrame } from '../feature-seo/FeatureLandingLayout';
import type { FeatureBrand } from '../feature-seo/routes';
import { ExampleWorkbench } from './ExampleWorkbench';
import { collection, detail, nameOf, strings } from './api';
import { featuredIds, type Case } from './catalog';
import type { Format, Locale } from './types';
import { CaseGrid } from './Gallery';
import { PptxLanding } from './PptxLanding';
import './community.css';

export type CommunityModel =
  | { kind: 'pptx'; brand: 'wispaper'; locale: Locale }
  | { kind: 'collection'; brand: FeatureBrand; locale: Locale; formats: Format[]; format?: Format; page: number; pages: number; cards: Case[] }
  | { kind: 'detail'; brand: FeatureBrand; locale: Locale; item: Case };

function Collection({ brand, locale, format, formats, page, pages, cards }: Extract<CommunityModel, { kind: 'collection' }>) {
  const qiewen = brand === 'qiewen';
  const t = strings(locale);
  const pageHref = (p: number) => collection(locale, format, p);

  // Native navigation preserves history. The same offset is used for the
  // back link when it returns to a previously visited page of this list.
  useEffect(() => {
    const key = 'examples-scroll:' + (qiewen ? 'qiewen:' : '') + pageHref(page);
    const remember = () => {
      try { sessionStorage.setItem(key, String(window.scrollY)); } catch {}
    };
    const prev = document.referrer && new URL(document.referrer);
    if (prev && prev.origin === location.origin && /\/examples\/[\w-]+$/.test(prev.pathname)) {
      try {
        const y = sessionStorage.getItem(key);
        if (y !== null) window.scrollTo(0, Number(y));
      } catch {}
    }
    window.addEventListener('pagehide', remember);
    return () => window.removeEventListener('pagehide', remember);
  }, [qiewen, format, locale, page]);

  return (
    <>
      <FeatureHero
        title={t('科研绘图案例', 'Research Figure Examples')}
        subtitle={qiewen ? '打开 SVG 案例，放大查看线条和标注。' : t(
          '放大查看 SVG 插图，或在 PPTX 中试改文字、放映幻灯片。',
          'Zoom in on SVG figures or edit text and present PowerPoint slides.'
        )}
        form={!qiewen &&
          <nav className="fs-chips ic-filters" aria-label={t('格式', 'Format')}>
            {[undefined, ...formats].map(kind =>
              <a className="fs-chip" key={kind || 'all'} href={collection(locale, kind)} aria-current={format === kind ? 'page' : undefined}>
                {kind ? nameOf(kind, locale) : t('全部', 'All')}
              </a>
            )}
          </nav>
        }
      />
      <div className="ic-gallery ic-collection">
        <CaseGrid cards={cards} locale={locale} directory={qiewen ? './examples/' : undefined} wall />
        {pages > 1 && (
          <nav className="ic-pager" aria-label={t('分页', 'Pagination')}>
            {page > 1 && <a rel="prev" href={pageHref(page - 1)} aria-label={t('上一页', 'Previous page')}><ChevronLeft size={18} /></a>}
            {Array.from({length:pages}, (_, i) => i + 1).map(n =>
              <a key={n} aria-current={page === n ? 'page' : undefined} href={pageHref(n)}>{n}</a>
            )}
            {page < pages && <a rel="next" href={pageHref(page + 1)} aria-label={t('下一页', 'Next page')}><ChevronRight size={18} /></a>}
          </nav>
        )}
      </div>
    </>
  );
}

export function Community({ model }: { model: CommunityModel }) {
  const { brand, locale } = model;
  const other = locale === 'zh' ? 'en' : 'zh';
  if (model.kind === 'pptx') return <PptxLanding locale={locale} />;
  if (model.kind === 'detail') {
    const { item } = model;
    const peerPath = item.format === 'svg' && featuredIds.svg.includes(item.id)
      ? detail('svg', 'zh', item.id) : undefined;
    return <ExampleWorkbench key={item.id} {...model} peerPath={peerPath} />;
  }
  const languageHref = collection(other, model.format, model.page);
  const peerPath = model.format === 'svg' && model.page === 1 ? collection('zh', 'svg') : undefined;
  return (
    <FeaturePageFrame page={{ brand, feature: 'examples', locale, peerPath, detail: false }} still languageHref={languageHref}>
      <Collection {...model} />
    </FeaturePageFrame>
  );
}
