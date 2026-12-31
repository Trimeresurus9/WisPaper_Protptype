// Unannotated collages fill the entire cover. Only journal titles and
// sourced quantitative panels need additional typesetting.
type Caption = string | [zh: string, en: string];
type Visual =
  | { kind: 'edition'; title: Caption }
  | { kind: 'chart'; title: Caption; values: [string, number][]; unit: string; source: string }
  | { kind: 'metric'; title: Caption; figures: [Caption, Caption][]; source: string };

export const visuals: Partial<Record<string, Visual>> = {
  'coral-reef': {
    kind: 'chart', title: ['冲绳岛硬珊瑚覆盖率', 'Hard coral cover · Okinawa'],
    values: [['2017', 13.85], ['2023', 28.47]], unit: '%',
    source: 'https://pubmed.ncbi.nlm.nih.gov/40023088/',
  },
  'concrete-printing': { kind: 'edition', title: ['逐层建造', 'Layer by layer'] },
  'robot-tools': { kind: 'edition', title: ['走出实验室', 'In the real world'] },
  bioplastics: { kind: 'edition', title: ['塑料的归宿', 'After disposal'] },
  writing: { kind: 'edition', title: ['写下感受', 'Writing it out'] },
  butterfly: { kind: 'edition', title: ['师法自然', 'Nature by design'] },
  'political-art': { kind: 'edition', title: ['艺术与立场', 'Art & opinion'] },

  'leaf-cell': { kind: 'edition', title: 'scPlantLLM' },
  'optical-flakes': {
    kind: 'metric', title: '薄片分割 · 总体准确率', figures: [['96.0%', '归一化 2D U-Net']],
    source: 'https://wispaper.ai/zh/user-blog/machine-learning-optical-identification-2d-materials-20260322/zho',
  },
  hallucination: {
    kind: 'chart', title: ['SimpleQA 错答率', 'SimpleQA · error rate'],
    values: [['GPT-5-thinking-mini', 26], ['o4-mini', 75]], unit: '%',
    source: 'https://openai.com/index/why-language-models-hallucinate/',
  },
  tutor: { kind: 'edition', title: '智能辅导' },
  'cold-air': { kind: 'edition', title: '北极云层' },
  lattice: { kind: 'edition', title: '晶格之下' },
  planning: { kind: 'edition', title: 'MagicAgent' },

  care: { kind: 'edition', title: 'Clinical intuition' },
  emotion: { kind: 'edition', title: 'Talking feelings' },
  coronary: { kind: 'edition', title: 'Plaque growth' },
  influence: { kind: 'edition', title: 'Who connects?' },
  literacy: { kind: 'edition', title: 'Digital literacy' },

  'black-hole': { kind: 'edition', title: ['黑洞蒸发', 'Evaporation'] },
  skyreels: {
    kind: 'metric', title: ['SkyReels-V4 · 视频规格上限', 'SkyReels-V4 · video limits'],
    figures: [['1080p', ['分辨率', 'Resolution']], ['32 fps', ['帧率', 'Frame rate']], [['15 秒', '15 s'], ['时长', 'Duration']]],
    source: 'https://arxiv.org/abs/2602.21818',
  },
  lessmimic: { kind: 'edition', title: ['距离场', 'Distance fields'] },
  'tool-description': { kind: 'edition', title: 'Trace-Free+' },
  geoworld: { kind: 'edition', title: 'GeoWorld' },
  physicedit: { kind: 'edition', title: 'PhysicEdit' },
  interleaved: { kind: 'edition', title: ['交错注意力', 'Attention heads'] },
};
