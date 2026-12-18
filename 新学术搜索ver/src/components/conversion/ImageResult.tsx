import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Download, LoaderCircle } from 'lucide-react';
import { IMAGE_PPTX_DOWNLOAD_COST, InsufficientCredits, useMockCredits } from '../../utils/mockCredits';
import { strings } from '../image-share/api';
import { SlideArtwork, SlideWorkbench } from '../image-to-pptx/SlideWorkbench';
import { readSlideObjects, exportSlideObjects, type SlideObject } from '../image-to-pptx/slideModel';
import { previewCost } from '../image-to-svg/content';
import { DownloadStarted, ShareAction } from '../image-share/SharePanel';
import { SvgPreview } from '../image-to-svg/SvgWorkspace';
import { Receipt } from './Conversion';
import { svgDocument } from '../image-to-svg/vectorize';
import { jobName, type ImageProps, type ImageState, type Job } from './useImageJobs';

function downloadFile(file: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

export function ImageResult({
  format,
  locale,
  pre,
  brand,
  job,
  state,
  url,
  header,
}: ImageProps & { job: Job; state: ImageState; url: string; header: HTMLElement | null }) {
  const t = strings(locale);
  const wallet = useMockCredits(brand);
  const qiewen = brand === 'qiewen';
  const [showSource, setShowSource] = useState(false);
  const paid = wallet.isDownloadPaid(job.id);
  const ppt = format === 'pptx';
  const cost = ppt ? IMAGE_PPTX_DOWNLOAD_COST : previewCost;
  const title = jobName(format, job.file.name);
  const [original, setOriginal] = useState<SlideObject[]>();
  const objects = job.edits ?? original;
  const [downloaded, setDownloaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    if (!job.presentation) return;
    setLoading(true);
    setFailed(false);
    readSlideObjects(job.presentation, job.file)
      .then((data) => {
        if (active) setOriginal(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [job.presentation, job.file, refresh]);
  function reload() {
    // Refresh the saved preview, never discard the user's text or transforms.
    setRefresh((a) => a + 1);
    void state.open(job.id);
  }
  async function download() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const file = ppt
        ? job.edits
          ? await exportSlideObjects(job.presentation!, job.edits)
          : job.presentation!
        : new Blob([svgDocument(job.drawing!)], { type: 'image/svg+xml;charset=utf-8' });
      if (!paid) await wallet.payForDownload(job.id, cost);
      downloadFile(file, ppt ? title : qiewen ? '科研插图.svg' : 'editable.svg');
      setDownloaded(true);
    } catch (error) {
      setError(
        error instanceof InsufficientCredits
          ? t('积分不足，已保留当前结果。', 'Not enough credits. Your result is saved.')
          : t('下载失败，请重试。', 'Download failed. Try again.')
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const drawing = job.drawing;
  const work = objects
    ? { id: job.id, file: job.file, objects }
    : drawing
      ? { id: job.id, drawing }
      : undefined;
  const costLabel = cost.toLocaleString('en-US');
  const filetype = format.toUpperCase();
  return (
    <section className="im-panel im-result">
      {!pre && header && work && createPortal(<ShareAction locale={locale} work={work} />, header)}
      {ppt ? (
        objects ? (
          <SlideWorkbench
            locale={locale}
            filename={title}
            image={job.file}
            objects={objects}
            onRefresh={reload}
            onChange={(edits) => void state.save({ ...job, edits })}
          />
        ) : (
          <div className="im-loading">
            {failed ? (
              <button onClick={reload}>{t('无法加载，重试', 'Could not open. Retry')}</button>
            ) : (
              <LoaderCircle className="im-spin" />
            )}
          </div>
        )
      ) : (
        drawing && (
          <div className="im-vector">
            <div className="im-toolbar">
              {qiewen ? <div className="im-compare" role="group" aria-label="对照原图">
                <button aria-pressed={showSource} onClick={() => setShowSource(true)}>原图</button>
                <button aria-pressed={!showSource} onClick={() => setShowSource(false)}>SVG 预览</button>
              </div> : 'editable.svg'}
            </div>
            <div className="im-vector-stage">
              {showSource ? <img src={url} alt="上传的原图"/> : <SvgPreview drawing={drawing} locale={locale} />}
            </div>
          </div>
        )
      )}
      <aside className="im-aside">
        <h2>{t(filetype + ' 已生成', filetype + ' is ready')}</h2>
        {ppt && objects && (
          <div className="im-thumb">
            <div className="pptx-wb-page">
              <SlideArtwork objects={objects} imageUrl={url} />
            </div>
          </div>
        )}
        <button
          className="im-button im-dark im-download"
          onClick={download}
          disabled={!wallet.ready || busy || (ppt && (!objects || loading))}
        >
          {busy ? <LoaderCircle size={16} className="im-spin" /> : <Download size={16} />}
          {busy
            ? t('正在下载…', 'Downloading…')
            : paid
              ? t('下载 ' + filetype, 'Download ' + filetype)
              : t('支付并下载（' + costLabel + ' 积分）', 'Pay and download (' + costLabel + ' credits)')}
        </button>
        {!pre && downloaded && <DownloadStarted locale={locale} />}
        {qiewen && downloaded && <p role="status">已开始下载，再次下载免费。</p>}
        <button className="im-button im-another" disabled={busy} onClick={() => state.open()}>
          {t('转换另一张图片', 'Convert another image')}
        </button>
        {!pre && job.prompt && <Receipt locale={locale} prompt={job.prompt} />}
        {qiewen && <p className="im-limit">本地描摹预览，支付仅作模拟。</p>}
        {!pre && ppt && (
          <p className="im-limit">
            {job.sample
              ? t('示例使用预制的可编辑幻灯片。', 'This sample uses a prebuilt editable slide.')
              : t(
                  '本地原型将原图放入幻灯片，可另加文本框。',
                  'The local prototype places the image on a slide. You can add text boxes.'
                )}
          </p>
        )}
        {error && (
          <p className="im-error" role="alert">
            {error}
          </p>
        )}
      </aside>
    </section>
  );
}
