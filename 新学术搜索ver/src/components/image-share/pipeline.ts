import type { SlideObject } from '../image-to-pptx/slideModel';
import { exportSlideObjects, readSlideObjects } from '../image-to-pptx/slideModel';
import type { Locale } from './types';

export function label(
  id: string,
  text: string,
  x: number,
  y: number,
  width: number,
  fontSize: number,
  color = '#223e57',
  align: 'left' | 'center' = 'center',
  bold = true
): SlideObject {
  return { kind: 'text', id, x, y, width, height: Math.round(fontSize * 1.55), fontSize, color, align, bold, text };
}

export async function pipelineImage(locale: Locale) {
  const image = await fetch('/examples/image-to-pptx-sample.png');
  if (!image.ok) throw Error();
  return new File([await image.blob()], locale === 'zh' ? '时序信号分类示例.png' : 'Signal classification.png', {
    type: 'image/png',
  });
}

// Add real PowerPoint text boxes to the prototype's existing editable grouped diagram.
export async function pipelineSample(locale: Locale, input?: File) {
  const file = input ?? (await pipelineImage(locale));
  const zh = locale === 'zh';
  const slides = await fetch('/media/image-to-pptx-pipeline-sample.pptx');
  if (!slides.ok) throw Error();
  const source = await slides.blob();
  const objects = await readSlideObjects(source, file);
  const labels = zh ? ['数据采集', '特征提取', '信号分类'] : ['Acquisition', 'Features', 'Classification'];
  labels.forEach((text, i) =>
    objects.push(label('node-' + i, text, 55 + i * 300, 369, 250, 29, ['#356d9b', '#367668', '#9d5f37'][i]))
  );
  objects.push(label('headline', zh ? '时序信号分类流程' : 'Time series classification', 50, 58, 860, 44));
  return { file, presentation: await exportSlideObjects(source, objects) };
}
