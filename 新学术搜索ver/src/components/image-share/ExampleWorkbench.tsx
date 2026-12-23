import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, Globe2, Play, RotateCcw, Scan, Type, Upload, X, ZoomIn } from 'lucide-react';
import { ImageSteps } from '../conversion/ImageSteps';
import { usePlatformLink } from '../feature-seo/FeatureLandingLayout';
import type { FeatureBrand } from '../feature-seo/routes';
import { examples } from '../image-to-svg/SvgExamples';
import { collection, detail, strings, tool } from './api';
import type { Case } from './catalog';
import { official } from './Detail';
import { fits, loadImage } from './preview';
import type { Locale, Preview } from './types';
import '../conversion/image-tool.css';
import './example-workbench.css';

type Props = {
  item: Case;
  locale: Locale;
  brand: FeatureBrand;
  peerPath?: string;
};

function ExampleHeader({ item, locale, brand, peerPath }: Props) {
  const t = strings(locale);
  const other = locale === 'zh' ? 'en' : 'zh';
  const platform = usePlatformLink({ brand, locale, feature: 'examples', detail: true, peerPath });
  const [back, setBack] = useState(brand === 'qiewen' ? '../examples' : collection(locale, item.format));

  useEffect(() => {
    if (brand === 'qiewen' || !document.referrer) return;
    const ref = new URL(document.referrer);
    if (ref.origin === location.origin && [collection(locale), collection(locale, item.format)].includes(ref.pathname)) {
      setBack(ref.pathname + ref.search);
    }
  }, [brand, locale, item.format]);

  return (
    <header>
      <a className="im-back" href={back} aria-label={t('返回科研绘图案例', 'Back to research figure examples')}>
        <ChevronLeft size={21} />
      </a>
      <h1>{item.title}</h1>
      {platform}
      {brand === 'wispaper' && (
        <a className="ic-language" href={detail(item.format, other, item.id)} hrefLang={other}>
          <Globe2 size={15} />{t('English', '中文')}
        </a>
      )}
    </header>
  );
}

// The public preview only supplies the finished figure and, for slides, one text box.
// Keep edits in this view, never in the conversion tool's job or credit stores.
export function ExampleWorkbench(props: Props) {
  const { item, locale, brand } = props;
  const { id, format, title, poster } = item;
  const t = strings(locale);
  const slide = format === 'pptx';
  // Reserve the original paper size while the interactive asset replaces the poster.
  const example = examples.find(entry => entry.id === id);
  const ratio = example ? example.width / example.height : item.source === 'illustration' ? 2 : slide ? 16 / 9 : 384 / 229;
  const extension = format.toUpperCase();
  const filename = title + '.' + format;
  const [preview, setPreview] = useState<Preview | null>();
  const [retry, setRetry] = useState(0);
  const [edit, setEdit] = useState<string>();
  const [tooLong, setTooLong] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const beforeEdit = useRef('');
  const show = useRef<HTMLDialogElement>(null);
  const box = preview?.text;
  const text = edit ?? box?.text;

  useEffect(() => {
    let alive = true;
    async function load() {
      const data = await official(format, locale, id);
      if (!data) throw Error();
      await loadImage(data.preview.base);
      if (alive) setPreview(data.preview);
    }
    load().catch(() => { if (alive) setPreview(null); });
    return () => { alive = false; };
  }, [id, format, locale, retry]);

  useEffect(() => {
    if (!slide) return;
    function present(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.isComposing ||
          event.target instanceof HTMLInputElement || show.current?.open) return;
      if (event.key === 'F5' || event.key.toLowerCase() === 'p') {
        event.preventDefault();
        show.current?.showModal();
      }
    }
    window.addEventListener('keydown', present);
    return () => window.removeEventListener('keydown', present);
  }, [slide]);

  useEffect(() => {
    const stage = canvas.current;
    if (!zoomed || !stage) return;
    stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
    stage.focus({ preventScroll: true });
  }, [zoomed]);

  function artwork(editable = false) {
    const style = box && preview && {
      left: box.x / preview.width * 100 + '%',
      top: box.y / preview.height * 100 + '%',
      width: box.width / preview.width * 100 + '%',
      height: box.height / preview.height * 100 + '%',
      fontSize: box.fontSize / preview.width * 100 + 'cqw',
      fontWeight: box.bold ? 700 : 400,
      color: box.color,
      textAlign: box.align,
    };
    return (
      <div className="ic-sheet">
        <img src={preview?.base ?? poster} alt={item.alt || title} draggable={false} />
        {box && (editable ? (
          <input className="ic-text" ref={input} style={style} value={text} spellCheck={false}
            aria-label={t('编辑文字', 'Edit text')} aria-invalid={tooLong}
            onFocus={event => { beforeEdit.current = event.target.value; event.target.select(); }}
            onBlur={() => setTooLong(false)}
            onChange={event => {
              const valid = fits(box, event.target.value);
              setTooLong(!valid);
              if (valid) setEdit(event.target.value);
            }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Escape') setEdit(beforeEdit.current);
              if (event.key === 'Escape' || event.key === 'Enter') event.currentTarget.blur();
            }}
          />
        ) : <span className="ic-text" style={style}>{text}</span>)}
      </div>
    );
  }

  return (
    <div className="fs-page fs-examples" lang={locale === 'zh' ? 'zh-CN' : 'en'} data-brand={brand}>
      <main className="im-tool ic-detail" style={{
        '--ratio': preview ? preview.width / preview.height : ratio,
      } as React.CSSProperties}>
        <ExampleHeader {...props} />
        <ImageSteps locale={locale} step={2} middle={t('生成 ' + extension, 'Generate ' + extension)} />
        <section className="im-panel im-result" aria-label={t('结果预览', 'Preview result')}>
          <div className="ic-workspace">
            <div className="ic-tools" role="group" aria-label={t('预览工具', 'Preview tools')}>
              <span className="im-filename" title={filename}>{filename}</span>
              {preview === null ? (
                <button onClick={() => { setPreview(undefined); setRetry(n => n + 1); }}>
                  <RotateCcw size={15} />{t('重试交互预览', 'Retry preview')}
                </button>
              ) : slide ? (
                <>
                  <button disabled={!box} onClick={() => { input.current?.focus(); input.current?.select(); }}>
                    <Type size={15} />{t('文本框', 'Text box')}
                  </button>
                  <button aria-label={t('还原', 'Reset')} title={t('还原', 'Reset')} disabled={text === box?.text}
                    onClick={() => setEdit(undefined)}>
                    <RotateCcw size={15} />
                  </button>
                  <button className="ic-play" aria-label={t('开始放映', 'Start slideshow')} aria-keyshortcuts="F5 P"
                    onClick={() => show.current?.showModal()}>
                    <Play size={12} fill="currentColor" />{t('开始放映', 'Present')}<kbd>F5 / P</kbd>
                  </button>
                </>
              ) : (
                <button disabled={!preview} aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
                  {zoomed ? <><Scan size={16} />{t('适应画布', 'Fit to view')}</> : <><ZoomIn size={16} />{t('放大', 'Zoom in')}</>}
                </button>
              )}
            </div>
            <div className="ic-canvas" ref={canvas} data-zoom={zoomed} role="region" aria-label={title} tabIndex={zoomed ? 0 : -1}
              onKeyDown={event => { if (event.key === 'Escape' && zoomed) setZoomed(false); }}
              onPointerDown={event => {
                if (!zoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
                const el = event.currentTarget;
                drag.current = { x: el.scrollLeft + event.clientX, y: el.scrollTop + event.clientY };
                el.setPointerCapture(event.pointerId);
              }}
              onPointerMove={event => {
                if (!drag.current) return;
                event.currentTarget.scrollLeft = drag.current.x - event.clientX;
                event.currentTarget.scrollTop = drag.current.y - event.clientY;
              }}
              onLostPointerCapture={() => { drag.current = null; }}>
              {artwork(true)}
              {tooLong && <p role="alert">{t('文字超出文本框，请缩短。', 'Shorten the text to fit the box.')}</p>}
            </div>
          </div>
          <aside className="im-aside">
            <h2><span><Check size={19} /></span>{t(extension + ' 已生成', extension + ' is ready')}</h2>
            <div className="im-thumb" aria-hidden="true">{artwork()}</div>
            <a className="ic-convert im-button im-dark" href={(brand === 'qiewen' ? '../../..' : '') + tool(format, locale)}>
              <Upload size={16} />{t('转换我的图片', 'Convert my image')}
            </a>
          </aside>
        </section>
        {slide && (
          <dialog className="im-slideshow" aria-label={t('幻灯片放映', 'Slideshow')} ref={show}>
            {artwork()}
            <button aria-label={t('结束放映', 'End slideshow')} onClick={() => show.current?.close()}><X size={20} /></button>
          </dialog>
        )}
      </main>
    </div>
  );
}
