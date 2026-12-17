import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, RefreshCw, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { readHomeSession, HOME_SESSION_KEY } from '../home-task-config';
import { strings, toUrl } from './api';
import type { Locale, ShareLink } from './types';
import './shares.css';

export function Dialog({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      className={'is-dialog is-ui' + (wide ? ' is-wide' : '')}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="is-head">
        <h2>{title}</h2>
        <button className="is-icon" aria-label={/[\u4e00-\u9fff]/.test(title) ? '关闭' : 'Close'} onClick={close}>
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>,
    document.body
  );
}

export function Login({ locale, done, close }: { locale: Locale; done: () => void; close: () => void }) {
  const t = strings(locale);
  const [error, setError] = useState(false);
  function login() {
    try {
      sessionStorage.setItem(HOME_SESSION_KEY, JSON.stringify({ ...readHomeSession(), signedIn: true }));
      done();
    } catch {
      setError(true);
    }
  }
  return (
    <Dialog title={t('登录 WisPaper', 'Sign in to WisPaper')} close={close}>
      <p>
        {t(
          '登录后即可分享。演示账号仅在当前浏览器中使用。',
          'Sign in to share. This demo account is local to this browser.'
        )}
      </p>
      {error && <p role="alert">{t('请允许浏览器存储后重试。', 'Enable browser storage and try again.')}</p>}
      <div className="is-foot">
        <button className="is-primary" onClick={login}>
          {t('使用演示账号登录', 'Sign in with demo account')}
        </button>
      </div>
    </Dialog>
  );
}

async function copyUrl(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    return 'copied' as const;
  } catch {
    return 'manual' as const;
  }
}
export function CopyLink({
  item,
  locale,
  disabled = false,
  onUpdate,
}: {
  item: ShareLink;
  locale: Locale;
  disabled?: boolean;
  onUpdate?: () => void;
}) {
  const t = strings(locale);
  const url = toUrl(item, locale);
  const [feedback, setFeedback] = useState<'manual' | 'copied'>();
  const manual = feedback === 'manual';
  const copied = feedback === 'copied';
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setFeedback(undefined), 2200);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <div className="is-copy">
      <div className="is-link-field">
        <input
          aria-label={t('分享链接', 'Share URL')}
          readOnly
          onFocus={(e) => e.target.select()}
          onClick={(e) => e.currentTarget.select()}
          value={url}
        />
        {onUpdate && (
          <button
            type="button"
            className="is-renew"
            disabled={disabled}
            aria-label={t('用当前版本更新', 'Update to current version')}
            title={t('用当前版本更新', 'Update to current version')}
            onClick={onUpdate}
          >
            <RefreshCw size={14} />
          </button>
        )}
      </div>
      <button
        className="is-action"
        type="button"
        disabled={disabled}
        aria-live="polite"
        onClick={async () => {
          setFeedback(await copyUrl(url));
        }}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        {copied ? t('已复制', 'Copied') : t('复制链接', 'Copy link')}
      </button>
      {manual && (
        <p role="status">{t('未能自动复制，请选中上方链接手动复制。', 'Select the URL above and copy it manually.')}</p>
      )}
    </div>
  );
}
