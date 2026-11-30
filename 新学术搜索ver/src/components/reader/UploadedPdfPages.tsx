import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist/types/src/display/api';
import { useLanguage } from '../../contexts/LanguageContext';
import './uploaded-pdf.css';

type PdfLibrary = typeof import('pdfjs-dist');
interface LoadedPdf { document: PDFDocumentProxy; library: PdfLibrary; first: PDFPageProxy }
interface Props { url: string; title: string; scale: number; onPageCount?: (count: number) => void }

function PdfPage({ pdf, number, scale, availableWidth, onError }: {
  pdf: LoadedPdf; number: number; scale: number; availableWidth: number; onError: () => void;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const textContainer = useRef<HTMLDivElement>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<PDFPageProxy | null>(number === 1 ? pdf.first : null);
  const [nearby, setNearby] = useState(number === 1);
  const original = (page ?? pdf.first).getViewport({ scale: 1 });
  const factor = Math.min(96 / 72, availableWidth / original.width) * scale;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), { rootMargin: '700px' });
    if (sheet.current) observer.observe(sheet.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearby || page) return;
    let active = true;
    pdf.document.getPage(number).then(result => { if (active) setPage(result); }).catch(() => { if (active) onError(); });
    return () => { active = false; };
  }, [nearby, page, number, pdf, onError]);

  useEffect(() => {
    const container = textContainer.current;
    if (!page || !container || !factor) return;
    const layer = new pdf.library.TextLayer({
      textContentSource: page.streamTextContent(), viewport: page.getViewport({ scale: factor }), container,
    });
    let active = true;
    layer.render().then(() => {
      if (!active) return;
      layer.textDivs.forEach((element, index) => { element.dataset.elementId = `pdf-${number}-${index}`; });
    }).catch(() => { if (active) onError(); });
    return () => { active = false; layer.cancel(); container.replaceChildren(); };
  }, [page, number, factor, pdf, onError]);

  useEffect(() => {
    if (!nearby || !page || !canvasHost.current || !factor) return;
    const viewport = page.getViewport({ scale: factor });
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(8_000_000 / (viewport.width * viewport.height)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width * density));
    canvas.height = Math.max(1, Math.floor(viewport.height * density));
    canvasHost.current.replaceChildren(canvas);
    const task = page.render({ canvas, viewport, transform: [density, 0, 0, density, 0, 0] });
    let active = true;
    task.promise.catch(() => { if (active) onError(); });
    return () => { active = false; task.cancel(); canvas.remove(); };
  }, [nearby, page, factor, onError]);

  return <div ref={sheet} className="wp-uploaded-sheet" data-page={number} style={{
    width: original.width * factor, height: original.height * factor,
    '--total-scale-factor': factor * (page ?? pdf.first).userUnit,
  } as React.CSSProperties}>
    <div ref={canvasHost} className="wp-uploaded-paint" aria-hidden="true" />
    <div ref={textContainer} className="wp-uploaded-text" />
  </div>;
}

export function UploadedPdfPages({ url, title, scale, onPageCount }: Props) {
  const { language } = useLanguage();
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [failed, setFailed] = useState(false);
  const [availableWidth, setAvailableWidth] = useState(0);
  const wrapper = useRef<HTMLDivElement>(null);
  const onError = useCallback(() => setFailed(true), []);

  useEffect(() => {
    let active = true;
    let task: PDFDocumentLoadingTask | undefined;
    setFailed(false);
    setPdf(null);
    async function open() {
      const [library, { workerUrl, LocalPdfAssets }] = await Promise.all([import('pdfjs-dist'), import('./pdfResources')]);
      if (!active) return;
      library.GlobalWorkerOptions.workerSrc = workerUrl;
      task = library.getDocument({ url, BinaryDataFactory: LocalPdfAssets, useWorkerFetch: false });
      const document = await task.promise;
      const first = await document.getPage(1);
      if (active) setPdf({ document, first, library });
    }
    open().catch(() => { if (active) onError(); });
    return () => { active = false; void task?.destroy().catch(() => {}); };
  }, [url, onError]);

  useEffect(() => { if (pdf) onPageCount?.(pdf.document.numPages); }, [pdf, onPageCount]);
  useEffect(() => {
    if (!wrapper.current) return;
    const observer = new ResizeObserver(([entry]) => setAvailableWidth(entry.contentRect.width));
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);

  return <div className="wp-uploaded-pages" ref={wrapper}>
    {failed ? <iframe src={url} title={title} className="wp-uploaded-fallback" /> : pdf && availableWidth > 0 ?
      Array.from({ length: pdf.document.numPages }, (_, index) => <PdfPage key={`${url}:${index}`} pdf={pdf}
        number={index + 1} scale={scale} availableWidth={availableWidth} onError={onError} />) :
      <p className="wp-uploaded-loading" role="status">{language === 'zh' ? '正在打开 PDF…' : 'Opening PDF…'}</p>}
  </div>;
}
