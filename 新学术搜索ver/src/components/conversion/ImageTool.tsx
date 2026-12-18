import React, { useRef, useState } from 'react';
import { ArrowLeft, Check, CloudUpload, FileImage, LoaderCircle, Trash2 } from 'lucide-react';
import { strings, nameOf } from '../image-share/api';
import { ImageDemo } from '../ImageToPPTX';
import { useImageUrl } from '../image-to-svg/SvgWorkspace';
import { Prompt, Recent } from './Conversion';
import { Gallery } from '../image-share/Gallery';
import { ImageResult } from './ImageResult';
import {
  canDelete,
  jobName,
  percent,
  phaseOf,
  useImageJobs,
  type ImageProps,
  type ImageState,
  type Job,
} from './useImageJobs';
import './image-tool.css';

type PanelProps = ImageProps & { state: ImageState };
function Intake({ format, locale, pre, state, pick, brand }: PanelProps & { pick: () => void }) {
  const t = strings(locale);
  const [drag, setDrag] = useState(false);
  const recent = !pre && !!state.rows.length;
  return (
    <section className="im-panel im-intake">
      <div
        className="im-drop"
        data-drag={drag}
        onClick={(e) => {
          if (!(e.target as Element).closest('button')) pick();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void state.accept(e.dataTransfer.files);
        }}
      >
        <span className="im-cloud">
          <CloudUpload size={24} strokeWidth={1.6} />
        </span>
        <h2>{t('拖拽图片到此处', 'Drop an image here')}</h2>
        <p>{t('PNG 或 JPEG · 最大 16 MB、1,200 万像素', 'PNG or JPEG · Up to 16 MB and 12 megapixels')}</p>
        <button className="im-button im-dark" onClick={pick} disabled={state.reading}>
          {state.reading ? t('正在上传图片', 'Uploading image') : t('上传图片', 'Upload image')}
        </button>
        {!pre && (
          <button className="im-link im-sample" disabled={state.reading} onClick={state.trySample}>
            {t('体验示例', 'Try sample')}
          </button>
        )}
      </div>
      {recent ? (
        <Recent
          locale={locale}
          format={format}
          open={state.open}
          remove={state.remove}
          rows={state.rows.map((row) => (canDelete(row, state.now) ? row : { ...row, status: 'working' }))}
        />
      ) : brand === 'qiewen' ? null : (
        <ImageDemo format={format} locale={locale} />
      )}
    </section>
  );
}

function Confirm({ format, locale, state, job, url, pick }: PanelProps & { job: Job; url: string; pick: () => void }) {
  const t = strings(locale);
  const failed = state.phase === 'failed';
  return (
    <section className="im-panel im-confirm">
      <div
        className="im-input"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void state.accept(e.dataTransfer.files);
        }}
      >
        <div className="im-toolbar">
          <span title={job.file.name}>{job.file.name}</span>
          <button className="im-link" disabled={state.reading} onClick={pick}>
            {t('换图', 'Change image')}
          </button>
        </div>
        <div>{url && <img src={url} alt={job.file.name} />}</div>
      </div>
      <div className="ct-form">
        {failed && (
          <div className="im-failure" role="alert">
            <h2>{t('转换失败', 'Conversion failed')}</h2>
            <p>
              {t(
                '无法生成预览，请重试或换一张清晰可见的图片。',
                'Could not generate a preview. Retry or choose a clearer image.'
              )}
            </p>
          </div>
        )}
        <Prompt
          format={format}
          locale={locale}
          value={job.prompt ?? ''}
          onChange={(prompt) => void state.save({ ...job, prompt })}
        />
        <button className="im-button im-dark im-submit" disabled={state.reading} onClick={() => state.submit(job)}>
          {failed ? t('重试', 'Retry') : t('开始转换', 'Start conversion')}
        </button>
        {failed && (
          <button className="im-button im-another" onClick={() => state.open()}>
            {t('转换另一张图片', 'Convert another image')}
          </button>
        )}
      </div>
    </section>
  );
}

function History({ format, locale, pre, state }: PanelProps) {
  const t = strings(locale);
  const ppt = format === 'pptx';
  const rows = state.rows.filter((r) => r.status !== 'draft');
  if (!pre && !rows.length) return null;
  const deletable = ppt || !pre;
  const remove = (id: string) => {
    if (confirm(t('删除任务并停用分享链接？', 'Delete this task and disable its share link?')))
      void state.remove(id);
  };
  return (
    <section className="im-history">
      <h2>{t('任务历史', 'Task history')}</h2>
      <table>
        <thead>
          <tr>
            <th>{t('文件名', 'File name')}</th>
            <th>{t('状态', 'Status')}</th>
            <th>{t('创建时间', 'Created at')}</th>
            <th>{t('操作', 'Actions')}</th>
            {deletable && <th aria-label={t('删除', 'Delete')} />}
          </tr>
        </thead>
        <tbody>
          {!rows.length && (
            <tr>
              <td colSpan={deletable ? 5 : 4} className="im-empty">
                {t('暂无转换记录', 'No conversions yet')}
              </td>
            </tr>
          )}
          {rows.map((r) => {
            const name = jobName(format, r.name);
            const phase = phaseOf(r, state.now);
            const ready = phase === 'ready',
              failed = phase === 'failed';
            const label = ready
              ? t('已完成', 'Completed')
              : failed
                ? t('转换失败', 'Failed')
                : !ppt && ['uploading', 'queued'].includes(phase)
                  ? t('排队中', 'Queued')
                  : t('转换中', 'Converting');
            const action = ready
              ? t('预览', 'Preview')
              : failed
                ? t('查看详情', 'View details')
                : t('查看进度', 'View progress');
            const show = () => state.open(r.id);
            return (
              <tr
                key={r.id}
                data-phase={phase}
                onClick={(event) => {
                  if (!pre && !(event.target as Element).closest('button')) show();
                }}
              >
                <td>
                  <button className="im-name" title={name} onClick={show}>
                    <FileImage size={16} />
                    <span>{name}</span>
                  </button>
                </td>
                <td>
                  <span className="im-status">{label}</span>
                </td>
                <td>
                  {r.time
                    ? new Date(r.time).toLocaleString(locale, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '—'}
                </td>
                <td>
                  <button className="im-link" onClick={show}>
                    {action}
                  </button>
                </td>
                {deletable && (
                  <td>
                    <button
                      className="im-remove"
                      disabled={!canDelete(r, state.now)}
                      aria-label={t('删除 ', 'Delete ') + name}
                      onClick={() => remove(r.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function Progress({ format, locale, state, job, url }: PanelProps & { job: Job; url: string }) {
  const t = strings(locale),
    ppt = format === 'pptx';
  const fail = state.phase === 'failed';
  const uploading = state.phase === 'uploading';
  const queued = state.phase === 'queued';
  const value = percent(job, state.now);
  const stages = [
    [t('准备图片', 'Prepare image'), t('检查图片的尺寸和清晰度。', 'Check the image size and resolution.')],
    [
      t('识别文字和形状', 'Recognize text and shapes'),
      t('定位图中的标签、形状和连线。', 'Locate labels, shapes and connectors.'),
    ],
    [
      t('重建幻灯片布局', 'Rebuild slide layout'),
      t('按原图位置排列幻灯片元素。', 'Arrange elements in their original positions.'),
    ],
    [t('导出 PPTX', 'Export PPTX'), t('将幻灯片保存为 PowerPoint 文件。', 'Save the slide as a PowerPoint file.')],
    [t('创建预览', 'Create preview'), t('准备可供检查的幻灯片。', 'Prepare the slide for review.')],
  ];
  const index = queued ? -1 : Math.min(4, Math.floor(value / 20));
  return (
    <section className="im-panel im-progress">
      <div className="im-input">
        <div className="im-toolbar" title={job.file.name}>
          {job.file.name}
        </div>
        <div>{url && <img src={url} alt={job.file.name} />}</div>
      </div>
      <div className="im-process" role="status">
        {fail ? (
          <div className="im-failure">
            <h2>{t('转换失败', 'Conversion failed')}</h2>
            <p>
              {t(
                '无法从图片中提取可见内容。请检查图片后重试，或更换图片。',
                'Could not read the image content. Check the image and retry, or choose another image.'
              )}
            </p>
            <button className="im-button im-dark" onClick={() => state.submit(job)}>
              {t('重试', 'Retry')}
            </button>
            <button className="im-button" onClick={() => state.open()}>
              {t('转换另一张图片', 'Convert another image')}
            </button>
          </div>
        ) : uploading ? (
          <div className="im-busy">
            <LoaderCircle className="im-spin" />
            {t('正在上传图片', 'Uploading image')}
          </div>
        ) : ppt ? (
          <div className="im-stages">
            <div>
              <h2>{t('正在生成 PPTX', 'Generating PPTX')}</h2>
              <strong>{queued ? t('排队中', 'Queued') : value + '%'}</strong>
            </div>
            <progress value={queued ? 0 : value} max="100" />
            <ol>
              {stages.map(([title, note], i) => (
                <li key={title} data-state={i < index ? 'done' : i === index ? 'active' : 'next'}>
                  <b>{i < index ? <Check size={14} /> : i === index ? '…' : i + 1}</b>
                  <div>
                    <strong>{title}</strong>
                    <p>{note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="im-busy">
            <LoaderCircle className="im-spin" />
            {queued ? t('排队中', 'Queued') : t('转换中', 'Converting')}
          </div>
        )}
      </div>
    </section>
  );
}

export function ImageTool({ locale, format, pre, brand, onBack }: ImageProps & { onBack: () => void }) {
  const t = strings(locale);
  const state = useImageJobs({ locale, format, pre, brand });
  const qiewen = brand === 'qiewen';
  const { phase } = state;
  const task = pre && phase === 'draft' ? undefined : state.task;
  const [header, setHeader] = useState<HTMLElement | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const pick = () => ref.current?.click();
  const url = useImageUrl(!qiewen && format === 'svg' && phase === 'ready' ? undefined : task?.file);
  const confirming = phase === 'draft' || (!pre && phase === 'failed');
  const step = !task || confirming || phase === 'uploading' ? 0 : phase === 'ready' ? 2 : 1;
  const steps = [
    t('上传图片', 'Upload image'),
    format === 'pptx' ? t('生成 PPTX', 'Generate PPTX') : t('转换进度', 'Conversion progress'),
    t('结果预览', 'Preview result'),
  ];
  const props = { format, locale, state, pre, brand };
  return (
    <main className="im-tool" lang={locale} data-brand={brand} data-kind={format} data-optimized={!pre}>
      <header ref={setHeader}>
        <button className="im-back" aria-label={qiewen ? '返回图片转 SVG 首页' : t('返回工具列表', 'Back to tools')} onClick={onBack}>
          <ArrowLeft size={19} />
        </button>
        {qiewen && <><img src="/feature-seo/qiewen.webp" alt="" width="24" height="24"/><strong>切问学术</strong></>}
        <h1>{nameOf(format, locale)}</h1>
      </header>
      <div className="im-layout">
        <ol className="im-steps" aria-label={t('转换步骤', 'Conversion steps')}>
          {steps.map((label, i) => (
            <li key={label} aria-current={step === i ? 'step' : undefined} className={i < step ? 'im-complete' : ''}>
              {i === 0 && task ? (
                <button onClick={() => state.open()}>
                  <b>{step > 0 ? <Check size={14} /> : 1}</b>
                  {label}
                </button>
              ) : (
                <>
                  <b>{i < step ? <Check size={14} /> : i + 1}</b>
                  {label}
                </>
              )}
            </li>
          ))}
        </ol>
        <input
          hidden
          ref={ref}
          type="file"
          accept=".png,.jpg,.jpeg,image/png,image/jpeg"
          onChange={(e) => {
            if (e.currentTarget.files) void state.accept(e.currentTarget.files);
            e.currentTarget.value = '';
          }}
        />
        {state.error && (
          <p role="alert" className="im-error">
            {state.error}
          </p>
        )}
        {state.opening ? (
          <div className="im-panel im-loading">
            <LoaderCircle className="im-spin" />
          </div>
        ) : !task ? (
          <Intake {...props} pick={pick} />
        ) : confirming ? (
          <Confirm {...props} job={task} url={url} pick={pick} />
        ) : phase === 'ready' ? (
          <ImageResult key={task.id} {...props} job={task} url={url} header={header} />
        ) : (
          <Progress {...props} job={task} url={url} />
        )}
        {(pre || task) && <History {...props} />}
        {!pre && (!task || confirming) && <Gallery format={format} locale={locale} external />}
      </div>
    </main>
  );
}
