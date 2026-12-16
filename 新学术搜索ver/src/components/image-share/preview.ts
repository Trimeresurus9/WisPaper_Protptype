import type { SlideObject } from '../image-to-pptx/slideModel';
import type { VectorDrawing } from '../image-to-svg/vectorize';
import type { Preview, TextBox } from './types';

export type Work =
  | { id: string; drawing: VectorDrawing }
  | { id: string; file: File; objects: SlideObject[] };

function canvas(w: number, h: number) {
  const node = document.createElement('canvas');
  node.width = w;
  node.height = h;
  return node.getContext('2d')!;
}

export async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function fileImage(file: File) {
  const url = URL.createObjectURL(file);
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function vectorPreview(drawing: VectorDrawing): Preview {
  const { gridWidth: width, gridHeight: height, layers } = drawing;
  const ctx = canvas(width, height);
  for (const layer of layers) {
    ctx.fillStyle = layer.fill;
    ctx.fill(new Path2D(layer.d));
  }
  const base = ctx.canvas.toDataURL();
  return { width, height, base, poster: base };
}

function font(box: TextBox) {
  return (box.bold ? 'bold ' : '') + box.fontSize + 'px Arial, "PingFang SC", "Microsoft YaHei", sans-serif';
}

export function fits(box: TextBox, value: string) {
  const ctx = canvas(1, 1);
  ctx.font = font(box);
  return (
    value.length <= 80 &&
    !value.includes('\n') &&
    ctx.measureText(value).width <= box.width &&
    box.height >= box.fontSize * 1.17
  );
}

function textBox(o: SlideObject): TextBox {
  const { x, y, width, height, text = '', fontSize = 24, color = '#263F52', bold = false, align = 'left' } = o;
  return { x, y, width, height, text, fontSize, color, bold, align };
}

function drawText(ctx: CanvasRenderingContext2D, box: TextBox) {
  const { x, y, width, height, text, align } = box;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.font = font(box);
  ctx.fillStyle = box.color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const ch of paragraph) {
      if (line && ctx.measureText(line + ch).width > width) {
        lines.push(line);
        line = '';
      }
      line += ch;
    }
    lines.push(line);
  }
  const left = x + (align === 'left' ? 0 : align === 'center' ? width / 2 : width);
  lines.forEach((line, i) => ctx.fillText(line, left, y + height / 2 + (i - (lines.length - 1) / 2) * box.fontSize * 1.17));
  ctx.restore();
}

// Render the editor model, omitting the actual trial object from the background.
// Only the fixed slide raster and this box's geometry & text reach visitors.
async function slidePreview(objects: SlideObject[], file: File): Promise<Preview> {
  const width = 960,
    height = 540;
  const ctx = canvas(width, height);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);
  const trial = objects.find(
    (o, i) =>
      o.kind === 'text' &&
      o.text?.trim() &&
      o.x >= 0 &&
      o.y >= 0 &&
      o.x + o.width <= width &&
      o.y + o.height <= height &&
      fits(textBox(o), o.text) &&
      !objects
        .slice(i + 1)
        .some((b) => b.x < o.x + o.width && b.y < o.y + o.height && o.x < b.x + b.width && o.y < b.y + b.height)
  );
  for (const o of objects)
    for (const line of o.connections ?? []) {
      const to = objects.find((item) => item.id === line.to);
      if (!to) continue;
      const x = o.x + o.width,
        y = o.y + o.height / 2,
        dx = to.x - x,
        dy = to.y + to.height / 2 - y;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(dy, dx));
      const len = Math.hypot(dx, dy);
      ctx.fillStyle = line.color;
      ctx.fillRect(0, -line.width / 2, Math.max(0, len - 16), line.width);
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.lineTo(len - 18, -9);
      ctx.lineTo(len - 18, 9);
      ctx.fill();
      ctx.restore();
    }
  for (const o of objects) {
    if (o === trial) continue;
    if (o.kind === 'text') drawText(ctx, textBox(o));
    else {
      const image = o.preview ? await loadImage(o.preview) : await fileImage(file);
      ctx.drawImage(image, o.x, o.y, o.width, o.height);
    }
  }
  const base = ctx.canvas.toDataURL('image/webp', 0.94);
  const text = trial && textBox(trial);
  if (text) drawText(ctx, text);
  const thumb = canvas(640, 360);
  thumb.drawImage(ctx.canvas, 0, 0, 640, 360);
  return { width, height, base, text, poster: thumb.canvas.toDataURL('image/webp', 0.92) };
}

export async function makePreview(work: Work) {
  return 'drawing' in work ? vectorPreview(work.drawing) : slidePreview(work.objects, work.file);
}

export async function renderPreview(preview: Preview) {
  if (!preview.text) return preview.base;
  const ctx = canvas(preview.width, preview.height);
  ctx.drawImage(await loadImage(preview.base), 0, 0);
  drawText(ctx, preview.text);
  return ctx.canvas.toDataURL();
}
