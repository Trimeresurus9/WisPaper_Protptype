import type { Format, Locale } from './types';

type Figure = Partial<Record<Format, Record<Locale, string>>> & {
  related: readonly [string, string, string];
};

const figures: Record<string, Figure> = {
  optics: {
    svg: {
      zh: '将光路图重绘为 SVG。用独立路径描出两束光的分离与汇合，保留箭头方向和 M₁、M₂、D₁、D₂ 的下标，文字可单独编辑。',
      en: 'Redraw the optical setup as an SVG. Trace the split and recombined beams as separate paths. Keep the arrows and subscripts in M₁, M₂, D₁ and D₂, with editable labels.',
    },
    pptx: {
      zh: '将光路图放在一页 PPT 上。分束器、反射镜和探测器分别成组，光路箭头对准器件中心，样品和光强标注使用独立文本框。',
      en: 'Recreate the setup on one PowerPoint slide. Group each splitter, mirror and detector separately. Align the rays with the optics and make the sample and intensity labels editable.',
    },
    related: ['beam-splitter', 'pipeline', 'signaling'],
  },
  pipeline: {
    pptx: {
      zh: '将采集、特征提取和分类排成一页横向 PPT。保留波形与条形的相对高度和长度，每个阶段单独成组，标题可编辑，连接箭头居中。',
      en: 'Lay out acquisition, feature extraction and classification from left to right on one slide. Preserve the waveform and bar proportions. Group each stage with editable labels and center the arrows.',
    },
    related: ['fusion', 'network', 'robot-training'],
  },
  network: {
    svg: {
      zh: '将神经网络重绘为 SVG，保留输入层、三个隐藏层和输出层的节点位置。连线置于圆点后方，逐条对应原图的起止节点，层名可编辑。',
      en: 'Redraw the network as an SVG. Keep all five columns of nodes in place, draw each edge behind its original pair of nodes and keep the layer names editable.',
    },
    pptx: {
      zh: '在一页 PPT 中按层分组神经元，保持五列的间距和节点连接关系。将层名与 Feature extraction 标注做成可编辑文本框。',
      en: 'Group the neurons by layer on one slide. Preserve the spacing and connections across all five columns. Use editable text boxes for the layer names and the Feature extraction label.',
    },
    related: ['fusion', 'lora', 'curves'],
  },
  expression: {
    pptx: {
      zh: '将表达热图转为一页 PPT，保留 G1–G8 的行序、S1–S3 的分组色条和每个色块的位置。右侧色标保持上方 −2、下方 +2，刻度和标签可编辑。',
      en: 'Rebuild the heatmap on one slide. Keep rows G1–G8, the S1–S3 group strips and all cell colors in place. Preserve the scale from −2 at the top to +2 at the bottom, with editable labels.',
    },
    related: ['cells', 'matrix', 'signaling'],
  },
  curves: {
    pptx: {
      zh: '将训练和验证曲线放在同一页 PPT。保留深色背景、坐标范围和两条曲线的局部起伏，不做平滑。曲线可分别选中，右上角图例可编辑。',
      en: 'Place the training and validation curves on one slide. Keep the dark background, axis ranges and small fluctuations without smoothing. Make each line selectable and the top-right legend editable.',
    },
    related: ['benchmark', 'network', 'pipeline'],
  },
  signaling: {
    svg: {
      zh: '将信号通路重绘为 SVG。保持受体跨越细胞膜的位置，按原图连接 RAS、MEK 和 ERK，保留各个 P 标记与箭头方向，标签使用可编辑文字。',
      en: 'Trace the pathway as an SVG. Keep the receptor spanning the membrane. Connect RAS, MEK and ERK as shown, preserving each P marker and arrow direction. Keep the labels editable.',
    },
    pptx: {
      zh: '将细胞信号通路转为一页 PPT，保留膜内外和细胞核的相对位置。各蛋白与对应的 P 标记成组，用可编辑箭头连接，名称可单独修改。',
      en: 'Recreate the pathway on one slide. Preserve the membrane and nucleus positions. Group each protein with its P marker, use editable connectors and keep protein names editable.',
    },
    related: ['cells', 'expression', 'optics'],
  },
  fusion: {
    svg: {
      zh: '将多模态架构重绘为 SVG。图像、文本和音频三路输入分别与对应编码器成组，保留汇入 Cross-Attention 再到 MLP 的连线，文字可编辑。',
      en: 'Redraw the multimodal architecture as an SVG. Group each image, text and audio input with its encoder. Preserve the links into Cross-Attention and on to the MLP. Keep text editable.',
    },
    pptx: {
      zh: '在一页 PPT 上对齐图像、文本和音频三条分支，保留山景、例句和波形。各分支可独立移动，编码器、Cross-Attention 和 MLP 的名称可编辑。',
      en: 'Align the image, text and audio branches on one slide, keeping the mountain scene, sentence and waveform. Make each branch movable and the encoder, Cross-Attention and MLP labels editable.',
    },
    related: ['network', 'pipeline', 'robot-training'],
  },
  community: {
    pptx: {
      zh: '将对照组和实验组的环形图并排放在一页 PPT 上，保持等大、圆心对齐。按原图保留各扇区角度和 Taxon A–D 的颜色对应关系，组名与图例可编辑。',
      en: 'Recreate the control and experimental donut charts side by side on one slide. Match their diameters and align their centers. Preserve slice angles and Taxon A–D colors. Keep headings and legend editable.',
    },
    related: ['corpus', 'dailyclue', 'cells'],
  },
  cells: {
    svg: {
      zh: '将左侧 UMAP 和右侧标记基因表达图分别编为 SVG 图组。保留散点位置及细胞群与图例的颜色对应关系，坐标轴、细胞群和基因名称可单独编辑。',
      en: 'Create separate SVG groups for the UMAP and marker expression panels. Preserve point positions and match each cell population to its legend color. Keep axis, cell and gene labels editable.',
    },
    pptx: {
      zh: '将细胞群分布和标记基因表达图在一页 PPT 上左右对齐，保留两图中的细胞群顺序和配色。每幅图单独成组，分图标题和基因名使用文本框。',
      en: 'Align the cell population and marker expression panels side by side on one slide. Preserve the cell group order and colors. Group each panel separately and use text boxes for headings and gene names.',
    },
    related: ['expression', 'signaling', 'matrix'],
  },
  benchmark: {
    svg: {
      zh: '将六轴雷达图和分组柱状图重绘为 SVG。保留各轴顶点与四组柱高，确保 Ours、Base、Lite 在两图中与图例一一对应，系列可单独选中。',
      en: 'Redraw the six-axis radar chart and grouped bars as an SVG. Preserve the vertices and bar heights. Match Ours, Base and Lite to the legend in both panels and group each series separately.',
    },
    pptx: {
      zh: '将左侧雷达图和右侧柱状图放在一页 PPT，保留六个维度的顺序和 VQA、GQA、MME、MMB 四组柱高。两图可独立移动，图例和刻度可编辑。',
      en: 'Place the radar chart and bar chart on one slide. Keep the six axes in order and preserve the VQA, GQA, MME and MMB bar heights. Make each chart movable and the legend and ticks editable.',
    },
    related: ['curves', 'network', 'robot-training'],
  },
  'lora-gralora': {
    svg: {
      zh: '按 LoRA、GraLoRA 和权重更新三部分重绘 SVG。保留虚线分隔、矩阵堆叠顺序和运算箭头，公式中的上下标及转置符号用可编辑文本表示。',
      en: 'Rebuild the LoRA, GraLoRA and weight update panels as separate SVG groups. Preserve the dashed dividers, matrix stacking order and arrows. Keep subscripts, superscripts and transpose symbols editable.',
    },
    related: ['lora', 'network', 'matrix'],
  },
  corpus: {
    svg: {
      zh: '将语料分布环形图重绘为 SVG。保留中心的 Corpus 和 28.4k，五个扇区分别成组，百分比与右侧 Domain、Share 两列逐行对应，文字可编辑。',
      en: 'Redraw the corpus chart as an SVG. Keep Corpus and 28.4k centered. Group the five segments separately and match each percentage to its Domain and Share entry. Use editable text.',
    },
    pptx: {
      zh: '将语料环形图和右侧学科占比表放在一页 PPT，保留五个扇区的比例和颜色。中心总量、各学科名称与百分比可单独编辑，表格按列对齐。',
      en: 'Recreate the donut chart and domain table on one slide. Keep the five slice proportions and colors. Align the table columns and make the central total, domain names and percentages editable.',
    },
    related: ['dailyclue', 'community', 'benchmark'],
  },
  'beam-splitter': {
    svg: {
      zh: '将光学装置重绘为 SVG。保持分束立方体的透视和遮挡关系，用独立路径描出入射光及通向两个接收器的光束。各器件分别成组，不新增标注。',
      en: 'Recreate the optical setup as an SVG. Preserve the perspective and overlaps of the beam splitter cube. Trace the incoming beam and both outgoing rays separately. Group each component without adding labels.',
    },
    related: ['optics', 'pipeline', 'signaling'],
  },
  matrix: {
    svg: {
      zh: '将嵌入空间散点图和相似度矩阵转为两个 SVG 图组。保留散点分布、矩阵行列顺序和每格颜色，分图编号和标题可独立编辑。',
      en: 'Create separate SVG groups for the embedding scatter plot and similarity matrix. Keep every point in place, preserve row and column order and cell colors, and make panel letters and titles editable.',
    },
    pptx: {
      zh: '在一页 PPT 上并排还原散点图和相似度矩阵，保持矩阵为正方形，不改变点位或色块顺序。两幅图可分别移动，标题使用独立文本框。',
      en: 'Place the scatter plot and similarity matrix side by side on one slide. Keep the matrix square and preserve point positions and cell order. Group each panel separately with editable titles.',
    },
    related: ['expression', 'cells', 'network'],
  },
  dailyclue: {
    svg: {
      zh: '将 DailyClue 双层环形图重绘为 SVG，保留内外圈类别的对应关系及原图百分比，不重新计算。右侧各类别的说明分别成组，标题和条目可编辑。',
      en: 'Rebuild the DailyClue rings as an SVG. Match each outer category to its inner sector and copy the percentages exactly without recalculating. Group the right-hand sections with editable headings and entries.',
    },
    related: ['corpus', 'community', 'benchmark'],
  },
  lora: {
    svg: {
      zh: '将权重分解与低秩适配两幅图重绘为 SVG，保留从 x 向上到 h 的箭头和相加节点。W₀、ΔW、A、B 分别成组，公式和下标可编辑。',
      en: 'Redraw the weight decomposition and low-rank adaptation panels as an SVG. Keep the upward arrows from x to h and the addition nodes. Group W₀, ΔW, A and B separately with editable formulas and subscripts.',
    },
    pptx: {
      zh: '在一页 PPT 上并排还原权重分解和低秩适配，保留中间虚线、左侧 ΔW 与右侧 A、B 的连接顺序。矩阵块可独立移动，公式可编辑。',
      en: 'Recreate both panels on one slide with the dashed divider. Preserve the ΔW branch on the left and the order of A and B on the right. Make each matrix block movable and its formula editable.',
    },
    related: ['lora-gralora', 'network', 'fusion'],
  },
  'robot-training': {
    svg: {
      zh: '将机器人训练流程转为 SVG。保留四张机械臂照片，按 A、B、C 三个步骤分组。用矢量路径描出箭头和 GRPO 虚线回路，LVLM 与 Reward 等文字可编辑。',
      en: 'Rebuild the robot training workflow as an SVG. Keep all four robot arm photos and group panels A, B and C separately. Trace the arrows and dashed GRPO loop as paths. Keep LVLM and Reward editable.',
    },
    related: ['fusion', 'pipeline', 'benchmark'],
  },
};

export function figurePrompt(id: string, locale: Locale, format: Format): string {
  return figures[id]?.[format]?.[locale] ?? '';
}

export function relatedIds(id: string): readonly string[] {
  return figures[id]?.related ?? [];
}
