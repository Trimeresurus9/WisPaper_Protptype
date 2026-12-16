import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Locale, ReviewItem } from './types';
import { api, defaultTitle, home, nameOf, strings, toUrl, tool, useRefresh } from './api';
import { Dialog, Inspect, statusLabel } from './Common';
import { Header } from './PublicHeader';

function Review({ item, locale, refresh }: { item: ReviewItem; locale: Locale; refresh: () => void }) {
  const t = strings(locale);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const [reason, setReason] = useState(
    t('请检查成品中是否有不便公开的内容。', 'Check the result for content that should remain private.')
  );
  async function review(approve: boolean) {
    try {
      await api('moderate', { id: item.id, approve, reason });
      setOpen(false);
      refresh();
    } catch {
      setError(true);
    }
  }
  const decline = item.status === 'pending' ? t('退回', 'Return') : t('下架', 'Take down');
  return (
    <>
      {item.reports.map((report, i) => (
        <p role="alert" key={i}>
          {t('举报：', 'Report: ')}
          {report}
        </p>
      ))}
      <div className="is-row">
        <button className="is-danger" onClick={() => setOpen(true)}>
          {decline}
        </button>
        {item.status === 'pending' && (
          <button className="is-primary" onClick={() => review(true)}>
            {t('审核通过', 'Approve')}
          </button>
        )}
        {item.status === 'published' && <a href={toUrl(item, locale)}>{t('查看案例', 'View example')}</a>}
      </div>
      {error && <p role="alert">{t('状态已变化，请刷新。', 'Status changed. Refresh to continue.')}</p>}
      {open && (
        <Dialog title={decline} close={() => setOpen(false)}>
          <label className="is-field">
            {t('原因', 'Reason')}
            <textarea maxLength={160} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className="is-foot">
            <button disabled={!reason.trim()} className="is-primary" onClick={() => review(false)}>
              {decline}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

export function ReviewPage({ locale }: { locale: Locale }) {
  const t = strings(locale);
  const [data, setData] = useState<ReviewItem[]>();
  const [failed, setFailed] = useState(false);
  const refresh = () =>
    api<ReviewItem[]>('review')
      .then((rows) => {
        setFailed(false);
        setData(rows);
      })
      .catch(() => setFailed(true));
  useRefresh(refresh);
  return (
    <div className="is-page is-ui">
      <Header locale={locale} />
      <main className="is-manage">
        <h1>{t('模拟审核', 'Demo review')}</h1>
        <p>
          {t(
            '仅审核本浏览器的投稿。请退回重复、模糊或含敏感信息的作品。',
            'Review submissions from this browser. Return duplicates, unclear images or sensitive content.'
          )}
        </p>
        {failed ? (
          <button onClick={refresh}>{t('载入失败，点击重试', 'Could not load. Retry')}</button>
        ) : !data ? (
          <p>{t('正在载入…', 'Loading…')}</p>
        ) : !data.length ? (
          <p>{t('暂无待处理作品', 'No submissions to review')}</p>
        ) : (
          data.map((item) => (
            <section className="is-group" key={item.id}>
              <a href={home(item.format, locale) + '#examples'}>
                {nameOf(item.format, locale)}
                <ArrowUpRight size={14} />
              </a>
              <article className="is-entry">
                <Inspect locale={locale} preview={item.preview} />
                <div>
                  <div className="is-meta">
                    <strong>{item.title || defaultTitle(item.format, locale)}</strong>
                    <span>{item.byline || t('匿名', 'Anonymous')}</span>
                    <b>{statusLabel(item, locale)}</b>
                  </div>
                  {item.caption && <p>{item.caption}</p>}
                  <Review item={item} locale={locale} refresh={refresh} />
                </div>
              </article>
            </section>
          ))
        )}
        <nav>
          <a href={tool('svg', locale)}>{nameOf('svg', locale)}</a>
          <a href={tool('pptx', locale)}>{nameOf('pptx', locale)}</a>
        </nav>
      </main>
    </div>
  );
}
