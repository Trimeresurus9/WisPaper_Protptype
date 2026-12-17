import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Scan, TextCursorInput, ZoomIn } from 'lucide-react';
import { examples } from '../image-to-svg/SvgExamples';
import { api, defaultTitle, home, nameOf, strings, useRefresh } from './api';
import { catalog, illustrations, type Case } from './catalog';
import { Convert, Header } from './PublicHeader';
import { fits } from './preview';
import type { Format, Locale, Shared } from './types';

export type View = Shared;

async function illustration(card: Case): Promise<View> {
  const preview = { width: 640, height: 320, base: card.poster, poster: card.poster };
  if (card.format === 'svg') return { ...card, revision: 0, preview };

  const [, , label, width] = illustrations[card.id as keyof typeof illustrations];
  const response = await fetch(card.poster);
  if (!response.ok) throw Error();
  const svg = await response.text();

  // Remove the trial label from the authored illustration before overlaying
  // its editable box, so shorter replacement text really erases the old label.
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const node = Array.from(doc.querySelectorAll('text')).find((el) => el.textContent === label)!;
  const fontSize = Number(node.getAttribute('font-size'));
  const text = {
    text: label.replace(/ +/g, ' '),
    fontSize,
    width,
    height: fontSize * 1.23,
    align: 'center' as const,
    x: Number(node.getAttribute('x')) - width / 2,
    y: Number(node.getAttribute('y')) - fontSize * 0.96,
    bold: Number(node.getAttribute('font-weight')) >= 600,
    color: node.getAttribute('fill')!,
  };
  node.remove();
  const base = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(doc));
  return { ...card, revision: 0, preview: { ...preview, base, text } };
}

// Only WisPaper examples can point to an SVG file. User shares use a rendered preview.
export async function official(format: Format, locale: Locale, id: string): Promise<View | null> {
  const card = catalog(format, locale).find((c) => c.id === id);
  if (!card) return null;
  if (card.source === 'illustration') return illustration(card);
  if (format === 'pptx') {
    const preview = await fetch('/slide-examples/' + id + '-' + locale + '.json').then((r) => r.json());
    return { ...card, revision: 0, preview };
  }
  const example = examples.find((e) => e.id === id);
  return {
    ...card,
    revision: 0,
    preview: {
      width: example?.width ?? 384,
      height: example?.height ?? 229,
      base: '/svg-examples/' + id + '.svg',
      poster: card.poster,
    },
  };
}

export function Trial({ item, locale }: { item: View; locale: Locale }) {
  const t = strings(locale);
  const { preview, format } = item;
  const { text: box, base, width, height } = preview;
  const [text, setText] = useState(box?.text || '');
  const [error, setError] = useState(false);
  const [zoom, setZoom] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = scroll.current!;
    const x = box ? (box.x + box.width / 2) / width : 0.5;
    const y = box ? (box.y + box.height / 2) / height : 0.5;
    el.scrollLeft = zoom ? x * el.scrollWidth - el.clientWidth / 2 : 0;
    el.scrollTop = zoom ? y * el.scrollHeight - el.clientHeight / 2 : 0;
  }, [zoom]);
  function reset() {
    setText(box?.text || '');
    setError(false);
  }
  function edit(value: string) {
    if (!box || !fits(box, value)) {
      setError(true);
      return;
    }
    setError(false);
    setText(value);
  }
  const focus = () => {
    input.current?.focus();
    input.current?.select();
  };
  const tryText = t('点击文字试改', 'Click to edit text');
  return (
    <div className="is-trial">
      <div className="is-row is-tools">
        <button className="is-action" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
          {zoom ? (
            <>
              <Scan size={16} />
              {t('适应画布', 'Fit to view')}
            </>
          ) : (
            <>
              <ZoomIn size={16} />
              {t('放大', 'Zoom in')}
            </>
          )}
        </button>
      </div>
      <div className="is-scroll" ref={scroll} data-zoom={zoom} tabIndex={zoom ? 0 : -1}>
        <div className="is-paper" style={{ '--ratio': width / height } as React.CSSProperties}>
          <img src={base} alt={item.alt || item.title || defaultTitle(format, locale)} draggable={false} />
          {box && (
            <button
              className="is-box"
              aria-label={tryText}
              onClick={focus}
              style={{
                left: (box.x / width) * 100 + '%',
                top: (box.y / height) * 100 + '%',
                width: (box.width / width) * 100 + '%',
                height: (box.height / height) * 100 + '%',
                color: box.color,
                fontSize: (box.fontSize / width) * 100 + 'cqw',
                fontWeight: box.bold ? 700 : 400,
                textAlign: box.align,
              }}
            >
              {text}
            </button>
          )}
        </div>
      </div>
      {box && (
        <div className="is-controls">
          <label className="is-edit">
            <span>
              <TextCursorInput size={17} />
              {tryText}
            </span>
            <input
              value={text}
              ref={input}
              aria-invalid={error}
              onFocus={(e) => e.target.select()}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <button className="is-action is-reset" disabled={text === box.text && !error} onClick={reset}>
            <RotateCcw size={15} />
            {t('还原', 'Reset')}
          </button>
          {error && (
            <p role="alert">{t('文字超出文本框，请缩短。', 'The text is too long for this box. Shorten it to fit.')}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function Detail({ format, locale, id }: { format: Format; locale: Locale; id: string }) {
  const t = strings(locale);
  const [item, setItem] = useState<View | null>();
  const [failure, setFailure] = useState(false);
  const refresh = async () => {
    try {
      const data = await api<Shared | null | true>('view', { format, id, link: true, revision: item?.revision });
      if (data !== true) setItem(data);
      setFailure(false);
    } catch {
      setFailure(true);
    }
  };
  useRefresh(refresh);
  return (
    <div className="is-page is-ui">
      <Header locale={locale} extra={<Convert format={format} locale={locale} />} />
      <main className="is-detail">
        <a className="is-back" href={home(format, locale) + '#examples'}>
          <ArrowLeft size={16} />
          {nameOf(format, locale)}
        </a>
        {failure ? (
          <button className="is-action" onClick={refresh}>
            {t('载入失败，点击重试', 'Could not load. Retry')}
          </button>
        ) : item === null ? (
          <h1>{t('该分享已失效', 'This share is no longer available.')}</h1>
        ) : !item ? (
          <p>{t('载入中…', 'Loading…')}</p>
        ) : (
          <>
            <div className="is-title">
              <h1>{item.title || defaultTitle(format, locale)}</h1>
            </div>
            <Trial key={item.revision} item={item} locale={locale} />
          </>
        )}
      </main>
    </div>
  );
}
