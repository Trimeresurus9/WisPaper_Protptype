import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { FeatureHero, FeaturePageFrame } from '../feature-seo/FeatureLandingLayout';
import { SvgOriginal } from '../image-to-svg/SvgExamples';
import { api, collection, isLocal, nameOf, strings, tool } from './api';
import type { Case } from './catalog';
import type { Format, Locale } from './types';
import { CaseGrid, Credit } from './Gallery';
import { Report, Trial, official, type View } from './Detail';
import { PptxLanding } from './PptxLanding';
import './community.css';

export type CommunityModel =
  | { kind: 'pptx'; locale: Locale }
  | { kind: 'collection'; locale: Locale; formats: Format[]; format?: Format; page: number; pages: number; cards: Case[] }
  | { kind: 'detail'; locale: Locale; item: Case; related: Case[] };

function ExampleDetail({ item, related, locale }: Extract<CommunityModel, {kind: 'detail'}>) {
  const { id, format, source } = item;
  const t = strings(locale);
  const [view, setView] = useState<View | null>();
  const [retry, setRetry] = useState(0);
  const [previous, setPrevious] = useState('');
  useEffect(() => {
    const ref = document.referrer && new URL(document.referrer);
    if (ref && ref.origin === location.origin && /^\/(zh|en)\/(image-to-(svg|pptx)\/)?examples$/.test(ref.pathname)) {
      setPrevious(ref.pathname + ref.search);
    }
    let alive = true;
    const load = source === 'community'
      ? api<View | null>('view', { id, format })
      : official(format, locale, id);
    load.then(data => {
      if (alive) {
        if (!data && source === 'community') location.reload();
        else setView(data);
      }
    }).catch(() => { if (alive) setView(null); });
    return () => { alive = false; };
  }, [retry, id, format, locale, source]);
  const all = collection(locale);
  const group = collection(locale, format);
  const backLink = (path: string) => previous.split('?')[0] === path ? previous : path;
  return (
    <>
      <article className="ic-detail">
        <nav className="ic-crumbs" aria-label={t('面包屑', 'Breadcrumbs')}>
          <a href={backLink(all)}>{t('社区案例', 'Community examples')}</a>
          <ChevronRight size={15} aria-hidden="true" />
          <a href={backLink(group)}>{nameOf(format, locale)}</a>
        </nav>
        <h1>{item.title}</h1>
        <Credit card={item} locale={locale} />
        <figure>
          <div className="is-ui">
            {view ? <Trial item={view} locale={locale} /> : (
              <div className="ic-still">
                <img src={item.poster} alt={item.alt || item.title} />
                {view === null && <button onClick={() => setRetry(retry + 1)}>{t('重试交互预览', 'Retry interactive preview')}</button>}
              </div>
            )}
          </div>
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
        <div className="ic-actions">
          <a className="ic-convert" href={tool(format, locale)}>
            {t('转换我的图片', 'Convert my image')} <ArrowRight size={16} />
          </a>
          {source === 'official' && format === 'svg' && <SvgOriginal id={id} locale={locale} />}
          {isLocal() && <LocalReport item={item} locale={locale} />}
        </div>
      </article>
      {related.length > 0 && <section className="ic-related">
        <h2>{t('相关案例', 'Related examples')}</h2>
        <CaseGrid cards={related} locale={locale} lazy />
      </section>}
    </>
  );
}

// The prototype's report form is only available after connecting to the local service.
function LocalReport({ item, locale }: { item: Case; locale: Locale }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => setEnabled(true), []);
  return enabled ? <Report item={item} locale={locale} /> : null;
}

function Collection({ locale, format, formats, page, pages, cards }: Extract<CommunityModel, { kind: 'collection' }>) {
  const t = strings(locale);
  const pageHref = (p: number) => collection(locale, format, p);

  // Native navigation preserves history. The same offset is used for the
  // breadcrumb when it returns to a previously visited page of this list.
  useEffect(() => {
    const key = 'examples-scroll:' + pageHref(page);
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
  }, [format, locale, page]);

  return (
    <>
      <FeatureHero
        title={t('WisPaper 社区案例', 'WisPaper Community Examples')}
        subtitle={t(
          '从实验光路图到模型训练曲线，看看科研插图转成 SVG 或 PPTX 的效果。',
          'Explore research figures in SVG and PowerPoint, from optical diagrams to model training curves.'
        )}
        form={
          <nav className="fs-chips ic-filters" aria-label={t('格式', 'Format')}>
            {[undefined, ...formats].map(kind =>
              <a className="fs-chip" key={kind || 'all'} href={collection(locale, kind)} aria-current={format === kind ? 'page' : undefined}>
                {kind ? nameOf(kind, locale) : t('全部', 'All')}
              </a>
            )}
          </nav>
        }
        trust={[t('仅展示 WisPaper 示例和作者授权公开的作品。', 'All examples are shared with permission.')]}
      />
      <div className="ic-gallery ic-collection">
        <CaseGrid cards={cards} locale={locale} wall />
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
  const { locale } = model;
  const other = locale === 'zh' ? 'en' : 'zh';
  useEffect(() => {
    if (model.kind === 'pptx') return;
    const refresh = () => location.reload();
    const restore = (e: PageTransitionEvent) => { if (e.persisted) refresh(); };
    window.addEventListener('pageshow', restore);
    import.meta.hot?.on('image-shares:publication', refresh);
    return () => {
      window.removeEventListener('pageshow', restore);
      import.meta.hot?.off('image-shares:publication', refresh);
    };
  }, []);
  if (model.kind === 'pptx') return <PptxLanding locale={locale} />;
  const languageHref = model.kind === 'collection'
    ? collection(other, model.format, model.page)
    : collection(other, model.item.format) + (model.item.locale ? '' : '/' + model.item.id);
  return (
    <FeaturePageFrame page={{ brand: 'wispaper', feature: 'examples', locale }} still languageHref={languageHref}>
      {model.kind === 'detail' ? (
        <div className="ic-gallery ic-collection"><ExampleDetail {...model} /></div>
      ) : <Collection {...model} />}
    </FeaturePageFrame>
  );
}
