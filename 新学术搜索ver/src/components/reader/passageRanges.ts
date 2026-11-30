import type { Passage } from './readerAnnotations';

export function readPassage(root: HTMLElement, selection: Selection | null) {
  if (!selection?.rangeCount || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;

  const segments: Passage['segments'] = [];
  const chunks: string[] = [];
  let page = 0;
  let lastPage = 0;
  const candidates = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
    ? range.commonAncestorContainer as Element
    : range.commonAncestorContainer.parentElement;
  const single = candidates?.closest<HTMLElement>('[data-element-id]');
  const elements = single ? [single] : candidates?.querySelectorAll<HTMLElement>('[data-element-id]') ?? [];

  for (const element of elements) {
    if (!range.intersectsNode(element)) continue;
    const clipped = document.createRange();
    clipped.selectNodeContents(element);
    let start = 0;
    if (element.contains(range.startContainer)) {
      clipped.setEnd(range.startContainer, range.startOffset);
      start = clipped.toString().length;
      clipped.selectNodeContents(element);
      clipped.setStart(range.startContainer, range.startOffset);
    }
    if (element.contains(range.endContainer)) clipped.setEnd(range.endContainer, range.endOffset);
    const chunk = clipped.toString();
    if (!chunk.trim()) continue;

    lastPage = Number(element.closest<HTMLElement>('[data-page]')?.dataset.page);
    if (!page) page = lastPage;
    segments.push({ elementId: element.dataset.elementId!, start, end: start + chunk.length });
    chunks.push(chunk);
  }
  if (!page || !segments.length) return null;
  const quote = page === lastPage ? selection.toString() : chunks.join(' ');
  return { text: quote.replace(/\s+/g, ' ').trim(), page, segments };
}

export function getPassageRanges(root: HTMLElement, passage: Passage) {
  const ranges: Range[] = [];
  for (const { elementId, start, end } of passage.segments) {
    const element = root.querySelector<HTMLElement>(`[data-element-id="${CSS.escape(elementId)}"]`);
    if (!element || start < 0 || end <= start) continue;
    // Offsets are relative to the whole text run, including nested PDF text nodes.
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let position = 0;
    let range: Range | null = null;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const next = position + (node as Text).length;
      if (!range && start < next) {
        range = document.createRange();
        range.setStart(node, start - position);
      }
      if (range && end <= next) {
        range.setEnd(node, end - position);
        ranges.push(range);
        break;
      }
      position = next;
    }
  }
  return ranges;
}

export function visiblePassageRect(root: HTMLElement, rects: DOMRect[]) {
  const { top, left, bottom, right } = root.getBoundingClientRect();
  const visible = rects.filter(r => r.width && r.height && r.bottom > top && r.top < bottom && r.right > left && r.left < right);
  if (!visible.length) return null;
  const x = Math.max(left, Math.min(...visible.map(r => r.left)));
  const y = Math.max(top, Math.min(...visible.map(r => r.top)));
  return new DOMRect(x, y,
    Math.min(right, Math.max(...visible.map(r => r.right))) - x,
    Math.min(bottom, Math.max(...visible.map(r => r.bottom))) - y);
}
