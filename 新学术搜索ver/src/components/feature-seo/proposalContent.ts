import type { Brand, FeatureContent, Locale } from './content';

const chinese: FeatureContent = {
  name: '国自然申请书',
  title: '用 AI 起草国自然申请书',
  description: '先确认科学问题，再写出各章一致、引用可查的正文。',
  methodHeading: '申请书里的内容怎样保证可靠？',
  benefits: [
    { title: '同一套论证', text: '各章都从你确认的科学问题与假设出发。' },
    { title: '引用可核验', text: '出版信息只取自权威记录，不凭记忆填写。' },
    { title: '不编造', text: '没提供的成果和数据写成占位，在 Word 里补。' },
  ],
  seoTitle: 'AI 写国自然申请书｜国家自然科学基金立项依据、研究内容与摘要 | WisPaper',
  seoDescription: '用 WisPaper 起草或修改国家自然科学基金申请书。根据科学问题、参考文献和前期结果组织立项依据、研究内容、研究基础与摘要。',
  cta: '开始起草申请书',
  placeholder: '写下科学问题，或粘贴你想修改的章节。',
  caseLabel: '手头哪些材料可以先用？',
  caseSubtitle: '每项材料记下出处，方便写作时引用。',
  caseSections: [
    { label: '科学问题', text: '研究什么对象？哪个现象还需要解释？' },
    { label: '文献依据', text: '哪篇论文支持你的判断？记下相关图表或段落。' },
    { label: '前期工作', text: '哪些结果已经取得？备好原始记录，另列准备开展的工作。' },
  ],
  fullCase: [],
  caseUrl: '',
  references: [],
  questions: [
    { question: '只有方向和几篇论文，可以开始吗？', answer: '可以。一两句话写下研究对象和问题，论文可直接上传。方向较宽时，会先给你 2–3 个聚焦方向选择。' },
    { question: '已经有初稿，可以只改一章吗？', answer: '先粘贴原文，点箭头后在「写作范围」选择「修改已有章节」，说明你想改哪里。如果只需要摘要与题目或调整篇幅，也可以单独选择。' },
    { question: '有些前期数据还没取得，怎样整理？', answer: '在「研究基础」里写已经取得的结果和出处。要采的数据、要做的实验和所需条件，可以列在「研究内容」的计划里。' },
  ],
};

const english: FeatureContent = {
  name: 'NSFC Proposal',
  title: 'Draft your NSFC proposal with AI',
  description: 'Confirm your research question, then draft consistent sections with verified references.',
  methodHeading: 'How does it keep the proposal reliable?',
  benefits: [
    { title: 'One argument', text: 'Every section follows the hypothesis you confirm.' },
    { title: 'Verified references', text: 'Details come only from authoritative records.' },
    { title: 'No invention', text: 'Missing results and data become placeholders.' },
  ],
  seoTitle: 'NSFC Grant Proposal Writing | Draft and Revise Research Sections | WisPaper',
  seoDescription: 'Draft or revise a National Natural Science Foundation of China proposal using your research question, papers and preliminary results. Work on a full proposal, a section or the abstract.',
  cta: 'Start my proposal',
  placeholder: 'Describe your research question or paste a section you want to revise.',
  caseLabel: 'What materials can you start with?',
  caseSubtitle: 'Record the source of each item so you can refer to it as you write.',
  caseSections: [
    { label: 'Research question', text: 'What are you studying, and which observation needs explaining?' },
    { label: 'Published evidence', text: 'Which paper supports your claim? Note the relevant figure or passage.' },
    { label: 'Preliminary work', text: 'Gather records of completed work and list the studies you still plan to run.' },
  ],
  fullCase: [],
  caseUrl: '',
  references: [],
  questions: [
    { question: 'Can I start with just an idea and a few papers?', answer: 'Yes. Describe your subject and problem in a sentence or two and upload papers. A broad direction gets two or three focused options to choose from.' },
    { question: 'Can I revise a single section?', answer: 'Paste your section and select the arrow. Choose “Revise a section” and describe the changes you want. You can also select a separate task to write your abstract and title or adjust the length.' },
    { question: 'How should I handle data I have yet to collect?', answer: 'Under preliminary work, describe the results you already have and where they are recorded. Put the data you still need to collect and the experiments you plan to run in the research plan.' },
  ],
};

const qiewen: FeatureContent = {
  ...chinese,
  description: '先确认科学问题，再写出各章一致、引用可查的正文。',
  seoTitle: 'AI 写国自然申请书｜国家自然科学基金标书起草与修改 | 切问学术',
  seoDescription: '用切问按科学问题组织国家自然科学基金申请书（国自然标书）。从已有章节、论文和前期工作开始，起草正文、修改立项依据、撰写摘要与题目或调整篇幅。注册即可免费试用。',
};

export function getProposalContent(brand: Brand, locale: Locale): FeatureContent {
  if (brand === 'qiewen') return qiewen;
  return locale === 'en' ? english : chinese;
}
