import React from 'react';
import { ArrowDownToLine, ChevronRight } from 'lucide-react';
import type { Locale } from './content';

export function FileMark({ name }: { name: string }) {
  const ext = name.split('.').at(-1)!.toUpperCase();
  return <svg className="lh-file-mark" data-format={ext} width="23" height="28" viewBox="0 0 23 28" aria-hidden="true">
    <path fill="currentColor" d="M3.5 1h10.8L21 7.7V25a2 2 0 0 1-2 2H3.5a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Z"/>
    <path d="M14 1v5.1a2 2 0 0 0 2 2h5" fill="white" opacity=".4"/>
    <text x="11.3" y="21.3" textAnchor="middle" fill="white" fontFamily="Arial,sans-serif" fontSize={ext.length > 2 ? '7.2' : '8.2'} fontWeight="700">{ext}</text>
  </svg>;
}

export function TaskFileRow({ name, bytes, locale, onOpen, current, compact = false }: {
  name: string; bytes: number; locale: Locale; onOpen: () => void; current: boolean; compact?: boolean;
}) {
  const preview = locale === 'zh' ? '预览' : 'Preview';
  const size = (bytes / 1024).toFixed(1) + ' KB';
  return <button className={'lh-file-row' + (compact ? ' lh-file-row-compact' : '')} type="button" onClick={onOpen}
    aria-current={current || undefined} aria-label={preview + ' ' + name}>
    <FileMark name={name}/><span className="lh-file-name"><b><WrapFilename name={name}/></b>
      {!compact && <small>{name.split('.').at(-1)?.toUpperCase()} · {size}</small>}
    </span>{compact ? <><small>{size}</small><ChevronRight size={15} aria-hidden="true"/></> : <span className="lh-preview-action">{preview}</span>}
  </button>;
}

function WrapFilename({ name }: { name: string }) {
  return <>{name.split(/(?<=_)/).map((part, i) => <React.Fragment key={i}>{i > 0 && <wbr/>}{part}</React.Fragment>)}</>;
}

export function TaskFileHeader({ name, url, locale }: {
  name: string; url: string; locale: Locale;
}) {
  return <div className="lh-file-line">
    <FileMark name={name}/><span><WrapFilename name={name}/></span>
    <a href={url} download={name}><ArrowDownToLine size={15} aria-hidden="true"/>{locale === 'zh' ? '下载原件' : 'Download'}</a>
  </div>;
}
