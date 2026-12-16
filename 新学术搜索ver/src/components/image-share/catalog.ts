import { createContext, useContext, useRef, useState } from 'react';
import { examples } from '../image-to-svg/SvgExamples';
import { api, isLocal, strings, useRefresh } from './api';
import type { Card, Format, Locale } from './types';

// These are the supplied design illustrations, not attributed submissions.
export const illustrations = {
  fusion: ['多模态特征融合架构', 'Multimodal feature fusion', 'Input', 108],
  cells: ['单细胞分群与标志基因', 'Cell clusters and markers', 'Cell populations', 188],
  benchmark: ['多模型基准测试对比', 'Model benchmarks', 'Reasoning', 118],
  optics: ['双光路干涉实验装置', 'Two-beam interferometer', 'Laser source', 143],
  signaling: ['细胞信号转导通路', 'Cell signaling pathway', 'Growth factor', 158],
  corpus: ['跨学科语料分布', 'Corpus by discipline', 'Corpus', 104],
  lora: ['低秩适配与权重分解', 'Low-rank adaptation', 'a   Weight decomposition', 258],
  network: ['全连接神经网络', 'Fully connected network', 'Input', 100],
  matrix: ['向量分布与相似度矩阵', 'Embeddings and similarity', 'Embedding space', 214],
} as const;
type Figure = keyof typeof illustrations;
export type Case = Card & { source: 'illustration' | 'official' | 'community' };
const order: Record<Format, Figure[]> = {
  pptx: ['fusion', 'cells', 'benchmark', 'lora', 'corpus', 'signaling', 'network', 'matrix', 'optics'],
  svg: ['signaling', 'corpus', 'optics', 'network', 'benchmark', 'matrix', 'cells', 'lora', 'fusion'],
};

function samples(format: Format, locale: Locale): Card[] {
  const t = strings(locale);
  const byline = t('WisPaper 示例', 'WisPaper example');
  if (format === 'svg')
    return [
      ...examples.map((e) => ({
        format,
        id: e.id,
        title: e[locale].name,
        alt: e[locale].alt,
        byline,
        poster: '/svg-examples/' + e.preview,
      })),
      {
        format,
        id: 'beam-splitter',
        title: t('分束器光路图', 'Beam splitter optics'),
        byline,
        poster: '/svg-examples/beam-splitter.svg',
      },
    ];
  return [
    ['pipeline', t('时序信号分类流程', 'Time series classification')],
    ['expression', t('基因表达热图', 'Gene expression heatmap')],
    ['curves', t('模型训练曲线', 'Model learning curves')],
    ['community', t('群落组成对比', 'Community composition')],
  ].map(([id, title]) => ({
    format,
    id,
    title,
    byline,
    poster: '/slide-examples/' + id + '-' + locale + '-poster.webp',
  }));
}

export function catalog(format: Format, locale: Locale): Case[] {
  return [
    ...samples(format, locale).map((card) => ({ ...card, source: 'official' as const })),
    ...order[format].map((id) => ({
      format,
      id,
      source: 'illustration' as const,
      poster: '/tool-figures/' + id + '.svg',
      title: illustrations[id][locale === 'zh' ? 0 : 1],
      byline: strings(locale)('WisPaper 示例', 'WisPaper example'),
    })),
  ];
}

// The nine shared diagrams are actual SVG files. Their legacy slide demos
// remain addressable, but are not second, independent PowerPoint results.
export function publishedSamples(format: Format, locale: Locale) {
  return catalog(format, locale)
    .filter((c) => format === 'svg' || c.source === 'official')
    .map((c) => ({ ...c, caption: captions[c.id][locale === 'zh' ? 0 : 1] }));
}

export const InitialPosts = createContext<Card[]>([]);

export function useCases(format: Format, locale: Locale, legacy = false) {
  const [posts, setPosts] = useState(useContext(InitialPosts));
  const [failed, setFailed] = useState(false);
  const request = useRef(0);
  async function update() {
    const token = ++request.current;
    try {
      const data = await api<Card[]>('list', { format });
      if (request.current === token) {
        setPosts(data);
        setFailed(false);
      }
    } catch {
      if (request.current === token) {
        setFailed(true);
        setPosts([]);
      }
    }
  }
  useRefresh(update, isLocal());

  const cards: Case[] = [
    ...posts.map((card) => ({ ...card, source: 'community' as const })),
    ...(legacy ? catalog(format, locale) : publishedSamples(format, locale)),
  ];
  return { cards: [...new Map(cards.map((c) => [c.id, c])).values()], failed, update };
}

const captions: Record<string, [string, string]> = {
  optics: [
    '激光经分束器分为两路，通过两面反射镜后在第二个分束器汇合。图中标出了样品、光路方向和两个探测器。',
    'A laser beam splits into two paths. Two mirrors steer the beams to a second beam splitter. Arrows mark the paths through the apparatus to two detectors.',
  ],
  pipeline: [
    '流程分为数据采集、特征提取和信号分类三个阶段。箭头从左到右连接各个阶段。',
    'Arrows connect the three stages of time series classification: data acquisition, feature extraction and classification.',
  ],
  signaling: [
    '图中从细胞膜外的生长因子与受体开始，依次标出了细胞内的 RAS、MEK、ERK 以及细胞核。',
    'The diagram follows a signal from a growth factor and its membrane receptor through RAS, MEK and ERK toward the nucleus.',
  ],
  expression: [
    '热图按行展示八个基因，按列分为 S1、S2、S3 三组样本。右侧色标从蓝到红表示数值由低到高。',
    'The rows represent eight genes. Columns are grouped into S1, S2 and S3, with the scale at right running from blue to red.',
  ],
  network: [
    '输入层与输出层之间有三个隐藏层，连线展示相邻层神经元之间的连接。',
    'Lines connect neurons in adjacent layers, with three hidden layers between the input and the output.',
  ],
  curves: [
    '横轴从 0 到 100，青色曲线对应训练集，橙色曲线对应验证集。两条曲线先快速上升，随后趋于平稳。',
    'The training curve in teal and validation curve in orange rise sharply at first, then level off as the horizontal axis approaches 100.',
  ],
  community: [
    '两个环形图用相同的四色图例，比较对照组与实验组中四个分类单元的相对占比。',
    'Two ring charts use the same four colors to compare the relative abundance of four taxa in the control and test groups.',
  ],
  'beam-splitter': [
    '光源、分束器和两个接收装置固定在同一块光学平台上。红线标出了入射光和分束后的两条光路。',
    'A light source, a beam splitter and two receivers share an optical bench. Red lines mark the incoming beam and its two paths after the splitter.',
  ],
  'lora-gralora': [examples[0].zh.alt, examples[0].en.alt],
  dailyclue: [examples[1].zh.alt, examples[1].en.alt],
  'robot-training': [examples[2].zh.alt, examples[2].en.alt],
  fusion: [
    '图像、文字和音频分别经过编码器，再通过交叉注意力模块融合，最后由多层感知机输出预测。',
    'Separate encoders process image, text and audio inputs. A cross-attention module combines the features before an MLP makes a prediction.',
  ],
  cells: [
    '左侧 UMAP 图按细胞群着色，右侧列出不同细胞群的标志基因表达情况。',
    'The UMAP plot colors cells by population. The panel on the right compares marker gene expression across populations.',
  ],
  benchmark: [
    '雷达图对比推理、视觉、编程等六项能力，旁边的柱状图列出各模型在四个基准上的表现。',
    'A radar chart compares six abilities, including reasoning, vision and coding. Bars show model performance on four benchmarks.',
  ],
  corpus: [
    '语料按五个学科分组。计算机科学占 31%，生物学占 22%，其余依次为物理学、化学和经济学。',
    'The corpus covers five disciplines. Computer science accounts for 31% and biology for 22%, followed by physics, chemistry and economics.',
  ],
  lora: [
    '左图将权重更新写作 ΔW，右图用两个低秩矩阵 A 和 B 表示更新。两图都保留冻结权重 W₀。',
    'The left panel shows the weight update as ΔW. The right panel factors it into matrices A and B. Both keep the original weights W₀ frozen.',
  ],
  matrix: [
    '散点图和相似度矩阵并排展示。左侧用点的位置表示向量分布，右侧用色块呈现成对相似度。',
    'A scatter plot shows the distribution of embeddings. Colored cells in the adjacent matrix represent pairwise similarity.',
  ],
};
