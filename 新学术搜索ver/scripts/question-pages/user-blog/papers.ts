import type { Locale } from '../../../src/components/feature-seo/content';

type Paper = {
  url: string;
  name: string;
  zh?: string;
  scholarId?: string;
};

const lowVolatility: Paper = {
  name: 'Robert A. Jarrow', url: 'https://doi.org/10.1142/s0219024923500206',
  scholarId: '8-Nx8DcAAAAJ',
};

// These are first authors of the cited papers, never the people who shared the
// articles. A Scholar ID is optional; only store a verified individual profile.
const papers: Partial<Record<string, Paper>> = {
  'aigc-watermarking-role-future-gen-ai-era-20260225/zho': {
    name: 'Kui Ren', zh: '任奎（Kui Ren）', url: 'https://arxiv.org/abs/2411.11478',
    scholarId: 'uuQA_rcAAAAJ',
  },
  'foundation-model-plant-single-cell-genomics-20260319/zho': {
    name: 'Yuansong Zeng', zh: '曾远松（Yuansong Zeng）', url: 'https://doi.org/10.1093/gpbjnl/qzaf059',
    scholarId: 'VAJubfIAAAAJ',
  },
  'relative-wind-speed-estimating-air-sea-turbulent-heat-fluxes-bohai-sea-20260311/zho': {
    name: 'Xiangzhou Song', url: 'https://doi.org/10.1175/jtech-d-19-0091.1',
  },
  'machine-learning-optical-identification-2d-materials-20260322/zho': {
    name: 'Polina A. Leger', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11560962/',
  },
  'why-language-models-hallucinate-20260309/zho': {
    name: 'Adam Tauman Kalai', url: 'https://arxiv.org/abs/2509.04664',
    scholarId: 'gRxBNZoAAAAJ',
  },
  'extractbench-benchmark-evaluation-methodology-complex-structured-extraction-20260311/zho': {
    name: 'Nick Ferguson', url: 'https://arxiv.org/abs/2602.12247',
  },
  'bea-2025-shared-task-pedagogical-ability-assessment-ai-powered-tutors-20260312/zho': {
    name: 'Ekaterina Kochmar', url: 'https://doi.org/10.18653/v1/2025.bea-1.77',
    scholarId: 'e2HTYnkAAAAJ',
  },
  'mwr-2022-turbulent-fluxes-and-surface-meteorology-during-the-landfall-of-four-typhoons-in-the-south-china-sea-20260312/zho': {
    name: 'Huijun Huang', url: 'https://doi.org/10.1175/MWR-D-21-0242.1',
  },
  'marine-cold-air-outbreaks-cloud-development-20260312/zho': {
    name: 'Rebecca J. Murray-Watson', url: 'https://acp.copernicus.org/articles/23/9365/2023/',
  },
  'south-china-sea-summer-monsoon-2021-air-sea-turbulent-heat-flux-anomalies-20260311/zho': {
    name: 'Xiangzhou Song', url: 'https://doi.org/10.1175/mwr-d-22-0314.1',
  },
  'optical-image-analysis-wse2-thresholding-layer-detection-20260311/zho': {
    name: 'Miah Abdullah Sahriar', url: 'https://doi.org/10.1016/j.commatsci.2025.113888',
  },
  'novel-method-determine-layer-number-2d-tmd-materials-optical-microscopy-image-processing-20260325/zho': {
    name: 'Bilal Bera Meriç', url: 'https://doi.org/10.1088/1402-4896/addd74',
  },
  'machine-learning-optical-microscopy-2d-nanostructures-20260322/zho': {
    name: 'Xiaoyang Lin', url: 'https://doi.org/10.1007/s12274-018-2155-0',
    scholarId: '1JhzybQAAAAJ',
  },
  '2602-19000v1-20260225/zho': {
    name: 'Xuhui Ren', url: 'https://arxiv.org/abs/2602.19000',
  },
  'repository-intelligence-graph-deterministic-architectural-map-llm-code-assistants-20260312/zho': {
    name: 'Tsvi Cherny-Shahar', url: 'https://arxiv.org/abs/2601.10112',
  },
  'codeagent-tool-integrated-agent-systems-repo-level-coding-challenges-20260312/zho': {
    name: 'Kechi Zhang', url: 'https://arxiv.org/abs/2401.07339',
    scholarId: '6AuwtXwAAAAJ',
  },
  'low-volatility-anomaly-adaptive-multi-factor-model-20260225/eng': lowVolatility,
  'low-volatility-anomaly-adaptive-multi-factor-model-20260225/zho': lowVolatility,
  'why-language-models-hallucinate-20260309/eng': {
    name: 'Adam Tauman Kalai', url: 'https://arxiv.org/abs/2509.04664',
    scholarId: 'gRxBNZoAAAAJ',
  },
  'intuition-healthcare-communication-practices-20260310/eng': {
    name: 'Elizabeth L. Angeli', url: 'https://epublications.marquette.edu/english_fac/391/',
  },
  'battle-of-opinions-over-evolving-social-networks-20260310/eng': {
    name: 'Irem Koprulu', url: 'https://doi.org/10.1109/TNET.2019.2894324',
  },
  'capability-salience-vector-fine-grained-alignment-of-loss-and-capabilities-for-downstream-task-scaling-law-20260311/eng': {
    name: 'Qiming Ge', url: 'https://arxiv.org/abs/2506.13216',
  },
  'large-language-model-intelligent-agents-20260309/eng': {
    name: 'Yuheng Cheng', url: 'https://arxiv.org/abs/2401.03428',
    scholarId: 'uvPKLGAAAAAJ',
  },
  'terg-topic-aware-emotional-response-generation-20260310/eng': {
    name: 'Pei Huo', url: 'https://doi.org/10.1109/IJCNN48605.2020.9206719',
  },
  'brain-lesion-synthesis-progressive-adversarial-variational-auto-encoder-20260228/eng': {
    name: 'Jiayu Huo', url: 'https://doi.org/10.1007/978-3-031-16980-9_10',
    scholarId: 'mtnWns8AAAAJ',
  },
  'clinical-decision-support-platform-coronary-artery-disease-20260310/eng': {
    name: 'Antonis Sakellarios', url: 'https://pubmed.ncbi.nlm.nih.gov/30441365/',
    scholarId: 'tTYJS6IAAAAJ',
  },
  'data-mining-better-healthcare-automated-data-analysis-20260310/eng': {
    name: 'Tania Cerquitelli', url: 'https://doi.org/10.1109/ICDEW.2016.7495617',
    scholarId: 'j55CgqEAAAAJ',
  },
  'identifying-influential-users-mobile-device-to-device-social-networks-promote-offline-multimedia-content-propagation-20260310/eng': {
    name: 'Hao Fan', url: 'https://doi.org/10.1109/ICME.2019.00296',
  },
  'enabling-efficient-offline-mobile-access-online-social-media-urban-underground-metro-systems-20260310/eng': {
    name: 'Di Wu', url: 'https://doi.org/10.1109/tits.2019.2911624',
    scholarId: 'liG_arUAAAAJ',
  },
  'characterizing-twitter-elite-network-20260310/eng': {
    name: 'Reza Motamedi', url: 'https://saedr.github.io/papers/asonam18-TwitterElite.pdf',
    scholarId: 'D4nXt-cAAAAJ',
  },
  'transformative-equitable-innovative-coordinated-actions-information-literacy-sustainable-development-goals-nigeria-20260312/eng': {
    name: 'Kayode Sunday John Dada', url: 'https://doi.org/10.33886/mj.v9i1.764',
    scholarId: 'fvAQiY4AAAAJ',
  },
  'advancing-sustainable-development-public-libraries-indian-knowledge-system-20260310/eng': {
    name: 'Biswo Ranjan Jena', url: 'https://doi.org/10.70558/ijssr.2026.v3.i1.30763',
  },
  'visualizing-large-quantities-of-educational-data-mining-information-20260310/eng': {
    name: 'Sandra Gama', url: 'https://doi.org/10.1109/IV.2014.65',
    scholarId: 'bOxeXfEAAAAJ',
  },
};

export function paperFor(slug: string, locale: Locale) {
  const paper = papers[slug];
  if (!paper) return;
  const name = locale === 'zh' && paper.zh || paper.name;
  const { scholarId } = paper;
  const scholar = scholarId && /^[A-Za-z0-9_-]{12}$/.test(scholarId)
    ? 'https://scholar.google.com/citations?user=' + scholarId : undefined;
  return { url: paper.url, firstAuthor: { name, scholar } };
}
