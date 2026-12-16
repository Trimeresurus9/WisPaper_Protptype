import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { api, strings, useRefresh } from '../image-share/api';
import { official, Report, Trial, type View } from '../image-share/Detail';
import type { Format, Locale, Shared } from '../image-share/types';
import { useCases, type Case } from '../image-share/catalog';
import { Modal } from './Modal';

function CaseDetail({
  card,
  locale,
  close,
  move,
  index,
  count,
}: {
  card: Case;
  locale: Locale;
  close: () => void;
  move: (delta: number) => void;
  index: number;
  count: number;
}) {
  const t = strings(locale);
  const [item, setItem] = useState<View | null>();
  const [failed, setFailed] = useState(false);
  const version = useRef(0);
  const shared = card.source === 'community';
  async function read() {
    const token = ++version.current;
    try {
      const data = shared
        ? await api<Shared | null | true>('view', { format: card.format, id: card.id, revision: item?.revision })
        : await official(card.format, locale, card.id);
      if (version.current !== token) return;
      if (data !== true) setItem(data?.title ? data : null);
      setFailed(false);
    } catch {
      if (version.current === token) setFailed(true);
    }
  }
  useRefresh(read, shared);
  useEffect(() => {
    if (!shared) void read();
  }, []);
  const original = card.source === 'official' && card.format === 'svg' ? '/svg-examples/' + card.id + '.svg' : null;
  return (
    <Modal title={card.title} subtitle={card.byline || t('匿名', 'Anonymous')} close={close} locale={locale}>
      <div className="is-ui ct-case">
        {failed ? (
          <button className="is-action" onClick={read}>
            {t('加载失败，重试', 'Could not load. Retry')}
          </button>
        ) : item === null ? (
          <p>{t('该分享已失效', 'This share is no longer available.')}</p>
        ) : !item ? (
          <p>{t('加载中…', 'Loading…')}</p>
        ) : (
          <Trial item={item} locale={locale} key={item.revision} />
        )}
        <div className="ct-footer">
          <button className="ct-more" onClick={() => move(-1)}>
            <ChevronLeft size={15} />
            {t('上一个', 'Previous')}
          </button>
          {original && (
            <div className="ct-actions">
              <a className="ct-textlink" download={card.id + '.svg'} href={original}>
                <Download size={15} />
                {t('下载 SVG', 'Download SVG')}
              </a>
              <a className="ct-textlink" href={original} target="_blank" rel="noopener">
                {t('打开原件', 'Open original')}
                <ArrowUpRight size={15} />
              </a>
            </div>
          )}
          {shared && item ? (
            <Report item={item} locale={locale} />
          ) : (
            !original && (
              <span className="ct-sub">
                {index + 1} / {count}
              </span>
            )
          )}
          <button className="ct-more" onClick={() => move(1)}>
            {t('下一个', 'Next')}
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function CaseGallery({ locale, format }: { locale: Locale; format: Format }) {
  const t = strings(locale);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState<string>();
  const { cards, failed, update } = useCases(format, locale, true);
  const index = cards.findIndex((card) => card.id === active);
  const current = cards[index];
  return (
    <section className="ct-gallery">
      <div className="ct-bar ct-community-head">
        <h2>{t('社区案例', 'Community examples')}</h2>
        {cards.length > 6 && (
          <button className="ct-more" onClick={() => setExpanded(!expanded)}>
            {expanded ? t('收起', 'Show less') : t('查看全部', 'View all')}
            {expanded ? <ChevronLeft size={15} /> : <ArrowRight size={15} />}
          </button>
        )}
      </div>
      {failed && (
        <button className="ct-textlink" onClick={update}>
          {t('投稿加载失败，重试', 'Could not load posts. Retry')}
        </button>
      )}
      <div className="ct-grid">
        {(expanded ? cards : cards.slice(0, 6)).map((card) => (
          <button key={card.id} className="ct-example" aria-haspopup="dialog" onClick={() => setActive(card.id)}>
            <span className="ct-art">
              <img alt="" src={card.poster} loading="lazy" />
            </span>
            <span className="ct-caption">
              <strong title={card.title}>{card.title}</strong>

              <span className="ct-author">
                {card.source === 'community' ? card.byline || t('匿名', 'Anonymous') : t('示例', 'Example')}
              </span>
            </span>
          </button>
        ))}
      </div>
      {current && (
        <CaseDetail
          key={current.id}
          card={current}
          locale={locale}
          close={() => setActive(undefined)}
          index={index}
          count={cards.length}
          move={(delta) => setActive(cards[(index + delta + cards.length) % cards.length].id)}
        />
      )}
    </section>
  );
}
