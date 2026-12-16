import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { Locale } from '../image-share/types';

export function Modal({
  title,
  subtitle,
  actions,
  locale,
  close,
  children,
  slim = false,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  locale: Locale;
  close: () => void;
  children: React.ReactNode;
  slim?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      className={'ct-modal' + (slim ? ' ct-slim' : '')}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close();
      }}
    >
      <header className="ct-modalhead">
        <div>
          <h2 title={actions ? title : undefined}>{title}</h2>
          {subtitle && <div className="ct-sub">{subtitle}</div>}
        </div>
        {actions}
        <button className="ct-ghost" aria-label={locale === 'zh' ? '关闭' : 'Close'} onClick={close}>
          <X size={18} />
        </button>
      </header>
      <div className="ct-modalbody">{children}</div>
    </dialog>,
    document.body
  );
}
