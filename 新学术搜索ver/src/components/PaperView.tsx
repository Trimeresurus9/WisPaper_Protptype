import React from 'react';
import { Presentation, X } from 'lucide-react';
import { Paper } from '../types';
import type { Region } from './figure-to-pptx/figureTask';
import { UploadedPdfPages } from './reader/UploadedPdfPages';
import { PassageHighlights } from './reader/PassageHighlights';
import { getPassageRanges, readPassage, visiblePassageRect } from './reader/passageRanges';
import { samplePaperPages, SamplePaperPages } from './reader/SamplePaperPages';
import type { Passage, ReaderNote } from './reader/readerAnnotations';
import './reader/reader-paper.css';

interface PaperViewProps {
  paper: Paper;
  currentPage: number;
  pdfScale: number;
  highlightTarget?: {
    citationId: string;
    elementId: string;
    page: number;
    trigger: number;
  } | null;
  onClearHighlight?: () => void;
  onSelectPassage?: (passage: Passage, rect: DOMRect) => void;
  onPositionPassage?: (passage: Passage, rect: DOMRect) => void;
  onDismissPassage?: () => void;
  onOpenNote?: (note: ReaderNote, rect: DOMRect, intent?: 'edit') => void;
  anchorAtEnd?: boolean;
  editingNoteId?: string;
  activePassage?: Passage | null;
  notes?: ReaderNote[];
  onPageCount?: (count: number) => void;
  selectionMode?: boolean;
  onConvertSelection?: (page: number, selection?: Region) => void;
}

type SelectionRect = { left: number; top: number; width: number; height: number };

const noNotes: ReaderNote[] = [];

export function PaperView({
  paper,
  currentPage,
  pdfScale,
  highlightTarget = null,
  onClearHighlight,
  onSelectPassage,
  onPositionPassage,
  editingNoteId,
  onDismissPassage,
  onOpenNote,
  anchorAtEnd,
  activePassage = null,
  notes = noNotes,
  onPageCount,
  selectionMode = false,
  onConvertSelection,
}: PaperViewProps) {
  const samplePages = React.useMemo(() => samplePaperPages(paper), [paper]);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const selectionBoxRef = React.useRef<HTMLDivElement>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const dragStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const [selectionRect, setSelectionRect] = React.useState<SelectionRect | null>(null);
  const [isSelecting, setIsSelecting] = React.useState(false);
  const embeddedUrl = paper.pdfUrl && (paper.pdfUrl.startsWith('blob:') || paper.id.startsWith('local-reader-'))
    ? paper.pdfUrl : null;
  
  React.useEffect(() => {
    if (!embeddedUrl) onPageCount?.(samplePages.length);
  }, [embeddedUrl, onPageCount, samplePages.length]);

  // Page navigation also works while PDF.js is building the page placeholders.
  React.useLayoutEffect(() => {
    const pane = containerRef.current;
    if (!pane || !contentRef.current) return;
    function scrollToPage() {
      const page = pane!.querySelector<HTMLElement>(`[data-page="${currentPage}"]`);
      if (!page) return false;
      pane!.scrollTop += page.getBoundingClientRect().top - pane!.getBoundingClientRect().top - 18;
      return true;
    }
    if (scrollToPage()) return;
    const observer = new MutationObserver(() => { if (scrollToPage()) observer.disconnect(); });
    observer.observe(contentRef.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [currentPage, paper.id, paper.pdfUrl]);

  React.useLayoutEffect(() => {
    const pane = containerRef.current;
    if (!pane || !highlightTarget) return;
    const target = pane.querySelector<HTMLElement>(`[data-citation-id="${CSS.escape(highlightTarget.elementId)}"]`);
    if (target) pane.scrollTop += target.getBoundingClientRect().top - pane.getBoundingClientRect().top - pane.clientHeight / 3;
  }, [highlightTarget]);

  const selectCallback = React.useRef(onSelectPassage);
  selectCallback.current = onSelectPassage;
  React.useEffect(() => {
    const pane = containerRef.current;
    if (!pane || selectionMode) return;
    let dragging = false;
    let frame = 0;
    let previous = '';
    function emit() {
      frame = 0;
      if (!pane || dragging) return;
      const selection = window.getSelection();
      const passage = readPassage(pane, selection);
      if (!passage || !selection) { previous = ''; return; }
      const key = JSON.stringify(passage.segments);
      if (previous === key) return;
      const rect = visiblePassageRect(pane, Array.from(selection.getRangeAt(0).getClientRects()));
      if (!rect) return;
      previous = key;
      selectCallback.current?.(passage, rect);
    }
    function schedule() { if (!dragging && !frame) frame = requestAnimationFrame(emit); }
    function begin() { dragging = true; previous = ''; }
    function finish() {
      if (!dragging) return;
      dragging = false;
      schedule();
    }
    pane.addEventListener('pointerdown', begin);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    document.addEventListener('selectionchange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      pane.removeEventListener('pointerdown', begin);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      document.removeEventListener('selectionchange', schedule);
    };
  }, [selectionMode, paper.id, paper.pdfUrl]);

  const handlePaperClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (selectionMode || !window.getSelection()?.isCollapsed) return;
    const markers = event.currentTarget.querySelectorAll<HTMLElement>('[data-mark-for-note]');
    for (const marker of markers) {
      const bounds = marker.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) continue;
      const note = notes.find(item => item.id === marker.dataset.markForNote);
      if (note) {
        const rects = getPassageRanges(event.currentTarget, note.passage).flatMap(range => Array.from(range.getClientRects()));
        onOpenNote?.(note, visiblePassageRect(event.currentTarget, rects) ?? bounds);
        return;
      }
    }
    onDismissPassage?.();
    if (!(event.target as HTMLElement).closest('[data-citation-id]')) onClearHighlight?.();
  };

  React.useEffect(() => {
    setSelectionRect(null);
    setIsSelecting(false);
    dragStartRef.current = null;
  }, [selectionMode, paper.id]);

  const getPointerPosition = (event: React.PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return null;

    const bounds = container.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left + container.scrollLeft,
      y: event.clientY - bounds.top + container.scrollTop,
    };
  };

  const handleSelectionStart = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!selectionMode || event.button !== 0 || (event.target as HTMLElement).closest('[data-selection-action]')) return;

    const point = getPointerPosition(event);
    if (!point) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = point;
    setIsSelecting(true);
    setSelectionRect({ left: point.x, top: point.y, width: 0, height: 0 });
  };

  const handleSelectionMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!selectionMode || !isSelecting || !start) return;

    const point = getPointerPosition(event);
    if (!point) return;

    setSelectionRect({
      left: Math.min(start.x, point.x),
      top: Math.min(start.y, point.y),
      width: Math.abs(point.x - start.x),
      height: Math.abs(point.y - start.y),
    });
  };

  const handleSelectionEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!selectionMode || !isSelecting) return;

    setIsSelecting(false);
    dragStartRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setSelectionRect((current) => current && current.width >= 36 && current.height >= 36 ? current : null);
  };

  // Translate the reader marquee into page coordinates, independent of zoom,
  // scroll position and the size of the conversion workspace.
  function convertSelection(box: DOMRect) {
    const pages = contentRef.current?.querySelectorAll<HTMLElement>('.wp-uploaded-sheet[data-page]') ?? [];
    for (const page of pages) {
      const bounds = page.getBoundingClientRect();
      if (box.top >= bounds.top && box.bottom <= bounds.bottom && box.left >= bounds.left && box.right <= bounds.right) {
        onConvertSelection?.(Number(page.dataset.page), {
          x: (box.left - bounds.left) / bounds.width, y: (box.top - bounds.top) / bounds.height,
          width: box.width / bounds.width, height: box.height / bounds.height,
        });
        return;
      }
    }
    onConvertSelection?.(currentPage);
  }

  const selectionLayer = selectionMode ? (
    <div
      className="absolute inset-0 z-30 cursor-crosshair"
      onPointerDown={handleSelectionStart}
      onPointerMove={handleSelectionMove}
      onPointerUp={handleSelectionEnd}
      onPointerCancel={handleSelectionEnd}
    >
      {selectionRect ? (
        <div
          className="absolute rounded-md border-2 border-blue-600 bg-blue-500/10 shadow-[0_0_0_9999px_rgba(15,23,42,0.12)]"
          ref={selectionBoxRef}
          style={selectionRect}
        >
          {!isSelecting ? (
            <div
              data-selection-action
              className="absolute -bottom-12 right-0 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
            >
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  if (selectionBoxRef.current) convertSelection(selectionBoxRef.current.getBoundingClientRect());
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                <Presentation className="h-4 w-4" />
                <span>转 PPT</span>
              </button>
              <button
                type="button"
                aria-label="取消框选"
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectionRect(null);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  ) : null;

  return <div ref={containerRef} className="wp-paper-scroll" onClick={handlePaperClick}>
    <div className="relative min-h-full">
      <div ref={contentRef}>
        {embeddedUrl
          ? <UploadedPdfPages url={embeddedUrl} title={paper.title} scale={pdfScale} onPageCount={onPageCount} />
          : <SamplePaperPages pages={samplePages} scale={pdfScale} citation={highlightTarget?.elementId} />}
      </div>
      <PassageHighlights root={containerRef} content={contentRef} notes={notes} activePassage={activePassage}
        onOpenNote={selectionMode ? undefined : onOpenNote} anchorAtEnd={anchorAtEnd}
        editingNoteId={editingNoteId} scale={pdfScale} onPosition={onPositionPassage} onDismiss={onDismissPassage} />
      {selectionLayer}
    </div>
  </div>;
}
