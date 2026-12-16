import React, { useEffect, useId, useRef, useState } from 'react';
import { Modal } from './Modal';
import { ArrowLeft, Check, ChevronRight, LoaderCircle, Trash2, Upload } from 'lucide-react';
import { strings } from '../image-share/api';
import type { Format, Locale } from '../image-share/types';
import { useMockCredits } from '../../utils/mockCredits';
import type { TaskRow } from './localTasks';
import { CaseGallery } from './CaseGallery';
import './conversion.css';

type Tool = { locale: Locale; format: Format };

export function suggestion({ format, locale }: Tool) {
  const t = strings(locale);
  return format === 'pptx'
    ? t('保留原图布局，标题和各节点文字分别可编辑', 'Keep the layout. Make the title and each node label editable.')
    : t('保留公式、标注和箭头方向', 'Keep the formulas, labels and arrow directions.');
}

export function ToolFrame({
  locale,
  format,
  step,
  onBack,
  backLabel,
  children,
}: Tool & {
  step: number;
  onBack: () => void;
  backLabel?: string;
  children: React.ReactNode;
}) {
  const ppt = format === 'pptx';
  const t = strings(locale);
  const steps = [t('选择 PDF', 'Choose PDF'), t('框选插图', 'Select figure'), t('生成 PPTX', 'Create PPTX')];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);
  return (
    <main className="ct-design" lang={locale}>
      <header>
        <button className="ct-navlink" onClick={onBack}>
          <ArrowLeft size={17} />
          {backLabel ?? (step ? t('返回', 'Back') : t('科研工具', 'Research tools'))}
        </button>
      </header>
      <div className="ct-wrap">
        <div className="ct-hero">
          <h1>{ppt ? t('论文插图转 PPT', 'Paper figure to PPT') : t('图片转 SVG', 'Image to SVG')}</h1>
          {ppt ? (
            <div className="ct-steps">
              {steps.map((label, i) => (
                <React.Fragment key={label}>
                  {!!i && <i />}
                  <span
                    className={i < step ? 'ct-past' : i === step ? 'ct-on' : ''}
                    aria-current={i === step ? 'step' : undefined}
                  >
                    <b>{i < step ? <Check size={13} /> : i + 1}</b>
                    {label}
                  </span>
                </React.Fragment>
              ))}
            </div>
          ) : (
            !step && (
              <p className="ct-summary">
                {t('将 JPG、PNG 转为可编辑的 SVG', 'Turn JPG and PNG images into editable SVGs')}
              </p>
            )
          )}
        </div>
        {children}
      </div>
    </main>
  );
}

export function Prompt({
  format,
  locale,
  value,
  onChange,
}: Tool & { value: string; onChange: (value: string) => void }) {
  const t = strings(locale);
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const example = suggestion({ format, locale });
  return (
    <div className="ct-prompt">
      <div className="ct-bar">
        <label htmlFor={id}>
          {t('自定义提示词', 'Custom prompt')}
          <span>{t('（选填）', ' (optional)')}</span>
        </label>
        <button
          type="button"
          className="ct-textlink"
          onClick={() => {
            onChange(value ? '' : example);
            ref.current?.focus();
          }}
        >
          {value ? t('清空', 'Clear') : t('填入示例', 'Use example')}
        </button>
      </div>
      <textarea
        id={id}
        ref={ref}
        value={value}
        rows={4}
        placeholder={example}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function Receipt({ locale, prompt }: { locale: Locale; prompt?: string }) {
  const t = strings(locale);
  return (
    <div className="ct-receipt">
      <strong>{t('本次提示词', 'Prompt')}</strong>
      <p>{prompt || t('未填写，使用默认设置', 'No prompt. Default settings used.')}</p>
    </div>
  );
}

export function Progress({ locale, format, name, onBack }: Tool & { name: string; onBack: () => void }) {
  const t = strings(locale);
  return (
    <section role="status" className="ct-edit ct-progress">
      <LoaderCircle size={34} className="ct-spin" />
      <h2>{format === 'pptx' ? t('生成中…', 'Creating PPTX…') : t('转换中…', 'Converting…')}</h2>
      <p className="ct-sub">{name}</p>
      <button className="ct-muted" onClick={onBack}>
        {t('返回启动页', 'Back to start')}
      </button>
    </section>
  );
}

function timestamp(time: number | undefined, locale: Locale) {
  const t = strings(locale);
  if (!time) return t('早期任务', 'Earlier task');
  const date = new Date(time);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const day =
    date.toDateString() === today.toDateString()
      ? t('今天', 'Today')
      : date.toDateString() === yesterday.toDateString()
        ? t('昨天', 'Yesterday')
        : date.toLocaleDateString(locale, {
            year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
            month: 'short',
            day: 'numeric',
          });
  return day + ' ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

type HistoryProps = Tool & { rows: TaskRow[]; open: (id: string) => void; remove: (id: string) => void };

export function Recent({ locale, format, rows, open, remove }: HistoryProps) {
  const t = strings(locale);
  const ppt = format === 'pptx';
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<TaskRow>();
  const wallet = useMockCredits();
  const matching = rows.filter((r) => (r.name + ' ' + output(r)).toLowerCase().includes(query.trim().toLowerCase()));
  function output(row: TaskRow) {
    return ppt && row.status !== 'draft' ? row.name.replace(/\.(pdf|png|jpe?g)$/i, '.pptx') : row.name;
  }
  function record(row: TaskRow, full = false) {
    const failed = row.status === 'failed';
    const paid = !ppt && wallet.isDownloadPaid(row.id);
    const label = {
      ready: ppt ? t('已完成', 'Completed') : paid ? t('已下载', 'Downloaded') : t('可预览', 'Preview'),
      draft: t('待继续', 'Draft'),
      failed: ppt ? t('生成失败', 'Failed') : t('转换失败', 'Failed'),
      working: ppt ? t('生成中', 'Generating') : t('转换中', 'Converting'),
    }[row.status];
    const name = output(row);
    return (
      <div key={row.id} className="ct-line">
        <button
          className="ct-entry"
          onClick={() => {
            setAll(false);
            open(row.id);
          }}
        >
          <img alt="" className="ct-file" src={'/tool-figures/file-' + format + '.svg'} />
          <span className="ct-meta">
            <strong title={name}>{name}</strong>
            <small>
              {row.page && t('第 ' + row.page + ' 页 · ', 'Page ' + row.page + ' · ')}
              {timestamp(row.time, locale)}
            </small>
          </span>
          <span
            className={
              'ct-status ' + (failed ? 'ct-problem' : row.status !== 'ready' || (!ppt && !paid) ? 'ct-pending' : '')
            }
          >
            {label}
          </span>
          {failed ? (
            <span className="ct-retry">{t('重试', 'Retry')}</span>
          ) : (
            <span className="ct-trailing">
              <ChevronRight size={16} />
            </span>
          )}
        </button>
        {full && (
          <button
            className="ct-ghost"
            disabled={row.status === 'working'}
            aria-label={t('删除 ', 'Delete ') + name}
            onClick={() => setDeleting(row)}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    );
  }
  return (
    <section className="ct-recent">
      <div className="ct-bar">
        <h2>{t('最近任务', 'Recent tasks')}</h2>
        <button
          className="ct-more"
          onClick={() => {
            setQuery('');
            setAll(true);
          }}
        >
          {t('全部历史', 'All history')}
          <ChevronRight size={15} />
        </button>
      </div>
      <div className="ct-rows">{rows.slice(0, 3).map((r) => record(r))}</div>
      {all && (
        <Modal title={t('全部历史', 'All history')} locale={locale} close={() => setAll(false)}>
          <input
            className="ct-query"
            type="search"
            placeholder={t('搜索文件名', 'Search by filename')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {matching.map((r) => record(r, true))}
          {!matching.length && <p className="ct-message">{t('没有匹配的任务', 'No matching tasks')}</p>}
          {deleting && (
            <Modal title={t('删除任务？', 'Delete task?')} locale={locale} slim close={() => setDeleting(undefined)}>
              <p className="ct-message">
                {output(deleting)}
                <br />
                {t('关联的分享链接和投稿也将撤回。', 'Associated links and submissions will also be withdrawn.')}
              </p>
              <div className="ct-footer">
                <button className="ct-muted" onClick={() => setDeleting(undefined)}>
                  {t('取消', 'Cancel')}
                </button>
                <button
                  className="ct-danger ct-primary"
                  onClick={() => {
                    remove(deleting.id);
                    setDeleting(undefined);
                  }}
                >
                  {t('删除', 'Delete')}
                </button>
              </div>
            </Modal>
          )}
        </Modal>
      )}
    </section>
  );
}

export function Launcher({
  locale,
  format,
  rows,
  open,
  remove,
  pick,
  accept,
  sample,
  footer,
}: HistoryProps & {
  pick: () => void;
  accept: (files: FileList) => void;
  sample: () => void;
  footer?: React.ReactNode;
}) {
  const t = strings(locale);
  const ppt = format === 'pptx';
  const [drag, setDrag] = useState(false);
  return (
    <>
      <div className={'ct-start' + (rows.length ? '' : ' ct-empty')}>
        <div className="ct-create">
          <div
            className={'ct-drop' + (drag ? ' ct-active' : '')}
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
              accept(e.dataTransfer.files);
            }}
          >
            <img alt="" className="ct-emblem" src={'/tool-figures/upload-' + format + '.svg'} />
            <button className="ct-primary" onClick={pick}>
              <Upload size={18} />
              {ppt ? t('上传 PDF', 'Upload PDF') : t('上传图片', 'Upload image')}
            </button>
            <p className="ct-sub">
              {ppt
                ? t('或将 PDF 拖到这里', 'or drop a PDF here')
                : t('拖入 JPG、PNG · 最大 16 MB、1,200 万像素', 'Drop a JPG or PNG · up to 16 MB, 12 MP')}
              <span className="ct-try">
                <button className="ct-textlink" onClick={sample}>
                  {t('体验示例', 'Try sample')}
                </button>
              </span>
            </p>
          </div>
          {footer}
        </div>
        {rows.length > 0 && <Recent {...{ locale, format, rows, open, remove }} />}
      </div>
      <CaseGallery locale={locale} format={format} />
    </>
  );
}
