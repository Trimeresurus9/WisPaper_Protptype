import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { Launcher, Prompt, Progress, Receipt, ToolFrame } from '../conversion/Conversion';
import { Modal } from '../conversion/Modal';
import { useLocalTasks } from '../conversion/localTasks';
import { strings } from '../image-share/api';
import type { Locale } from '../image-share/types';
import { DownloadStarted, ShareAction } from '../image-share/SharePanel';
import { SlideWorkbench } from '../image-to-pptx/SlideWorkbench';
import { exportSlideObjects } from '../image-to-pptx/slideModel';
import {
  buildFigure,
  crop,
  figureTasks,
  openDocument,
  outputName,
  renderPage,
  samplePdf,
  sampleRegion,
  type FigureTask,
  type FigureSource,
  type Region,
} from './figureTask';

type State = ReturnType<typeof useLocalTasks<FigureTask>>;
type Active = { locale: Locale; task: FigureTask; state: State };

function price(locale: Locale) {
  return strings(locale)('预计消耗 40,000 credits', 'Estimated cost: 40,000 credits');
}

function Compare({ locale, close, sample }: { locale: Locale; close: () => void; sample: () => void }) {
  const t = strings(locale);
  return (
    <Modal title={t('输入与输出示例', 'Input and output example')} locale={locale} close={close}>
      <div className="ct-sheet">
        <div className="ct-paper">
          <b>Multimodal Representation Learning</b>
          <i />
          <img className="ct-fullart" src="/tool-figures/fusion.svg" alt={t('框选 PDF 插图', 'Selected PDF figure')} />
          <i />
        </div>
        <ArrowRight size={20} />
        <div className="ct-slide">
          <img className="ct-fullart" src="/tool-figures/fusion.svg" alt={t('PPTX 插图', 'PPTX figure')} />
        </div>
      </div>
      <div className="ct-footer">
        <div className="ct-actions">
          <a className="ct-textlink" download="Multimodal_reasoning_survey.pdf" href={samplePdf}>
            <Download size={15} />
            {t('保存示例 PDF', 'Save sample PDF')}
          </a>
          <a
            className="ct-textlink"
            download="WisPaper-Fig2PPT-矢量插图示例.pdf"
            href="/examples/fig2ppt-vector-sample-bilingual.pdf"
          >
            {t('双语矢量示例', 'Bilingual vector sample')}
          </a>
        </div>
        <button className="ct-primary" onClick={sample}>
          {t('体验框选', 'Try selection')}
        </button>
      </div>
    </Modal>
  );
}

function Selection({
  locale,
  task,
  state,
  pick,
  accept,
}: Active & { pick: () => void; accept: (files: FileList) => void }) {
  const t = strings(locale);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState<HTMLCanvasElement>();
  const [zoom, setZoom] = useState(100);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [drag, setDrag] = useState<Region>();
  const start = useRef<{ x: number; y: number } | undefined>(undefined);
  const pageHost = useRef<HTMLDivElement>(null);
  const selection = task.selection;
  const visible = drag ?? selection;
  const preview = useMemo(() => (page && selection ? crop(page, selection).toDataURL() : undefined), [page, selection]);

  useEffect(() => {
    let active = true;
    let doc: PDFDocumentProxy | undefined;
    setError(false);
    openDocument(task.file)
      .then((value) => {
        doc = value;
        if (active) setPdf(value);
        else void value.loadingTask.destroy();
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
      void doc?.loadingTask.destroy();
    };
  }, [task.file, attempt]);
  useEffect(() => {
    if (!pdf) return;
    let active = true;
    setError(false);
    renderPage(pdf, task.page)
      .then((canvas) => {
        if (!active) return;
        pageHost.current?.replaceChildren(canvas);
        setPage(canvas);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [pdf, task.page]);
  function turn(number: number) {
    setPage(undefined);
    setZoom(100);
    pageHost.current?.replaceChildren();
    void state.save({ ...task, page: number, selection: undefined });
  }
  function point(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const unit = (n: number) => Math.max(0, Math.min(1, n));
    return { x: unit((event.clientX - rect.left) / rect.width), y: unit((event.clientY - rect.top) / rect.height) };
  }
  function move(event: React.PointerEvent<HTMLDivElement>, end = false) {
    const origin = start.current;
    if (!origin || !event.isPrimary) return;
    const { x, y } = point(event);
    const rect = {
      x: Math.min(origin.x, x),
      y: Math.min(origin.y, y),
      width: Math.abs(x - origin.x),
      height: Math.abs(y - origin.y),
    };
    if (!end) {
      setDrag(rect);
      return;
    }
    setDrag(undefined);
    start.current = undefined;
    void state.save({ ...task, selection: rect.width >= 0.02 && rect.height >= 0.02 ? rect : undefined });
  }
  function submit() {
    if (!page || !selection || error) return;
    const canvas = crop(page, selection);
    void state.submit(task, async (job) => {
      await new Promise((resolve) => setTimeout(resolve, 900));
      return { result: await buildFigure(job, canvas) };
    });
  }

  return (
    <div
      className="ct-edit ct-paperedit"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        accept(e.dataTransfer.files);
      }}
    >
      <section className="ct-original">
        <div className="ct-sourcebar">
          <span>
            <svg width="22" height="26" viewBox="0 0 24 28" aria-hidden="true">
              <path d="M4 1h10l7 7v17H4Z" fill="#fff1ee" stroke="#eb9d91" />
              <path d="M14 1v7h7" fill="#f8c5bd" />
              <rect x="1" y="12" width="20" height="10" rx="2" fill="#df6657" />
              <text x="11" y="19.6" textAnchor="middle" fontSize="7" fontWeight="600" fill="white">
                PDF
              </text>
            </svg>
            <b title={task.file.name}>{task.file.name}</b>
          </span>
          <button className="ct-textlink" onClick={pick}>
            {t('更换 PDF', 'Change PDF')}
          </button>
        </div>
        <div className="ct-workspace">
          <div className="ct-scroll">
            {error ? (
              <div className="ct-hint" role="alert">
                {t('无法打开此页，请检查 PDF 或更换文件。', 'Cannot open this page. Check or replace the PDF.')}
                <button
                  className="ct-textlink"
                  onClick={() => {
                    setPage(undefined);
                    setPdf(undefined);
                    setAttempt((a) => a + 1);
                  }}
                >
                  {t('重新读取', 'Reload')}
                </button>
              </div>
            ) : (
              !page && (
                <p className="ct-hint" role="status">
                  {t('正在读取 PDF…', 'Opening PDF…')}
                </p>
              )
            )}
            <div
              className="ct-cropzone"
              style={
                {
                  '--ct-zoom': zoom / 100,
                  width: zoom * 0.94 + '%',
                  display: page && !error ? 'block' : 'none',
                } as React.CSSProperties
              }
              onPointerDown={(e) => {
                if (e.button !== 0 || !e.isPrimary) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = point(e);
              }}
              onPointerMove={(e) => move(e)}
              onPointerUp={(e) => move(e, true)}
              onPointerCancel={() => {
                start.current = undefined;
                setDrag(undefined);
              }}
            >
              <div ref={pageHost} />
              {visible && (
                <span
                  className="ct-selection"
                  style={{
                    left: visible.x * 100 + '%',
                    top: visible.y * 100 + '%',
                    width: visible.width * 100 + '%',
                    height: visible.height * 100 + '%',
                  }}
                />
              )}
            </div>
          </div>
          <div className="ct-pageindex">
            <span>
              {pdf && pdf.numPages > 1 && (
                <button
                  aria-label={t('上一页', 'Previous page')}
                  disabled={task.page <= 1}
                  onClick={() => turn(task.page - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
              )}
              {t('第 ' + task.page + ' 页', 'Page ' + task.page)}
              {pdf && pdf.numPages > 1 ? ' / ' + pdf.numPages : ''}
              {pdf && pdf.numPages > 1 && (
                <button
                  aria-label={t('下一页', 'Next page')}
                  disabled={task.page >= pdf.numPages}
                  onClick={() => turn(task.page + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              )}
            </span>
            <span>
              <button aria-label={t('缩小', 'Zoom out')} disabled={zoom <= 70} onClick={() => setZoom(zoom - 10)}>
                <ZoomOut size={15} />
              </button>
              {zoom}%
              <button aria-label={t('放大', 'Zoom in')} disabled={zoom >= 180} onClick={() => setZoom(zoom + 10)}>
                <ZoomIn size={15} />
              </button>
            </span>
            {selection ? (
              <button className="ct-textlink" onClick={() => void state.save({ ...task, selection: undefined })}>
                {t('重新框选', 'Reselect')}
              </button>
            ) : (
              task.sample && (
                <button className="ct-textlink" onClick={() => void state.save({ ...task, selection: sampleRegion })}>
                  {t('恢复选区', 'Restore selection')}
                </button>
              )
            )}
          </div>
        </div>
      </section>
      <section className="ct-form">
        <div className="ct-bar">
          <h2>{preview ? t('已选插图', 'Selected figure') : t('框选插图', 'Select a figure')}</h2>
        </div>
        <div className="ct-framed">
          {preview ? (
            <img alt={t('已选插图', 'Selected figure')} src={preview} />
          ) : (
            <p className="ct-hint">{t('在论文页面拖动，框住目标插图。', 'Drag on the page to select a figure.')}</p>
          )}
        </div>
        {preview && (
          <Prompt
            locale={locale}
            format="pptx"
            value={task.prompt || ''}
            onChange={(prompt) => void state.save({ ...task, prompt })}
          />
        )}
        {task.status === 'failed' && (
          <p role="alert" className="ct-error">
            {t(
              '未能生成 PPTX。请检查选区或修改提示词后重试。',
              'Could not create PPTX. Check your selection or edit your prompt and try again.'
            )}
          </p>
        )}
        <div className="ct-price">
          <p className="ct-sub">{price(locale)}</p>
        </div>
        <button className="ct-primary" disabled={!preview || !!drag || error} onClick={submit}>
          {task.status === 'failed' ? t('重试生成 PPTX', 'Retry PPTX') : t('生成 PPTX', 'Create PPTX')}
        </button>
      </section>
    </div>
  );
}

function ResultDialog({ locale, task, state }: Active) {
  const { image, presentation, objects } = task.result!;
  const t = strings(locale);
  const [busy, setBusy] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [failed, setFailed] = useState(false);
  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      const blob = await exportSlideObjects(presentation, objects);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = outputName(task.file);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      setDownloaded(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  function adjust() {
    // Regenerating is a new result: leave earlier edits and share identifiers intact.
    state.begin({
      id: 'figure-' + crypto.randomUUID(),
      file: task.file,
      page: task.page,
      sample: task.sample,
      selection: task.selection,
      status: 'draft',
      updatedAt: Date.now(),
    });
  }
  return (
    <Modal
      title={outputName(task.file)}
      actions={<ShareAction locale={locale} work={{ id: task.id, file: image, objects }} />}
      locale={locale}
      close={state.close}
      subtitle={t(
        '已完成 · 第 ' + task.page + ' 页 · 本地演示，未调用模型',
        'Completed · Page ' + task.page + ' · Local demo, no AI model used'
      )}
    >
      <div className="ct-result">
        <SlideWorkbench
          locale={locale}
          image={image}
          objects={objects}
          onChange={(next) => void state.save({ ...task, result: { ...task.result!, objects: next } })}
        />
        <Receipt prompt={task.prompt} locale={locale} />
        {(failed || state.error) && (
          <p className="ct-error" role="alert">
            {failed
              ? t('导出失败，请重试。', 'Export failed. Try again.')
              : t('修改未保存，请先下载。', 'Changes were not saved. Download this version first.')}
          </p>
        )}
        <div className="ct-footer">
          <button className="ct-textlink" onClick={adjust}>
            {t('调整选区并重新生成', 'Adjust selection')}
          </button>
          <button className="ct-primary" disabled={busy} onClick={download}>
            {t('下载 PPTX', 'Download PPTX')}
          </button>
          {downloaded && <DownloadStarted locale={locale} />}
        </div>
      </div>
    </Modal>
  );
}

interface Props {
  locale: Locale;
  readerSource?: FigureSource;
  onBackToTools: () => void;
  onBackToReader?: () => void;
}

export function FigureTool({ locale, readerSource, onBackToReader, onBackToTools }: Props) {
  const t = strings(locale);
  const state = useLocalTasks(figureTasks);
  const { task } = state;
  const tool = { format: 'pptx' as const, locale };
  const input = useRef<HTMLInputElement>(null);
  const [compare, setCompare] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);
  const pick = () => input.current?.click();
  function accept(files: FileList | File[], sample = false) {
    if (!files.length) return;
    request.current++;
    const file = files[0];
    if (files.length !== 1 || (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name))) {
      setError(t('请选择一份 PDF 文件。', 'Choose one PDF file.'));
      return;
    }
    setError('');
    state.begin({
      id: 'figure-' + crypto.randomUUID(),
      file,
      page: 1,
      sample,
      updatedAt: Date.now(),
      status: 'draft',
      selection: sample ? sampleRegion : undefined,
    });
  }
  async function sample() {
    setCompare(false);
    const token = ++request.current;
    try {
      const response = await fetch(samplePdf);
      if (!response.ok) throw Error();
      const file = new File([await response.blob()], 'Multimodal_reasoning_survey.pdf', { type: 'application/pdf' });
      if (token === request.current) accept([file], true);
    } catch {
      if (token === request.current) setError(t('示例加载失败，请重试。', 'Could not load sample. Try again.'));
    }
  }
  useEffect(() => {
    if (readerSource && !location.hash) {
      const token = ++request.current;
      // The parent updates the route after mounting the child.
      queueMicrotask(() => {
        if (token === request.current)
          state.begin({ ...readerSource, id: 'figure-' + crypto.randomUUID(), status: 'draft', updatedAt: Date.now() });
      });
    }
    return () => {
      request.current++;
    };
  }, []);
  const step = !task || task.result ? 0 : task.status === 'working' ? 2 : 1;
  function close() {
    setError('');
    state.close();
  }
  const message =
    error ||
    (state.error &&
      {
        storage: t('无法保存任务，请检查浏览器存储空间。', 'Unable to save task. Check browser storage.'),
        restore: t('找不到任务，请重新上传。', 'Task not found. Upload the PDF again.'),
        remove: t('无法删除任务，请重试。', 'Could not delete task. Try again.'),
      }[state.error]);
  return (
    <ToolFrame
      {...tool}
      step={step}
      onBack={onBackToReader ?? (step ? close : onBackToTools)}
      backLabel={onBackToReader && !step ? t('返回阅读器', 'Back to reader') : undefined}
    >
      <input
        type="file"
        hidden
        ref={input}
        accept=".pdf,application/pdf"
        aria-label={t('选择 PDF', 'Choose PDF')}
        onChange={(e) => {
          if (e.currentTarget.files) accept(e.currentTarget.files);
          e.currentTarget.value = '';
        }}
      />
      {message && (
        <p role="alert" className="ct-alert">
          {message}
        </p>
      )}
      {state.opening ? (
        <p role="status" className="ct-hint">
          {t('正在打开…', 'Opening…')}
        </p>
      ) : step === 2 && task ? (
        <Progress {...tool} name={outputName(task.file)} onBack={close} />
      ) : step === 1 && task ? (
        <Selection key={task.id} locale={locale} task={task} state={state} pick={pick} accept={accept} />
      ) : (
        <>
          <Launcher
            {...tool}
            rows={state.rows}
            open={(id) => {
              setError('');
              void state.open(id);
            }}
            remove={state.remove}
            pick={pick}
            accept={accept}
            sample={sample}
            footer={
              <div className="ct-cost">
                <span>{price(locale)}</span>
                <button className="ct-textlink" onClick={() => setCompare(true)}>
                  {t('输入与输出示例', 'Input & output')}
                  <ChevronRight size={15} />
                </button>
              </div>
            }
          />
          {compare && <Compare locale={locale} close={() => setCompare(false)} sample={sample} />}
          {task?.result && <ResultDialog key={task.id} task={task} locale={locale} state={state} />}
        </>
      )}
    </ToolFrame>
  );
}
