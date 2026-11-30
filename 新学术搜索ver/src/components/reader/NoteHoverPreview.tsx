import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ReaderNote } from './readerAnnotations';

interface Props {
  note: ReaderNote;
  dot: HTMLButtonElement;
  pane: HTMLElement;
  zh: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onEdit: () => void;
  onDismiss: () => void;
}

export function NoteHoverPreview({ note, dot, pane, zh, onEnter, onLeave, onEdit, onDismiss }: Props) {
  const panel = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const element = panel.current;
    if (!element) return;
    function place() {
      const bounds = pane.getBoundingClientRect();
      const anchor = dot.getBoundingClientRect();
      const left = Math.max(0, bounds.left) + 6;
      const top = Math.max(0, bounds.top) + 6;
      const right = Math.min(innerWidth, bounds.right) - 6;
      const bottom = Math.min(innerHeight, bounds.bottom) - 6;
      if (!dot.isConnected || anchor.bottom < top || anchor.top > bottom || anchor.left > right || anchor.right < left) {
        onDismiss();
        return;
      }
      const width = Math.min(276, right - left);
      element!.style.width = width + 'px';
      const below = bottom - anchor.bottom - 3;
      const above = anchor.top - top - 3;
      const preferred = Math.min(210, element!.scrollHeight + 2);
      const opensBelow = below >= preferred || below >= above;
      const height = Math.min(preferred, Math.max(0, opensBelow ? below : above));
      element!.style.maxHeight = height + 'px';
      element!.style.left = Math.max(left, Math.min(right - width, anchor.left - 8)) + 'px';
      element!.style.top = (opensBelow ? anchor.bottom + 3 : anchor.top - 3 - height) + 'px';
      element!.style.visibility = 'visible';
    }
    place();
    const resize = new ResizeObserver(place);
    resize.observe(pane);
    resize.observe(element);
    const moved = new MutationObserver(place);
    moved.observe(dot, { attributes: true, attributeFilter: ['style'] });
    pane.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      resize.disconnect();
      moved.disconnect();
      pane.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [dot, pane, note.body, onDismiss]);

  return createPortal(<button type="button" ref={panel} className="wp-passage-note-hover" tabIndex={-1}
    aria-label={zh ? '编辑这条笔记' : 'Edit this note'}
    onPointerEnter={onEnter} onPointerLeave={onLeave}
    onClick={event => {
      event.stopPropagation();
      if (window.getSelection()?.isCollapsed !== false) onEdit();
    }}>{note.body}</button>, document.body);
}
