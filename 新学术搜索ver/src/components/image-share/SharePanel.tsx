import React, { useEffect, useRef, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { Check } from 'lucide-react';
import { readHomeSession } from '../home-task-config';
import type { Format, Locale, ShareLink, ShareStatus } from './types';
import { api, isLocal, strings, useRefresh } from './api';
import { makePreview, type Work } from './preview';
import { CopyLink, Login } from './Common';

export function DownloadStarted({ locale }: { locale: Locale }) {
  return (
    <div role="status" className="is-success">
      <Check size={15} />
      {strings(locale)('已开始下载', 'Download started')}
    </div>
  );
}

type ShareProps = { locale: Locale; work: Work };

export function ShareAction(props: ShareProps) {
  return <TaskShare key={props.work.id} {...props} />;
}

function TaskShare({ locale, work }: ShareProps) {
  const t = strings(locale);
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<ShareStatus>();
  const available = isLocal();
  // Reading a history item only checks its status; snapshots stay behind the share action.
  useRefresh(() => {
    api<ShareStatus>('share-status', { work: work.id })
      .then(setStatus)
      .catch(() => setStatus(undefined));
  }, available && !open);
  const shared = !!status?.link;
  const label = t('分享', 'Share');
  const description = !status ? label : shared ? t('已分享', 'Shared') : t('未分享', 'Not shared');
  return (
    <>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          if (next && available && !readHomeSession().signedIn) setLogin(true);
          else setOpen(next);
        }}
      >
        <Popover.Trigger asChild>
          <button
            type="button"
            ref={trigger}
            className="is-share"
            aria-label={label}
            aria-pressed={shared}
            data-shared={shared}
            title={description}
            aria-description={description}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={shared ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth={shared ? 0 : 1.8}
              aria-hidden="true"
            >
              <path d="M13.3 3.6a.85.85 0 0 1 1.44-.6l7.25 7.05a.8.8 0 0 1 0 1.16l-7.25 7.04a.85.85 0 0 1-1.44-.6v-3.83C8.7 14 5.5 15.56 2.7 19.3c-.42.58-1.35.2-1.2-.52C2.9 11.32 7.13 7.5 13.3 7V3.6Z" />
            </svg>
          </button>
        </Popover.Trigger>
        <Popover.Portal container={trigger.current?.closest('dialog') ?? undefined}>
          <Popover.Content
            ref={content}
            className="is-ui is-share-popover"
            lang={locale}
            side="bottom"
            align="end"
            sideOffset={4}
            collisionPadding={10}
            aria-label={label}
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              content.current?.focus({ preventScroll: true });
            }}
            onInteractOutside={(e) => {
              if (e.target instanceof Element && e.target.closest('.is-dialog')) e.preventDefault();
            }}
          >
            {available ? (
              <SharePanel locale={locale} work={work} onStatus={setStatus} close={() => setOpen(false)} />
            ) : (
              <span role="status">{t('仅本地原型支持分享。', 'Sharing is available in the local prototype only.')}</span>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {login && (
        <Login
          locale={locale}
          close={() => setLogin(false)}
          done={() => {
            setLogin(false);
            setOpen(true);
          }}
        />
      )}
    </>
  );
}

type PanelProps = ShareProps & { close: () => void; onStatus: (status: ShareStatus) => void };

function SharePanel({ locale, work, onStatus, close }: PanelProps) {
  const t = strings(locale);
  const format: Format = 'drawing' in work ? 'svg' : 'pptx';
  const workId = work.id;
  const [status, setStatus] = useState<ShareStatus>();
  const firstOpen = useRef(true);
  const [confirm, setConfirm] = useState<'remove' | 'update'>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const link = status?.link ? status.item : undefined;
  const failed = t('分享失败，请重试。', 'Could not share. Try again.');

  function reload() {
    api<ShareStatus>('share-status', { work: workId })
      .then(setStatus)
      .catch(() => setError(failed));
  }
  useRefresh(reload);

  // Only opening the popover can create a link. Refreshes must not revive a revoked one.
  useEffect(() => {
    if (!status) return;
    onStatus(status);
    if (!firstOpen.current) return;
    firstOpen.current = false;
    if (!status.link) void saveLink();
  }, [status, onStatus]);

  async function saveLink() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const saved = await api<ShareLink>('create', {
        format,
        work: workId,
        preview: await makePreview(work),
        id: link?.id,
      });
      setStatus({ link: true, item: saved });
      setConfirm(undefined);
    } catch {
      setError(failed);
    } finally {
      setBusy(false);
    }
  }
  async function removeLink() {
    if (!link || busy) return;
    setBusy(true);
    setError('');
    try {
      await api('remove', { id: link.id });
      onStatus({ link: false });
      close();
    } catch {
      setError(t('取消失败，请重试。', 'Could not stop sharing. Try again.'));
    } finally {
      setBusy(false);
    }
  }
  const alert = error && <p role="alert">{error}</p>;

  if (!link) {
    if (!error && (!status || busy || firstOpen.current))
      return <div role="status">{t('正在生成链接…', 'Creating link…')}</div>;
    return (
      <div className="is-link-heading">
        <span role="status">{error || t('链接已失效', 'Link inactive')}</span>
        <button
          className="is-action"
          onClick={
            status
              ? saveLink
              : () => {
                  setError('');
                  reload();
                }
          }
        >
          {error ? t('重试', 'Retry') : t('生成链接', 'Create link')}
        </button>
      </div>
    );
  }
  if (confirm) {
    const remove = confirm === 'remove';
    return (
      <>
        <strong>
          {remove ? t('取消分享？', 'Stop sharing?') : t('用当前版本更新链接？', 'Update the shared version?')}
        </strong>
        <p>
          {remove
            ? t('任何人都将无法通过此链接访问。', 'Anyone with this link will lose access.')
            : t('替换链接中的内容，地址不变。', 'Replace the content at the same URL.')}
        </p>
        {alert}
        <div className="is-link-confirm">
          <button
            className="is-action"
            disabled={busy}
            onClick={() => {
              setConfirm(undefined);
              setError('');
            }}
          >
            {t('返回', 'Back')}
          </button>
          <button className="is-primary" disabled={busy} onClick={remove ? removeLink : saveLink}>
            {remove ? t('确认取消', 'Stop sharing') : t('确认更新', 'Update link')}
          </button>
        </div>
      </>
    );
  }
  return (
    <>
      <div className="is-link-heading">
        <strong>{t('分享链接已生成', 'Share link ready')}</strong>
        <button type="button" className="is-link-stop" disabled={busy} onClick={() => setConfirm('remove')}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m3 4 18 16M10 8l4-.5V4l8 7-3.5 3M15 17v-2.5C9 14 6 15 2 19c1-5 2.5-7.5 5-9" />
          </svg>
          {t('取消分享', 'Stop sharing')}
        </button>
      </div>
      <CopyLink
        key={link.revision}
        item={link}
        locale={locale}
        disabled={busy}
        onUpdate={format === 'pptx' ? () => setConfirm('update') : undefined}
      />
      <p className="is-link-permission">{t('任何获得链接的人均可查看', 'Anyone with the link can view.')}</p>
      {alert}
    </>
  );
}
