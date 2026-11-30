import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { NOTE_COLORS, type Passage, type ReaderNote } from './readerAnnotations';
import { getPassageRanges, visiblePassageRect } from './passageRanges';

interface Props {
  root: React.RefObject<HTMLDivElement | null>;
  content: React.RefObject<HTMLDivElement | null>;
  notes: ReaderNote[];
  activePassage: Passage | null;
  editingNoteId?: string;
  scale: number;
  onPosition?: (passage: Passage, rect: DOMRect) => void;
  onDismiss?: () => void;
  onOpenNote?: (note: ReaderNote, anchor: DOMRect) => void;
}

interface Mark {
  left: number;
  top: number;
  width: number;
  height: number;
  color: string;
  noteId?: string;
}

export function PassageHighlights({ root, content, notes, activePassage, editingNoteId, scale, onPosition, onDismiss, onOpenNote }: Props) {
  const { language } = useLanguage();
  const [marks, setMarks] = useState<Mark[]>([]);
  const [keyboardAnchors, setKeyboardAnchors] = useState<{ note: ReaderNote; rect: Mark }[]>([]);
  const callbacks = useRef({ onPosition, onDismiss });
  callbacks.current = { onPosition, onDismiss };
  // The reader owns these refs. Wait until their parent has committed on first mount.
  useEffect(() => {
    const pane = root.current;
    const pages = content.current;
    if (!pane || !pages || (!notes.length && !activePassage)) {
      setMarks([]);
      setKeyboardAnchors([]);
      return;
    }
    let frame = 0;
    let disposed = false;
    let activeRects: Mark[] = [];
    let saved: { note: ReaderNote; rects: Mark[] }[] = [];
    let previousRect = '';
    function updatePosition() {
      if (!pane) return;
      const { scrollTop, scrollLeft, clientWidth, clientHeight } = pane;
      const anchors = saved.map(({ note, rects }) => ({
        note,
        rect: rects.find(r => r.top + r.height > scrollTop && r.top < scrollTop + clientHeight
          && r.left + r.width > scrollLeft && r.left < scrollLeft + clientWidth) ?? rects[0],
      }));
      setKeyboardAnchors(previous => previous.length === anchors.length
        && previous.every((entry, i) => entry.rect === anchors[i].rect) ? previous : anchors);
      if (!activePassage || !activeRects.length) return;
      const bounds = pane.getBoundingClientRect();
      const screenRects = activeRects.map(r => new DOMRect(
        bounds.left + r.left - pane.scrollLeft, bounds.top + r.top - pane.scrollTop, r.width, r.height,
      ));
      const rect = visiblePassageRect(pane, screenRects);
      if (!rect) {
        callbacks.current.onDismiss?.();
        return;
      }
      const key = [rect.left, rect.top, rect.width, rect.height].join(',');
      if (key !== previousRect) {
        previousRect = key;
        callbacks.current.onPosition?.(activePassage, rect);
      }
    }
    function measure() {
      if (!pane || disposed) return;
      const bounds = pane.getBoundingClientRect();
      function rectangles(passage: Passage, color: string, noteId?: string) {
        return getPassageRanges(pane!, passage).flatMap(range => Array.from(range.getClientRects()))
          .filter(rect => rect.width > 0 && rect.height > 0)
          .map(rect => ({
            color, noteId, width: rect.width, height: rect.height,
            left: rect.left - bounds.left + pane!.scrollLeft,
            top: rect.top - bounds.top + pane!.scrollTop,
          }));
      }
      activeRects = activePassage ? rectangles(activePassage, '#bedbff') : [];
      saved = notes.map(note => ({ note, rects: rectangles(note.passage, NOTE_COLORS[note.color], note.id) }))
        .filter(entry => entry.rects.length > 0);
      const savedRects = saved.flatMap(entry => entry.rects);
      saved.sort((a, b) => a.rects[0].top - b.rects[0].top || a.rects[0].left - b.rects[0].left);
      setMarks(editingNoteId ? savedRects : [...savedRects, ...activeRects]);
      updatePosition();
    }
    function schedule() {
      if (disposed || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; measure(); });
    }
    measure();
    const resize = new ResizeObserver(schedule);
    resize.observe(pane);
    resize.observe(pages);
    const changes = new MutationObserver(schedule);
    changes.observe(pages, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-element-id', 'style'] });
    document.fonts?.ready.then(schedule);
    pane.addEventListener('scroll', updatePosition, { passive: true });
    return () => {
      disposed = true;
      resize.disconnect();
      changes.disconnect();
      pane.removeEventListener('scroll', updatePosition);
      cancelAnimationFrame(frame);
    };
  }, [root, content, notes, activePassage, editingNoteId, scale]);

  return <div className="wp-passage-marks">
    {marks.map(({ color, noteId, ...rect }, index) =>
      <i aria-hidden="true" key={index} data-mark-for-note={noteId} style={{ ...rect, backgroundColor: color }} />)}
    {onOpenNote && keyboardAnchors.map(({ note, rect }) => {
      const label = note.body.trim()
        ? (language === 'zh' ? '查看笔记' : 'View note')
        : (language === 'zh' ? '查看高亮' : 'View highlight');
      return <button key={note.id} type="button" className="wp-passage-mark-focus"
        aria-haspopup="dialog" aria-label={`${label} · ${note.passage.text.slice(0, 90)}`}
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        onClick={event => {
          event.stopPropagation();
          const pane = root.current;
          const ranges = pane ? getPassageRanges(pane, note.passage).flatMap(range => Array.from(range.getClientRects())) : [];
          onOpenNote(note, (pane && visiblePassageRect(pane, ranges)) || event.currentTarget.getBoundingClientRect());
        }} />;
    })}
  </div>;
}
