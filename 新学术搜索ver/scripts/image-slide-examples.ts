// Browser-side authoring utility, not loaded by the gallery. Each example is exported
// and re-opened as a one-slide PPTX before its reduced preview is captured.
import { createImagePptx } from '../src/utils/imageToPptx';
import { exportSlideObjects, readSlideObjects } from '../src/components/image-to-pptx/slideModel';
import { makePreview } from '../src/components/image-share/preview';
import { pipelineSample, label } from '../src/components/image-share/pipeline';
import type { Locale } from '../src/components/image-share/types';

const ramp = ['#263e80', '#4177b8', '#90c1e1', '#d3e9ef', '#fff1db', '#fec88c', '#ec7750', '#b23f42'];

async function chartSample(id: string, locale: Locale) {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 540;
  const g = c.getContext('2d')!;
  const zh = locale === 'zh';
  const heatmap = id === 'expression',
    curve = id === 'curves';
  const title = heatmap
    ? zh
      ? '基因表达热图'
      : 'Gene expression'
    : curve
      ? zh
        ? '模型训练曲线'
        : 'Learning curves'
      : zh
        ? '群落组成对比'
        : 'Community composition';
  const dark = curve;
  g.fillStyle = dark ? '#132b45' : '#fff';
  g.fillRect(0, 0, 960, 540);
  const ink = dark ? '#ffffff' : '#203650';
  const labels = [label('title', title, 65, 35, 665, 43, ink, 'left')];
  function line(x: number, y: number, dx: number, dy: number, stroke: string) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + dx, y + dy);
    g.stroke();
  }
  g.font = '21px Arial';
  g.textBaseline = 'middle';
  if (heatmap) {
    for (let row = 0; row < 8; row++) {
      g.fillStyle = ink;
      g.fillText('G' + (row + 1), 65, 171 + row * 38);
      for (let col = 0; col < 18; col++) {
        const val =
          Math.sin((col + row * 2.2) / 4) * 2 + Math.cos(col * 0.25 + row * 0.68) * 0.8 + Math.sin(col * 32 + row * 6.8);
        g.fillStyle = ramp[Math.min(7, Math.max(0, Math.round(3.5 + val)))];
        g.fillRect(112 + col * 38, 153 + row * 38, 36, 36);
      }
    }
    for (let i = 0; i < 8; i++) {
      g.fillStyle = ramp[i];
      g.fillRect(835, 153 + i * 38, 22, 38);
    }
    g.fillStyle = ink;
    g.fillText('−2', 868, 162);
    g.fillText('+2', 868, 447);
    g.fillText('0', 868, 306);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#504898', '#dc8353', '#368089'][i];
      g.fillRect(112 + i * 228, 137, 226, 10);
      labels.push(label('sample-' + i, 'S' + (i + 1), 112 + i * 228, 464, 226, 21));
    }
  } else if (curve) {
    g.fillStyle = '#cbd8e9';
    for (let i = 0; i < 5; i++) {
      g.fillText((1 - i * 0.25).toFixed(2), 48, 154 + i * 74);
      line(110, 154 + i * 74, 760, 0, '#30516b');
      g.fillText(String(i * 25), 106 + i * 190, 486);
    }
    ['#74e0cb', '#ffb777'].forEach((color, j) => {
      g.strokeStyle = color;
      g.lineWidth = 5;
      g.beginPath();
      for (let i = 0; i <= 100; i++) {
        const y =
          410 -
          (j === 0 ? 239 : 184) * (1 - Math.exp(-i / (j ? 22 : 17))) +
          4 * Math.sin(i * 0.61) +
          Math.sin(i * 17) * (j ? 7 : 4);
        g.lineTo(110 + i * 7.6, y);
      }
      g.stroke();
      g.fillStyle = color;
      g.fillRect(564 + j * 173, 70, 30, 6);
      labels.push(
        label(
          'series-' + j,
          (zh ? ['训练集', '验证集'] : ['Training', 'Validation'])[j],
          603 + j * 173,
          55,
          155,
          23,
          ink,
          'left',
          false
        )
      );
    });
  } else {
    const colors = ['#297e91', '#e99562', '#7059a2', '#ebd49c'];
    [
      [0.46, 0.21, 0.19, 0.14],
      [0.24, 0.18, 0.42, 0.16],
    ].forEach((data, i) => {
      let start = -Math.PI / 2;
      data.forEach((value, j) => {
        g.beginPath();
        g.arc(275 + i * 410, 298, 115, start, start + Math.PI * 2 * value - 0.028);
        g.strokeStyle = colors[j];
        g.lineWidth = 53;
        g.stroke();
        start += Math.PI * 2 * value;
      });
      labels.push(label('group-' + i, zh ? ['对照组', '实验组'][i] : ['Control', 'Test'][i], 177 + i * 410, 275, 196, 28));
    });
    colors.forEach((color, i) => {
      g.fillStyle = color;
      g.fillRect(225 + i * 155, 475, 18, 18);
      g.fillStyle = ink;
      g.fillText('Taxon ' + 'ABCD'[i], 255 + i * 155, 485);
    });
  }
  const file = new File([await new Promise<Blob>((resolve) => c.toBlob((b) => resolve(b!)))], id + '.png', {
    type: 'image/png',
  });
  const source = await createImagePptx(file);
  const objects = await readSlideObjects(source, file);
  return { file, presentation: await exportSlideObjects(source, [...objects, ...labels]) };
}

export async function slideExample(id: string, locale: Locale) {
  const { file, presentation } = await (id === 'pipeline' ? pipelineSample(locale) : chartSample(id, locale));
  const objects = await readSlideObjects(presentation, file);
  return makePreview({ id, file, objects });
}
