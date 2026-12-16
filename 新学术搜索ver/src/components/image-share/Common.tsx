import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Maximize2, RefreshCw, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { renderPreview } from './preview';
import { readHomeSession, HOME_SESSION_KEY } from '../home-task-config';
import { api, defaultTitle, strings, toUrl } from './api';
import type { Locale, Managed, Preview } from './types';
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
          '登录后可以更新或撤回分享。演示账号仅在本机当前浏览器中使用。',
          'Sign in to update or withdraw your shares. This demo account is local to this browser.'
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

export function Inspect({ preview, locale }: { preview: Preview; locale: Locale }) {
  const t = strings(locale);
  const [large, setLarge] = useState(false);
  const title = t('放大检查', 'Inspect preview');
  const [fullResult, setFullResult] = useState('');
  useEffect(() => {
    if (!large) return;
    let active = true;
    renderPreview(preview).then((src) => {
      if (active) setFullResult(src);
    });
    return () => {
      active = false;
    };
  }, [large, preview]);
  const alt = t('成品预览', 'Result preview');
  return (
    <>
      <button type="button" aria-label={title} onClick={() => setLarge(true)} className="is-inspect">
        <img className="is-preview-image" src={preview.poster} alt={alt} />
        <Maximize2 size={17} />
      </button>
      {large && (
        <Dialog wide title={title} close={() => setLarge(false)}>
          <img className="is-preview-image" src={fullResult || preview.poster} alt={alt} />
        </Dialog>
      )}
    </>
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
  onSubmit,
  disabled = false,
  onUpdate,
}: {
  item: Managed;
  locale: Locale;
  onSubmit?: () => Promise<void>;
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
          const copying = copyUrl(url);
          await onSubmit?.();
          setFeedback(await copying);
        }}
      >
        {copied && !onSubmit ? <Check size={15} /> : <Copy size={15} />}
        {onSubmit ? t('复制并投稿', 'Copy & submit') : copied ? t('已复制', 'Copied') : t('复制链接', 'Copy link')}
      </button>
      {manual && (
        <p role="status">{t('未能自动复制，请选中上方链接手动复制。', 'Select the URL above and copy it manually.')}</p>
      )}
    </div>
  );
}

export function statusLabel(item: Pick<Managed, 'status'>, locale: Locale) {
  const t = strings(locale);
  return {
    link: t('链接分享', 'Shared by link'),
    pending: t('审核中', 'In review'),
    published: t('已发布', 'Published'),
    returned: t('需修改', 'Changes requested'),
  }[item.status];
}

export function Withdraw({
  item,
  hasLink,
  locale,
  done,
}: {
  item: Managed;
  hasLink: boolean;
  locale: Locale;
  done: (all: boolean) => void;
}) {
  const t = strings(locale);
  const [show, setShow] = useState(false);
  const [failed, setFailed] = useState(false);
  const label =
    item.status === 'published'
      ? t('撤下作品', 'Unpublish')
      : item.status === 'pending'
        ? t('取消投稿', 'Cancel submission')
        : t('撤回投稿', 'Withdraw');
  async function remove(all: boolean) {
    try {
      if (all) await api('remove-work', { work: item.work });
      else await api('remove', { id: item.id });
      setShow(false);
      if (item.status === 'published') {
        window.dispatchEvent(new Event('image-share-removed'));
      }
      done(all);
    } catch {
      setFailed(true);
    }
  }
  return (
    <>
      <button className="is-danger" onClick={() => setShow(true)}>
        {label}
      </button>
      {show && (
        <Dialog title={label} close={() => setShow(false)}>
          <p>{item.title || defaultTitle(item.format, locale)}</p>
          <p>
            {item.status === 'pending' || item.status === 'returned'
              ? t('撤回后需重新投稿。', 'You will need to submit again.')
              : t(
                  '该地址将失效，已保存的截图或分享图无法收回。',
                  'This address will stop working. Saved screenshots and posters cannot be recalled.'
                )}
          </p>
          {hasLink && <p>{t('原分享链接仍可访问。', 'The private link will still work.')}</p>}
          {failed && <p role="alert">{t('操作失败，请重试。', 'Action failed. Please retry.')}</p>}
          <div className="is-foot">
            <button className="is-action" onClick={() => setShow(false)}>
              {t('取消', 'Cancel')}
            </button>
            {hasLink && (
              <button className="is-danger" onClick={() => remove(true)}>
                {t('全部撤回', 'Withdraw all')}
              </button>
            )}
            <button className="is-primary" onClick={() => remove(false)}>
              {label}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

export function RemovalNotice({ locale }: { locale: Locale }) {
  const t = strings(locale);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const show = () => setShown(true);
    window.addEventListener('image-share-removed', show);
    return () => window.removeEventListener('image-share-removed', show);
  }, []);
  if (!shown) return null;
  return (
    <Dialog title={t('已撤下', 'Unpublished')} close={() => setShown(false)}>
      <p role="status">
        {t(
          '站内已撤下，搜索结果可能需要一段时间才会更新',
          'Removed from WisPaper. Search results may take some time to update.'
        )}
      </p>
      <div className="is-foot">
        <button className="is-primary" onClick={() => setShown(false)}>
          {t('知道了', 'Done')}
        </button>
      </div>
    </Dialog>
  );
}
