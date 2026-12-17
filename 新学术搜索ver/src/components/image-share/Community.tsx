import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import { FeatureHero, FeaturePageFrame } from '../feature-seo/FeatureLandingLayout';
import { SvgOriginal } from '../image-to-svg/SvgExamples';
import { collection, nameOf, strings, tool } from './api';
import type { Case } from './catalog';
import type { Format, Locale } from './types';
import { CaseGrid, Credit } from './Gallery';
import { figurePrompt } from './figurePrompts';
import { Trial, official, type View } from './Detail';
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
    official(format, locale, id).then(data => {
      if (alive) setView(data);
    }).catch(() => { if (alive) setView(null); });
    return () => { alive = false; };
  }, [retry, id, format, locale]);
  const all = collection(locale);
  const group = collection(locale, format);
  const backLink = (path: string) => previous.split('?')[0] === path ? previous : path;
  return (
    <>
      <article className="ic-detail">
        <nav className="ic-crumbs" aria-label={t('面包屑', 'Breadcrumbs')}>
          <a href={backLink(all)}>{t('科研绘图案例', 'Research Figure Examples')}</a>
          <ChevronRight size={15} aria-hidden="true" />
          <a href={backLink(group)}>{nameOf(format, locale)}</a>
        </nav>
        <h1>{item.title}</h1>
        <Credit card={item} />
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
        <ExamplePrompt text={figurePrompt(id, locale, format)} locale={locale} />
        <div className="ic-actions">
          <a className="ic-convert" href={tool(format, locale)}>
            {t('转换我的图片', 'Convert my image')} <ArrowRight size={16} />
          </a>
          {source === 'official' && format === 'svg' && <SvgOriginal id={id} locale={locale} />}
        </div>
      </article>
      {related.length > 0 && <section className="ic-related">
        <h2>{t('相关案例', 'Related examples')}</h2>
        <CaseGrid cards={related} locale={locale} lazy />
      </section>}
    </>
  );
}

function ExamplePrompt({ text, locale }: { text: string; locale: Locale }) {
  const t = strings(locale);
  const prompt = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  useEffect(() => {
    if (state !== 'copied') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      if (prompt.current) window.getSelection()?.selectAllChildren(prompt.current);
      setState('manual');
    }
  }

  return (
    <section className="ic-prompt">
      <div>
        <h2>{t('示例提示词', 'Example prompt')}</h2>
        <button type="button" onClick={copy} aria-live="polite">
          {state === 'copied' ? <><Check size={16} />{t('已复制', 'Copied')}</>
            : <><Copy size={16} />{t('复制提示词', 'Copy prompt')}</>}
        </button>
      </div>
      <p ref={prompt}>{text}</p>
      {state === 'manual' && <p role="status">{t('请手动复制提示词。', 'Please copy the prompt manually.')}</p>}
    </section>
  );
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
        title={t('科研绘图案例', 'Research Figure Examples')}
        subtitle={t(
          '浏览 SVG 和 PPTX 科研插图，复制示例提示词，试着转换自己的图片。',
          'Explore SVG and PowerPoint figures and copy a prompt to try on your own image.'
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
  if (model.kind === 'pptx') return <PptxLanding locale={locale} />;
  const languageHref = model.kind === 'collection'
    ? collection(other, model.format, model.page)
    : collection(other, model.item.format) + '/' + model.item.id;
  return (
    <FeaturePageFrame page={{ brand: 'wispaper', feature: 'examples', locale }} still languageHref={languageHref}>
      {model.kind === 'detail' ? (
        <div className="ic-gallery ic-collection"><ExampleDetail {...model} /></div>
      ) : <Collection {...model} />}
    </FeaturePageFrame>
  );
}
