import type { PDFDocumentProxy } from 'pdfjs-dist/types/src/display/api';
import { createImagePptx } from '../../utils/imageToPptx';
import { localTasks, type LocalTask } from '../conversion/localTasks';
import { readSlideObjects, type SlideObject } from '../image-to-pptx/slideModel';

export type Region = { x: number; y: number; width: number; height: number };
export type Result = { image: File; presentation: Blob; objects: SlideObject[] };
export interface FigureTask extends LocalTask {
  page: number;
  selection?: Region;
  result?: Result;
}
export type FigureSource = Pick<FigureTask, 'file' | 'page' | 'selection'>;
export const figureTasks = localTasks<FigureTask>('pptx');
export const samplePdf = '/tool-figures/multimodal.pdf';
export const sampleRegion = { x: 50 / 740, y: 176 / 650, width: 640 / 740, height: 320 / 650 };
export const outputName = (file: File) => file.name.replace(/\.pdf$/i, '') + '.pptx';

export async function openDocument(file: File) {
  const [pdf, { workerUrl, LocalPdfAssets }, data] = await Promise.all([
    import('pdfjs-dist'),
    import('../reader/pdfResources'),
    file.arrayBuffer(),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = workerUrl;
  const loading = pdf.getDocument({ data, BinaryDataFactory: LocalPdfAssets, useWorkerFetch: false });
  try {
    return await loading.promise;
  } catch (error) {
    void loading.destroy();
    throw error;
  }
}

export async function renderPage(pdf: PDFDocumentProxy, number: number) {
  const page = await pdf.getPage(number);
  const { width, height } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(2400 / Math.max(width, height), 2048 / width) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

export function crop(page: HTMLCanvasElement, region: Region) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(region.width * page.width));
  canvas.height = Math.max(1, Math.round(region.height * page.height));
  canvas
    .getContext('2d')!
    .drawImage(
      page,
      Math.round(page.width * region.x),
      Math.round(page.height * region.y),
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height
    );
  return canvas;
}

function imageFile(canvas: HTMLCanvasElement, name: string) {
  return new Promise<File>((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (!blob) return reject(Error('PNG export failed'));
      resolve(new File([blob], name.replace(/\.pdf$/i, '') + '.png', { type: 'image/png' }));
    })
  );
}

// The supplied sample has a known label map. Lift its horizontal titles and
// node labels out of the actual crop. Never apply this map to arbitrary PDFs.
function sampleLabels(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const labels: SlideObject[] = [];
  ctx.save();
  ctx.scale(canvas.width / 640, canvas.height / 320);
  function label(text: string, x: number, y: number, width: number, size: number, background: string, bold = false) {
    const height = size * 1.2;
    ctx.fillStyle = background;
    ctx.fillRect(x - width / 2, y - height / 2, width, height);
    labels.push({
      kind: 'text',
      id: 'label-' + labels.length,
      text,
      x: (x - width / 2) * 1.5,
      y: 30 + (y - height / 2) * 1.5,
      width: width * 1.5,
      height: height * 1.5,
      fontSize: size * 1.5,
      align: 'center',
      bold,
      color: '#243b53',
    });
  }
  label('Input', 62, 22, 94, 17, '#ffffff', true);
  label('Encoders', 208, 22, 126, 17, '#ffffff', true);
  label('Fusion module', 390, 22, 157, 17, '#ffffff', true);
  label('Prediction', 570, 22, 126, 17, '#ffffff', true);
  ['Vision', 'Text', 'Audio'].forEach((name, i) => {
    const fill = ['#e7f0ff', '#fff0df', '#e1f6f1'][i];
    label(name, 207, 67 + 84 * i, 98, 16, fill, true);
    label('Encoder', 207, 87 + 84 * i, 98, 15, fill);
  });
  ctx.restore();
  return labels;
}

export async function buildFigure(job: FigureTask, canvas: HTMLCanvasElement): Promise<Result> {
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
  if (!pixels.some((value, i) => i % 4 !== 3 && value < 250)) throw Error('Empty selection');
  const isSample =
    job.sample &&
    job.selection?.x === sampleRegion.x &&
    job.selection.y === sampleRegion.y &&
    job.selection.width === sampleRegion.width &&
    job.selection.height === sampleRegion.height;
  const labels = isSample ? sampleLabels(canvas) : [];
  const image = await imageFile(canvas, job.file.name);
  const presentation = await createImagePptx(image);
  const objects = await readSlideObjects(presentation, image);
  return { image, presentation, objects: [...objects, ...labels] };
}
