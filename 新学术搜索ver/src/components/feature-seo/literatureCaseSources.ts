import type { Locale } from './content';

type Localized<T> = Record<Locale, T>;
type CaseText = { name: string; title: string; ask: string; reply: string };
type SearchHit = { title: string; authors: string; venue: string; year: number; url: string };
type ExecutionPlan = { title: Localized<string>; steps: Localized<string[]> };
export type LiteratureHeroCase = {
  id: 'sleep' | 'distillation' | 'clouds';
  url: string; file: string; folder: string; bytes: number; opening: string; copy: Localized<CaseText>;
  auxiliary: { file: string; bytes: number; kind: 'table' | 'dialogue' | 'figure' };
  query: string; hits: SearchHit[]; plan?: ExecutionPlan;
};
export const reviewDocumentPath = (item: LiteratureHeroCase, file = item.file) =>
  '/feature-seo/review-documents/' + item.folder + '/' + file;

// Questions and replies are condensed from the public replays. The reader itself uses
// the downloaded Markdown files; "opening" names the source section shown before expansion.
export const literatureHeroCases: LiteratureHeroCase[] = [
  {
    id: 'sleep', folder: 'wrist', file: 'literature.md', opening: '## TL;DR',
    bytes: 28993, auxiliary: { file: 'evidence_table.csv', bytes: 16131, kind: 'table' },
    query: 'Garmin smartwatch sleep tracking validation against polysomnography in adults',
    hits: [
      { title: 'A performance validation of six commercial wrist-worn wearable sleep-tracking devices for sleep stage scoring compared to polysomnography',
        authors: 'An-Marie Schyvens, Brent Peters, Veerle Ross, Johan Verbraecken', venue: 'Sleep Advances', year: 2025,
        url: 'https://wispaper.ai/en/paper?etd=24&rtd=84744110-50c5-4b5c-a800-a95b640cef36&rnd=5cfd4def-c97c-42a8-b60c-8b8e61e62a52' },
      { title: 'Performance of consumer wrist-worn sleep tracking devices compared to polysomnography: a meta-analysis',
        authors: 'Young Jeong Lee, Jae Yong Lee, Yun Jin Kang, Ji Ho Choi', venue: 'Journal of Clinical Sleep Medicine', year: 2024,
        url: 'https://wispaper.ai/en/paper?etd=25&rtd=84744110-50c5-4b5c-a800-a95b640cef36&rnd=111f84af-7173-4ce8-83e8-df0c37b821d6' },
    ],
    plan: {
      title: { zh: '复核综述与证据表', en: 'Review and evidence-table audit' },
      steps: {
        zh: ['合并修订稿与证据表，作为评审输入', '自动核查数值并扫描文稿', '阅读综述、证据表及关键来源，撰写模拟评审意见', '撰写简短回应并作必要修订', '重新生成并核对综述、CSV 和 BibTeX', '核对引文并生成评审报告', '整理评审报告并交付'],
        en: ['Prepare the corrected review and evidence table as one review input', 'Run automated checks (numbers, scan)', 'Read review, CSV and key sources; write simulated reviewer comments', 'Write short author response and apply warranted corrections', 'Re-render and re-check review, CSV and BibTeX', 'Verify quotes and render the review report', 'Assemble concise review report and deliver'],
      },
    },
    url: 'https://www.wispaper.ai/app/agent/a7f01cb9-f86c-471f-b307-d79f9d839dea',
    copy: {
      zh: {
        name: '腕戴睡眠监测', title: '腕戴睡眠追踪器与多导睡眠图：证据综述',
        ask: '和多导睡眠图（PSG）相比，腕戴设备测得准吗？请分别评估它识别睡眠与清醒、判断睡眠阶段的能力，并区分健康成人和临床人群。',
        reply: '已整理综述和逐项证据表。复核后，纳入的 30 篇文献中有 21 篇读到了全文；其余 9 篇仅有摘要，已在相关结论旁注明。',
      },
      en: {
        name: 'Wrist-worn sleep trackers', title: 'Wrist-Worn Sleep Trackers vs PSG: Evidence Review',
        ask: 'How do wrist trackers compare with polysomnography (PSG) in adults? Separate sleep–wake detection from sleep staging, and compare healthy and clinical groups separately.',
        reply: 'The review and study-level evidence table are ready. After the audit, 21 of the 30 sources had full text. I marked conclusions that rely on the remaining nine abstracts.',
      },
    },
  },
  {
    id: 'distillation', folder: 'distillation', file: 'survey.md', opening: '### Abstract',
    bytes: 154558, auxiliary: { file: 'research-dialogue.md', bytes: 36064, kind: 'dialogue' },
    query: 'survey of reinforcement learning methods for large language model post-training',
    hits: [
      { title: 'Reinforcement Learning Enhanced LLMs: A Survey', authors: 'Shuhe Wang et al.', venue: 'arXiv', year: 2024, url: 'https://arxiv.org/abs/2412.10400' },
      { title: 'A Technical Survey of Reinforcement Learning Techniques for Large Language Models', authors: 'Saksham Sahai Srivastava, Vaneet Aggarwal', venue: 'arXiv', year: 2025, url: 'https://arxiv.org/abs/2507.04136' },
    ],
    url: 'https://www.wispaper.ai/app/agent/e60bed7d-e235-4fbd-920b-510d4784dbff',
    copy: {
      zh: {
        name: '在策略蒸馏', title: '大语言模型的在策略蒸馏综述',
        ask: '请综述大模型的在策略蒸馏：它为什么会失效？有没有用 GPT 系教师训练 Qwen 系学生的实证？请整理文献目录，并单独写一篇英文综述。',
        reply: '收录的 380 篇论文中，没有一篇直接检验这种师生组合。另写的英文综述共 14 章、55 条参考文献，把实证结果与推测的迁移方案分开讨论。',
      },
      en: {
        name: 'On-policy distillation', title: 'On-Policy Distillation Survey for LLMs',
        ask: 'Survey on-policy distillation for LLMs and its failure modes. What evidence is there for a GPT-family teacher training a Qwen-family student? Build a paper catalog and a separate English survey.',
        reply: 'None of the 380 cataloged papers directly tested that teacher–student pairing. The separate 14-chapter survey cites 55 references and distinguishes measured results from proposed designs.',
      },
    },
  },
  {
    id: 'clouds', folder: 'marine', file: 'literature.md', opening: '## TL;DR',
    bytes: 56332, auxiliary: { file: 'mcb_evidence_overview_v2.svg', bytes: 28655, kind: 'figure' },
    query: 'Satellite constraint on cloud liquid water path adjustment to cloud droplet number in warm clouds',
    hits: [
      { title: 'Model analysis of biases in the satellite-diagnosed aerosol effect on the cloud liquid water path', authors: 'Kokkola et al.', venue: 'Atmospheric Chemistry and Physics', year: 2025, url: 'https://doi.org/10.5194/acp-25-1533-2025' },
      { title: 'How Cloud Droplet Number Concentration Impacts Liquid Water Path and Precipitation in Marine Stratocumulus Clouds—A Satellite-Based Analysis Using Explainable Machine Learning',
        authors: 'Zipfel et al.', venue: 'Atmosphere', year: 2024, url: 'https://doi.org/10.3390/atmos15050596' },
    ],
    plan: {
      title: { zh: '证据图排版修订', en: 'Evidence figure layout revision' },
      steps: {
        zh: ['以 180 mm 宽度重新排版，字号至少 8 pt', '重绘 SVG，保留拓扑、直接散射支路、强迫与反馈的区分及观测标签', '在 180 mm 宽度检查 SVG、PNG 和 PDF 的字号、连线、重叠和色觉可辨性', '将移出的说明补入图注与来源表', '交付修订文件与摘要'],
        en: ['Re-plan the layout for 180 mm width with at least 8 pt lettering', 'Build the revised SVG, keeping topology, the direct branch, the forcing/feedback split and the observation tags', 'Render SVG/PNG/PDF and inspect at 180 mm (fonts, topology, collisions, colour-vision)', 'Update the caption and source table for the moved notes', 'Deliver the revised files and a summary'],
      },
    },
    url: 'https://www.wispaper.ai/app/agent/8f681472-691e-42da-bc4a-7adb4ab4ec01',
    // Original Literature Review request (14:01:44); the file includes the subsequent citation audit.
    copy: {
      zh: {
        name: '海洋云增亮', title: '海洋云增亮：文献综述与证据概览图',
        ask: '海盐颗粒如何影响云滴，进而影响云层和气候？请区分实测现象、模型结果和未决问题，也看看船迹等自然类比能说明什么。',
        reply: '综述和证据表沿这条链逐步比较：云滴响应有直接观测支持，云液水路径的变化方向仍有争议。31 项原始来源中，20 项读了全文，11 项仅有摘要。',
      },
      en: {
        name: 'Marine cloud brightening', title: 'Marine Cloud Brightening: Review and Overview Figure',
        ask: 'Trace the evidence from aerosol activation and droplet response to cloud adjustments and larger-scale effects. Distinguish observations from models and open questions. How far can ship tracks and other natural analogues take us?',
        reply: 'The review and evidence table trace each link. Droplet changes have direct observational support; even the sign of liquid-water-path adjustments is unsettled. Of 31 primary sources, 20 were read in full and 11 from abstracts.',
      },
    },
  },
];
