import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NoteHoverPreview } from './NoteHoverPreview';
import { useLanguage } from '../../contexts/LanguageContext';
import { NOTE_COLORS, type Passage, type ReaderNote } from './readerAnnotations';
import { getPassageRanges, visiblePassageRect } from './passageRanges';

interface Props {
  root: React.RefObject<HTMLDivElement | null>;
  content: React.RefObject<HTMLDivElement | null>;
  notes: ReaderNote[];
  activePassage: Passage | null;
  editingNoteId?: string;
  anchorAtEnd?: boolean;
  scale: number;
  onPosition?: (passage: Passage, rect: DOMRect) => void;
  onDismiss?: () => void;
  onOpenNote?: (note: ReaderNote, anchor: DOMRect, intent?: 'edit') => void;
}

interface Mark {
  left: number;
  top: number;
  width: number;
  height: number;
  color: string;
  noteId?: string;
}

type Geometry = Pick<Mark, 'left' | 'top' | 'width' | 'height'>;
type SavedGeometry = { note: ReaderNote; rects: Mark[]; end: Geometry | null };

function nextCharacterRect(end: Range, page: Element): DOMRect | null {
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  walker.currentNode = end.endContainer;
  let node: Node | null = end.endContainer;
  let offset = end.endOffset;
  while (node) {
    const text = node.textContent ?? '';
    const found = text.slice(offset).search(/\S/u);
    if (found >= 0 && node.parentElement?.closest('[data-element-id]')) {
      const start = offset + found;
      const glyph = document.createRange();
      glyph.setStart(node, start);
      glyph.setEnd(node, start + (text.codePointAt(start)! > 0xffff ? 2 : 1));
      const box = glyph.getBoundingClientRect();
      if (box.width && box.height) return box;
    }
    node = walker.nextNode();
    offset = 0;
  }
  return null;
}

// The last rendered range may belong to an earlier page in a partially loaded PDF.
function endMarker(note: ReaderNote, ranges: Range[], pane: HTMLElement, bounds: DOMRect): Geometry | null {
  const tail = ranges[ranges.length - 1];
  const endId = note.passage.segments[note.passage.segments.length - 1]?.elementId;
  const run = tail?.endContainer.parentElement?.closest<HTMLElement>('[data-element-id]');
  if (!run || run.dataset.elementId !== endId) return null;
  const lastLine = Array.from(tail.getClientRects()).filter(rect => rect.height && rect.width).pop();
  const page = run.closest('[data-page]');
  if (!lastLine || !page) return null;
  const sheet = page.getBoundingClientRect();
  const caret = tail.cloneRange();
  caret.collapse(false);
  const tip = caret.getBoundingClientRect();
  const x = tip.width || tip.height ? tip.left : lastLine.right;
  const y = tip.width || tip.height ? tip.top : lastLine.top;
  const size = 16;
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
  const next = nextCharacterRect(tail, page);
  const rtl = getComputedStyle(run).direction === 'rtl';
  const sameLine = next && Math.min(next.bottom, lastLine.bottom) - Math.max(next.top, lastLine.top)
    > Math.min(next.height, lastLine.height) / 2;
  const gap = next && sameLine ? (rtl ? x - next.right : next.left - x) : Infinity;
  const sideLeft = rtl ? x - size : x;
  // Use the blank end of a line. Inline selections need a superscript to leave the next glyph readable.
  const beside = gap >= size && sideLeft >= sheet.left && sideLeft + size <= sheet.right && tip.height >= tip.width;
  const left = beside ? sideLeft : x - size / 2 + (rtl ? -2 : 2);
  const top = beside ? lastLine.top + (lastLine.height - size) / 2 : y - size + 3;
  return {
    left: clamp(left, sheet.left, sheet.right - size) - bounds.left + pane.scrollLeft,
    top: clamp(top, sheet.top, sheet.bottom - size) - bounds.top + pane.scrollTop,
    width: size, height: size,
  };
}

export function PassageHighlights({ root, content, notes, activePassage, editingNoteId, anchorAtEnd = false, scale, onPosition, onDismiss, onOpenNote }: Props) {
  const { language } = useLanguage();
  const [marks, setMarks] = useState<Mark[]>([]);
  const [keyboardAnchors, setKeyboardAnchors] = useState<{ note: ReaderNote; rect: Geometry }[]>([]);
  const [hover, setHover] = useState<{ id: string; dot: HTMLButtonElement } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const pressed = useRef<{ x: number; y: number } | null>(null);
  const cancelTimer = useCallback(() => window.clearTimeout(timer.current), []);
  const hideHover = useCallback(() => { cancelTimer(); setHover(null); }, [cancelTimer]);
  const leaveHover = () => { cancelTimer(); timer.current = window.setTimeout(hideHover, 180); };
  useEffect(() => {
    if (activePassage) hideHover();
  }, [activePassage, hideHover]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') hideHover(); };
    const press = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('.wp-passage-note-hover')) hideHover();
    };
    window.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', press, true);
    return () => {
      cancelTimer();
      window.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', press, true);
    };
  }, [cancelTimer, hideHover]);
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
    let activeRects: Geometry[] = [];
    let saved: SavedGeometry[] = [];
    let previousRect = '';
    function updatePosition() {
      if (!pane) return;
      const { scrollTop, scrollLeft, clientWidth, clientHeight } = pane;
      const anchors = saved.flatMap(({ note, rects, end }) => {
        if (note.body.trim()) return end ? [{ note, rect: end }] : [];
        const visible = rects.find(r => r.top + r.height > scrollTop && r.top < scrollTop + clientHeight
          && r.left + r.width > scrollLeft && r.left < scrollLeft + clientWidth);
        return [{ note, rect: visible ?? rects[0] }];
      });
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
      function rectangles(ranges: Range[], color: string, noteId?: string) {
        return ranges.flatMap(range => Array.from(range.getClientRects()))
          .filter(rect => rect.width > 0 && rect.height > 0)
          .map(rect => ({
            color, noteId, width: rect.width, height: rect.height,
            left: rect.left - bounds.left + pane!.scrollLeft,
            top: rect.top - bounds.top + pane!.scrollTop,
          }));
      }
      const activeMarks = activePassage ? rectangles(getPassageRanges(pane, activePassage), '#bedbff') : [];
      saved = notes.map(note => {
        const ranges = getPassageRanges(pane!, note.passage);
        return { note, rects: rectangles(ranges, NOTE_COLORS[note.color], note.id),
          end: note.body.trim() ? endMarker(note, ranges, pane!, bounds) : null };
      }).filter(entry => entry.rects.length > 0);
      const activeEnd = anchorAtEnd && saved.find(entry => entry.note.id === editingNoteId)?.end;
      activeRects = anchorAtEnd ? (activeEnd ? [activeEnd] : []) : activeMarks;
      const savedRects = saved.flatMap(entry => entry.rects);
      saved.sort((a, b) => a.rects[0].top - b.rects[0].top || a.rects[0].left - b.rects[0].left);
      setMarks(editingNoteId ? savedRects : [...savedRects, ...activeMarks]);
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
  }, [root, content, notes, activePassage, editingNoteId, anchorAtEnd, scale]);

  const hoveredNote = onOpenNote && !activePassage && hover ? notes.find(n => n.id === hover.id && n.body.trim()) : null;
  const edit = (note: ReaderNote, dot: HTMLButtonElement) => {
    hideHover();
    dot.focus({ preventScroll: true });
    onOpenNote?.(note, dot.getBoundingClientRect(), 'edit');
  };
  return <>
    <div className="wp-passage-marks" aria-hidden="true">
      {marks.map(({ color, noteId, ...rect }, index) =>
        <i key={index} data-mark-for-note={noteId} style={{ ...rect, backgroundColor: color }} />)}
    </div>
    <div className="wp-passage-mark-controls">
      {onOpenNote && keyboardAnchors.map(({ note, rect }) => {
        const hasBody = Boolean(note.body.trim());
        const label = hasBody ? (language === 'zh' ? '编辑笔记' : 'Edit note') : (language === 'zh' ? '查看高亮' : 'View highlight');
        return <button key={note.id} type="button"
          className={'wp-passage-mark-focus' + (hasBody ? ' wp-passage-note-dot' : '')}
          aria-haspopup="dialog" aria-label={`${label} · ${note.passage.text.slice(0, 90)}`}
          style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height,
            '--note-color': NOTE_COLORS[note.color] } as React.CSSProperties}
          onPointerEnter={event => {
            if (!hasBody || activePassage || event.buttons || !['mouse', 'pen'].includes(event.pointerType)) return;
            const dot = event.currentTarget;
            cancelTimer();
            if (hover?.dot === dot) return;
            setHover(null);
            timer.current = window.setTimeout(() => {
              if (dot.matches(':hover') && dot.isConnected && window.getSelection()?.isCollapsed !== false) setHover({ id: note.id, dot });
            }, 250);
          }}
          onPointerLeave={hasBody ? leaveHover : undefined}
          onPointerDown={event => { pressed.current = { x: event.clientX, y: event.clientY }; }}
          onClick={event => {
            event.stopPropagation();
            if (hasBody) {
              const origin = pressed.current;
              pressed.current = null;
              if (event.detail && origin && Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 5) return;
              edit(note, event.currentTarget);
            } else {
              const pane = root.current;
              const ranges = pane ? getPassageRanges(pane, note.passage).flatMap(range => Array.from(range.getClientRects())) : [];
              onOpenNote(note, (pane && visiblePassageRect(pane, ranges)) || event.currentTarget.getBoundingClientRect());
            }
          }} />;
      })}
    </div>
    {hoveredNote && hover && root.current && <NoteHoverPreview note={hoveredNote} dot={hover.dot} pane={root.current}
      zh={language === 'zh'} onEnter={cancelTimer} onLeave={leaveHover} onDismiss={hideHover}
      onEdit={() => edit(hoveredNote, hover.dot)} />}
  </>;
}
