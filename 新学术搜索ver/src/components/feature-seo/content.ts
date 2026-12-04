import { getProposalContent } from './proposalContent'

export type Feature = 'paper-review' | 'literature-review' | 'idea-discovery' | 'nsfc-proposal'
export type Brand = 'wispaper' | 'qiewen'
export type Locale = 'zh' | 'en'

export type FeatureContent = {
  name: string
  title: string
  description: string
  methodHeading: string
  benefits: { title: string; text: string }[]
  seoTitle: string
  seoDescription: string
  cta: string
  placeholder: string
  caseLabel: string
  caseSubtitle: string
  caseSections: { label: string; text: string }[]
  fullCase: { title: string; text: string }[]
  caseUrl: string
  references: { label: string; url: string }[]
  questions: { question: string; answer: string }[]
}

// Gallery replays and research sources point to the original work for each example.
const hydrangeaReplay = 'https://www.wispaper.ai/app/agent/317b7d5f-f51d-4898-ae60-ab3a1a511b1d'
const cloudsReplay = 'https://www.wispaper.ai/app/agent/8f681472-691e-42da-bc4a-7adb4ab4ec01'
const forecastingReplay = 'https://www.wispaper.ai/app/agent/fb73c55c-6502-4251-8832-5f4d5e993708'
const cloudObservation = 'https://doi.org/10.1029/2019AV000111'
const cloudLimit = 'https://doi.org/10.1126/science.abd3980'
const forecastingPaper = 'https://arxiv.org/abs/2205.13504'
const forecastingCode = 'https://github.com/ywanglab/DLinear'

const forecastingReviewZh = {
  caseLabel: '比较预测能力时，两组模型看到了同样多的数据吗？',
  caseSubtitle: 'DLinear 与 Transformer 的时间序列预测实验',
  caseSections: [
    { label: '稿件依据', text: '做预测时，线性模型能看到过去 336 个时间点的数据，Transformer 模型能看到 96 个。' },
    { label: '评审意见', text: '一组模型看到了更长的历史。即使它预测得更准，也很难判断优势有多少来自模型本身。' },
    { label: '修改建议', text: '让两组模型看同样长的历史，预测同样远的未来，再并排列出误差。' },
  ],
  fullCase: [
    { title: '为什么要看附录？', text: '正文比较预测误差，附录 B.2 交代各组模型在预测前能看到多少历史数据。把结果和实验条件放在一起读，才看得出比较是否公平。' },
    { title: '另两张表能回答这个问题吗？', text: '评审最初引用了另两张表。再看原文，其中一张没有写明用了多长的历史，表中比较的线性模型也是另一种模型 Linear。这些数字还不足以说明 DLinear 在相同条件下表现如何。' },
    { title: '怎样补上这个比较？', text: '先看已有实验记录能否配成一组公平的比较，再决定是否补做实验。在表格里写明每组用了多少历史数据、预测多远，让读者能逐项核对。' },
  ],
  caseUrl: forecastingReplay,
  references: [{ label: 'DLinear 论文原文 · arXiv', url: forecastingPaper }, { label: '作者公开的实验代码', url: forecastingCode }],
}

const wisPaperZh: Record<Feature, FeatureContent> = {
  'nsfc-proposal': getProposalContent('wispaper', 'zh'),
  'paper-review': {
    name: '论文评审',
    title: 'AI 论文评审：投稿前先审一遍',
    description: '4 位 AI 审稿人独立审稿，每条意见都引用原文。',
    methodHeading: '这份评审报告为什么可以信？',
    benefits: [
      { title: '引用原文', text: '每条意见都引用稿件原文，并由程序核对。' },
      { title: '自动检查', text: '匿名泄露、数字不一致、LaTeX 格式由程序逐项查。' },
      { title: '不打分', text: '按问题严重程度和修改类型给出结论等级。' },
    ],
    seoTitle: 'AI 论文评审与 AI 审稿｜投稿前模拟同行评审 | WisPaper',
    seoDescription: '用 WisPaper 做投稿前 AI 论文评审：上传 PDF，获得按轻重排序、能回到原文核对的审稿意见和修改建议，也能起草审稿意见回复。注册即可免费试用。',
    cta: '开始论文预审',
    placeholder: '提供论文，并告诉我你最希望检查什么',
    ...forecastingReviewZh,
    questions: [
      { question: '开始评审需要准备什么？', answer: '上传 PDF 即可，也支持 LaTeX 源码和 arXiv 编号；LaTeX 的核对最准确。可以写下最想检查的问题，例如「图 2 能支持结论吗？」' },
      { question: '收到一条评审意见后，怎样判断要不要改？', answer: '先回到意见所指的段落、表格或附录，核对它引用的设置。再判断补充说明是否足够，还是确实需要重做比较。' },
      { question: '这份报告和期刊的审稿意见是什么关系？', answer: '这是给作者的 AI 模拟评审。作者可以在投稿前据此自查，正式审稿意见和录用决定由期刊或会议作出。' },
    ],
  },
  'literature-review': {
    name: '文献综述',
    title: 'AI 文献综述：每一篇文献都真实可查',
    description: '文献与引用信息近乎零幻觉。按子方向查找关键文献，点开引用即可核对原文。',
    methodHeading: '这份综述的引用为什么可以信？',
    benefits: [
      { title: '只引用检索结果', text: '参考文献由检索记录生成，不手写作者和 DOI。' },
      { title: '证据笔记', text: '每篇论文注明依据全文还是仅摘要。' },
      { title: '有观点', text: '先提出判断，再说明论文在哪里有分歧。' },
    ],
    seoTitle: 'AI 文献综述工具｜真实文献，引用一键可查 | WisPaper',
    seoDescription: '用 WisPaper 写文献综述：每篇文献和引用信息都来自真实检索，近乎零幻觉，可一键直达原刊；自动拆解子方向检索，遇到无权限文献自动找替代。注册即可免费试用。',
    cta: '生成文献综述',
    placeholder: '你想梳理哪个领域、哪段时间的研究？',
    caseLabel: '海上的云变亮了，这一带就会降温吗？',
    caseSubtitle: '海洋云增亮研究',
    caseSections: [
      { label: '卫星看到了什么', text: '在东南大西洋的一条航线上，卫星观测到低云反射了更多阳光。' },
      { label: '为什么还要继续观察', text: '几小时到几天后，云里有多少水、云盖住多大面积，都可能发生变化，影响它反射的阳光。' },
      { label: '综述结论', text: '局部的云确实会变亮；能降温多少，还要看持续多久、覆盖多大。' },
    ],
    fullCase: [
      { title: '海上的云为什么会变亮？', text: '如果一片云所含的水一样多，分散成更多、更小的水滴，就能把更多阳光反射回去。研究者想知道，这样的变化最终会怎样影响当地气温。' },
      { title: '看到云变亮，为什么还算不出当地会降温多少？', text: '一项卫星研究发现，航线附近的云反射了更多阳光。另一项研究发现，如果根据船只在云中留下的短暂亮带来估算长期降温，可能会高估降温幅度。' },
      { title: '引用这些结果时该写清什么？', text: '写下观测发生在哪里、持续了多久，再说明论文测量的是云的亮度还是地面气温。这份综述核对了原文，也据此修改了部分数字和它们适用的范围。' },
    ],
    caseUrl: cloudsReplay,
    references: [{ label: '对照论文 · Diamond 等（2020）', url: cloudObservation }, { label: '对照论文 · Glassmeier 等（2021）', url: cloudLimit }],
    questions: [
      { question: '可以怎样限定综述范围？', answer: '给出研究问题、起止年份和想覆盖的子方向，还可以说明篇幅、预期文献数量与希望读到的细致程度。' },
      { question: '原来的 AI Survey 在哪里？', answer: '输入主题并点箭头，下一步选择「快速综述」就是 AI Survey。' },
      { question: '写进自己的论文前，怎样核查引用？', answer: '从参考论文开始，找到与结论对应的原文、图表或实验条件。尤其要核对预印本与正式版本，以及其中的限制条件。' },
    ],
  },
  'idea-discovery': {
    name: '灵感发现',
    title: '用 AI 找到值得研究的科研选题',
    description: 'AI 一次问你一个关键问题，帮你把想法变成研究计划。',
    methodHeading: '这场对话怎样推进？',
    benefits: [
      { title: '一次一个问题', text: '只问最关键的那一个，例如：你说的“有效”指什么？' },
      { title: '用文献检验', text: '找来观点相反的论文，请你判断谁对。' },
      { title: '想法是你的', text: '不替你给答案，帮你把直觉说清楚。' },
    ],
    seoTitle: 'AI 科研选题与灵感发现｜从研究方向到研究问题 | WisPaper',
    seoDescription: '用 WisPaper 做 AI 科研选题：把研究兴趣变成具体的研究问题，看看相关论文已经回答了什么，再根据手头的数据和设备设计第一步验证。注册即可免费试用。',
    cta: '探索研究方向',
    placeholder: '最近什么现象，或哪篇论文，引起了你的兴趣？',
    caseLabel: '绣球的萼片为什么会变蓝？',
    caseSubtitle: '化学 · 绣球花色素研究计划',
    caseSections: [
      { label: '研究起点', text: '研究者想了解铝和辅助色素各自在绣球显蓝过程中起什么作用。' },
      { label: '收窄后的问题', text: '加入辅助色素，是让更多色素起初显蓝，还是让蓝色保持得更久？' },
      { label: '验证思路', text: '在酸碱度相同的两组溶液中，只给一组加入辅助色素。用光谱仪记录两组起初的颜色和之后褪色的速度。' },
    ],
    fullCase: [
      { title: '区分颜色形成与保持', text: '绣球上像花瓣一样的蓝色部分是萼片。研究者想知道，辅助色素会让更多色素一开始就呈蓝色，还是让已经显出的蓝色保持更久？这需要分别观察最初的颜色和之后的褪色情况。' },
      { title: '用手头的仪器做对照', text: '研究者计划配两组含色素和铝的溶液，只在其中一组加入辅助色素。让两组的酸碱度等条件尽量相同，用光谱仪记录最初的颜色，再定时测量各自褪色的速度。' },
      { title: '界定光谱能说明什么', text: '如果一组褪色更慢，说明蓝色在这组条件下保持得更久。色素分子本身是否完好，还要另外测量。' },
    ],
    caseUrl: hydrangeaReplay,
    references: [],
    questions: [
      { question: '只有一个模糊兴趣，也能开始吗？', answer: '可以从一个现象、一个困惑或刚读完的论文开始。补充你关心的人群、使用场景或实验限制，有助于更快形成具体问题。' },
      { question: '如何知道这个选题值得继续？', answer: '先检查相关论文已经回答了什么，再看尚未解决的问题是否能用你拥有的数据、样本或设备检验。绣球案例把它落实为可随时间追踪的颜色变化。' },
      { question: '可以带走什么继续和导师讨论？', answer: '一份研究与实验计划，包括核心想法、实验目标、资源、评估方案、风险和工作量，可以直接带去和导师讨论。' },
    ],
  },
}

const wisPaperEn: Record<Feature, FeatureContent> = {
  'nsfc-proposal': getProposalContent('wispaper', 'en'),
  'paper-review': {
    name: 'Paper Review',
    title: 'AI paper review before you submit',
    description: 'Four independent AI reviewers. Every finding quotes your paper.',
    methodHeading: 'Why can you trust the review?',
    benefits: [
      { title: 'Verified quotes', text: 'Every finding quotes your paper and is checked by script.' },
      { title: 'Automated checks', text: 'Anonymity leaks, number mismatches and LaTeX lint.' },
      { title: 'No score', text: 'A verdict from severity and fix type.' },
    ],
    seoTitle: 'AI Paper Review: Pre-Submission Peer Review Feedback | WisPaper',
    seoDescription: 'Get an AI peer review of your manuscript before you submit. WisPaper ranks comments by importance, ties each one to your manuscript and suggests revisions. It can also draft a rebuttal. Free to try.',
    cta: 'Start a pre-submission review',
    placeholder: 'Add your paper and tell us what you want reviewed',
    caseLabel: 'Did both groups of models get the same amount of data?',
    caseSubtitle: 'A time-series forecasting study comparing DLinear and Transformers',
    caseSections: [
      { label: 'What the paper says', text: 'The linear models saw 336 past time steps before making a forecast. The Transformers saw 96.' },
      { label: 'Review comment', text: 'One group saw more history. That makes it hard to tell how much of any advantage comes from the model itself.' },
      { label: 'Suggested revision', text: 'Give both groups the same history and horizon, then compare errors side by side.' },
    ],
    fullCase: [
      { title: 'Why read the appendix?', text: 'The main table gives the forecasting errors. Appendix B.2 explains how much past data each model saw. You need both pieces of information to judge whether the comparison was fair.' },
      { title: 'Do the other tables settle the question?', text: 'The reviewer initially cited two other tables. One omitted the amount of history used, and the linear model in that comparison was a different model called Linear. Those figures leave the performance of DLinear under equal conditions open.' },
      { title: 'How could the authors answer it?', text: 'First check existing runs for results under the same conditions. If any are missing, run those comparisons. List how much history each model saw and how far ahead it predicted alongside the error for each run.' },
    ],
    caseUrl: forecastingReplay,
    references: [{ label: 'Original DLinear paper · arXiv', url: forecastingPaper }, { label: 'Experiment code from the authors', url: forecastingCode }],
    questions: [
      { question: 'What should I provide for a review?', answer: 'A PDF is enough; LaTeX source and arXiv ids also work, and LaTeX gives the most accurate checks. Add a question such as “Does Figure 2 support the conclusion?”' },
      { question: 'How do I decide whether to act on a comment?', answer: 'Follow the comment back to the cited passage, figure, or appendix. Check the underlying assumption and decide whether clearer wording, an additional comparison, or new evidence would address it.' },
      { question: 'Does this count as formal peer review?', answer: 'WisPaper provides an AI simulation for authors preparing a manuscript. Journals and conferences manage their own reviewers and publication decisions.' },
    ],
  },
  'literature-review': {
    name: 'Literature Review',
    title: 'AI literature reviews where every paper is real',
    description: 'Near-zero hallucinations in references and citation details. Follow citations to the source and find key papers across subtopics.',
    methodHeading: 'Why can you trust the citations?',
    benefits: [
      { title: 'Search-only citations', text: 'References come from search records, never typed by the model.' },
      { title: 'Evidence notes', text: 'Each paper is marked full text or abstract only.' },
      { title: 'A clear view', text: 'A thesis about the field, and where papers disagree.' },
    ],
    seoTitle: 'AI Literature Review Tool with Real Citations | WisPaper',
    seoDescription: 'Write a literature review with WisPaper. Every paper and citation detail comes from real search results, with near-zero hallucinations in references and links to the original papers.',
    cta: 'Generate a literature review',
    placeholder: 'Which research question or period should the review cover?',
    caseLabel: 'If clouds over the ocean get brighter, will the region cool?',
    caseSubtitle: 'Marine cloud brightening research',
    caseSections: [
      { label: 'What satellites saw', text: 'Low clouds along a shipping route in the southeast Atlantic reflected more sunlight.' },
      { label: 'What can change later', text: 'Over hours or days, the amount of water in the clouds and the area they cover can change. Both affect how much sunlight they reflect.' },
      { label: 'What the review found', text: 'Local brightening is real; regional cooling depends on how long and how far it lasts.' },
    ],
    fullCase: [
      { title: 'Why might a cloud get brighter?', text: 'If a cloud holds the same amount of water, spreading it among more, smaller droplets can make the cloud reflect more sunlight. The researcher wanted to know how that change might affect temperatures in the region.' },
      { title: 'What can brighter clouds tell us about cooling?', text: 'One satellite study found that clouds along a shipping route reflected more sunlight. Another study showed why estimates based on the brief, bright trails that ships leave in clouds can overstate how much cooling to expect over time.' },
      { title: 'What should you include when citing a result?', text: 'Give the location and duration of the observation. Check whether the paper measured cloud brightness or surface temperature. Checking the original papers led to revisions in some of the figures quoted in the review and in the conditions they apply to.' },
    ],
    caseUrl: cloudsReplay,
    references: [{ label: 'Related paper · Diamond et al. (2020)', url: cloudObservation }, { label: 'Related paper · Glassmeier et al. (2021)', url: cloudLimit }],
    questions: [
      { question: 'How can I set the scope of a review?', answer: 'Describe the research question, years, and subtopics you care about. You can also specify a target length, approximate number of papers, and how closely the methods should be examined.' },
      { question: 'Where can I find AI Survey?', answer: 'Enter your topic, select the arrow and choose Quick review. That is AI Survey.' },
      { question: 'How should I verify a citation?', answer: 'Open the original paper and check the passage, figure, or experiment that supports the claim. Pay attention to the version of the paper and the conditions under which the result was obtained.' },
    ],
  },
  'idea-discovery': {
    name: 'Idea Discovery',
    title: 'Turn research ideas into a question you can test',
    description: 'One sharp question at a time, from a vague idea to a research plan.',
    methodHeading: 'How does the conversation work?',
    benefits: [
      { title: 'One question at a time', text: 'Only the one that matters, such as: what do you mean by "works"?' },
      { title: 'Tested by literature', text: 'Papers with opposing views for you to weigh.' },
      { title: 'Your idea', text: 'Help putting your intuition into words, not an answer.' },
    ],
    seoTitle: 'Discover Research Ideas and Find Research Questions with AI | WisPaper',
    seoDescription: 'Explore research ideas with WisPaper. Start from an observation, compare it with published studies, and plan a first test. Follow a researcher investigating blue hydrangeas.',
    cta: 'Explore research ideas',
    placeholder: 'What observation, paper, or open question interests you?',
    caseLabel: 'What turns hydrangea sepals blue?',
    caseSubtitle: 'Chemistry · Hydrangea pigment study plan',
    caseSections: [
      { label: 'Starting point', text: 'The researcher wanted to understand how aluminium and a copigment contribute to blue colour in hydrangeas.' },
      { label: 'A narrower question', text: 'Does a copigment make more pigment appear blue at the start, or does it help the blue colour last longer?' },
      { label: 'Proposed test', text: 'Add the extra pigment to just one of two solutions at the same acidity. Measure the colour of both at the start and track how quickly they fade.' },
    ],
    fullCase: [
      { title: 'How does the blue colour change over time?', text: 'The blue, petal-like parts of a hydrangea are its sepals. The researcher wanted to know whether a second pigment helps more of the first pigment turn blue or helps it stay blue longer. Those possibilities call for different measurements.' },
      { title: 'Compare two solutions', text: 'The researcher planned two solutions containing pigment and aluminium, with an extra pigment added to just one. With acidity and other conditions matched, a spectrometer could track the starting colour of each solution and how quickly it fades.' },
      { title: 'What would slower fading tell us?', text: 'If one solution faded more slowly, its blue colour would have lasted longer under those conditions. Checking whether its pigment molecules were still intact would take a separate measurement.' },
    ],
    caseUrl: hydrangeaReplay,
    references: [],
    questions: [
      { question: 'Can I start with a broad interest?', answer: 'Yes. Describe an observation, a paper that surprised you, or a problem you keep running into. Your population, setting, available data, and practical constraints help narrow the conversation.' },
      { question: 'How can I judge whether an idea is worth pursuing?', answer: 'Look at what prior work already explains, identify the missing evidence, and ask what your own data or study design could contribute. In the hydrangea case, the team chose a change in colour that they could track over time.' },
      { question: 'What can I take to a supervisor?', answer: 'A research and experiment plan covering the idea, goals, resources, evaluation, risks and effort, ready to discuss with your supervisor.' },
    ],
  },
}

const qieWenZh: Record<Feature, FeatureContent> = {
  'nsfc-proposal': getProposalContent('qiewen', 'zh'),
  'paper-review': {
    name: '论文评审',
    title: 'AI 论文评审：投稿前先审一遍',
    description: '4 位 AI 审稿人独立审稿，每条意见都引用原文。',
    methodHeading: '这份评审报告为什么可以信？',
    benefits: [
      { title: '引用原文', text: '每条意见都引用稿件原文，并由程序核对。' },
      { title: '自动检查', text: '匿名泄露、数字不一致、LaTeX 格式由程序逐项查。' },
      { title: '不打分', text: '按问题严重程度和修改类型给出结论等级。' },
    ],
    seoTitle: 'AI 审稿与论文评审｜投稿前模拟同行评审 | 切问学术',
    seoDescription: '用切问学术做投稿前 AI 论文评审：上传 PDF，获得按轻重排序、能回到原文核对的审稿意见和修改建议，也能起草审稿意见回复。注册即可免费试用。',
    cta: '开始论文预审',
    placeholder: '提供待评审稿件，写下最想检查的问题',
    ...forecastingReviewZh,
    questions: [
      { question: '初稿可以做论文评审吗？', answer: '可以说明当前是初稿、投稿稿还是返修稿，并指出最想检查的部分。初稿可先看论证结构与方法，接近投稿的版本可以进一步核对图表和实验条件。' },
      { question: '能只看我担心的一项实验吗？', answer: '可以。写下对应的章节或图表，以及你拿不准的问题。例如「图 2 比较了两种方法，这组实验足以说明哪种更好吗？」' },
      { question: '如何使用这份模拟评审报告？', answer: '逐条核对报告指出的位置，再决定改写表述、补充分析或安排新实验。正式评审和录用结果由目标期刊或会议决定。' },
    ],
  },
  'literature-review': {
    name: '文献综述',
    title: 'AI 文献综述：每一篇文献都真实可查',
    description: '文献与引用信息近乎零幻觉。按子方向查找关键文献，点开引用即可核对原文。',
    methodHeading: '这份综述的引用为什么可以信？',
    benefits: [
      { title: '只引用检索结果', text: '参考文献由检索记录生成，不手写作者和 DOI。' },
      { title: '证据笔记', text: '每篇论文注明依据全文还是仅摘要。' },
      { title: '有观点', text: '先提出判断，再说明论文在哪里有分歧。' },
    ],
    seoTitle: 'AI 文献综述工具｜真实文献，引用一键可查 | 切问学术',
    seoDescription: '用切问写文献综述：每篇文献和引用信息都来自真实检索，近乎零幻觉，可一键直达原刊；自动拆解子方向检索，遇到无权限文献自动找替代。注册即可免费试用。',
    cta: '生成文献综述',
    placeholder: '输入综述主题、时间范围或关注的方法',
    caseLabel: '让一种语言模型教另一种，怎样找到做过类似实验的论文？',
    caseSubtitle: '语言模型训练 · 在策略蒸馏',
    caseSections: [
      { label: '研究者想找哪种实验', text: '例如，让 Qwen 自己写回答，再用 GPT 的反馈来学习。研究者想知道，哪些论文试过这样跨系列的搭配。' },
      { label: '读一篇代表论文', text: '在 GKD 这项研究里，学生模型可以用自己写的回答来训练，教师模型会给出反馈。具体用了哪两个模型，要看论文里的实验设置。' },
      { label: '筛选依据', text: '先看训练时是谁写的回答，再看是谁给反馈。这样才能从一组都在讲「蒸馏」的论文里找到合适的实验。' },
    ],
    fullCase: [
      { title: '想从这些论文里找出什么？', text: '研究者起初想了解在策略蒸馏的新进展，后来把范围缩小到两种不同系列的模型，想看看哪些实验可以参考。' },
      { title: '怎样判断一篇论文是不是自己要找的？', text: '案例里有一张代表论文对照表。可以先从表中挑一篇，再打开原文，核对它怎样训练模型，以及实验实际用到了哪些模型。' },
      { title: '哪些结果可以放在一起比较？', text: '阅读时记下谁生成训练用的回答，谁给反馈，以及论文用什么任务检验学习效果。条件相近的研究更便于比较。' },
    ],
    caseUrl: 'https://qiewenpaper.com/app/agent/3f001d71-68ac-4613-9903-ba71705828ed',
    references: [{ label: '查看案例中的论文对照表', url: 'https://qiewenpaper.com/app/agent/3f001d71-68ac-4613-9903-ba71705828ed' }, { label: '对照论文 · Agarwal 等（GKD）', url: 'https://arxiv.org/abs/2306.13649' }],
    questions: [
      { question: '以前用的 AI Survey 现在从哪里进入？', answer: '输入开题方向并点箭头，下一步选择「快速综述」就是 AI Survey。' },
      { question: '能限制综述的年份、篇幅和阅读深度吗？', answer: '可以在任务里指定起止年份、篇幅、希望覆盖的文献数量和细读重点，还可以注明要不要保留更早的奠基性论文。' },
      { question: '如何把综述用于自己的论文？', answer: '先用综述确定章节和阅读顺序，再打开原论文核对方法、数字和适用范围。准备引用的结论应以你实际阅读的原文为依据。' },
    ],
  },
  'idea-discovery': {
    name: '灵感发现',
    title: '用 AI 找到值得研究的科研选题',
    description: 'AI 一次问你一个关键问题，帮你把想法变成研究计划。',
    methodHeading: '这场对话怎样推进？',
    benefits: [
      { title: '一次一个问题', text: '只问最关键的那一个，例如：你说的“有效”指什么？' },
      { title: '用文献检验', text: '找来观点相反的论文，请你判断谁对。' },
      { title: '想法是你的', text: '不替你给答案，帮你把直觉说清楚。' },
    ],
    seoTitle: 'AI 科研选题与研究灵感发现｜开题方向探索 | 切问学术',
    seoDescription: '用切问做 AI 科研选题：把开题方向、手头的数据或一个困惑告诉切问，结合相关论文找到值得研究的问题和第一步验证思路。注册即可免费试用。',
    cta: '探索研究方向',
    placeholder: '说说你的研究方向、手头材料或最近的困惑',
    caseLabel: '故障样本少，怎样识别现场设备的故障？',
    caseSubtitle: '机械工程 · 工业设备故障诊断研究计划',
    caseSections: [
      { label: '现场观察', text: '实验室里分得清的故障，到了现场转速一变就容易认错。' },
      { label: '收窄后的问题', text: '考虑转速对振动的影响后，少量现场记录能分清易混的故障吗？' },
      { label: '验证思路', text: '先校正转速变化造成的频率偏移，再分开混在一起的振动信号。用已知故障的记录检查，看看认错的次数有没有减少。' },
    ],
    fullCase: [
      { title: '找到最棘手的现场条件', text: '关键设备很少出故障，能确定故障原因的记录也少。实验室可以控制转速和负载，现场却会不断变化，相邻设备的振动还会混在一起。' },
      { title: '找出哪些故障容易认错', text: '研究者决定先看模型已发现异常、却认错故障类型的情况。设备转速改变时，振动频率也会变。两种故障的信号有时会重叠，较弱的信号还可能被噪声盖住。' },
      { title: '用现场记录检验想法', text: '研究者打算先根据设备参数和转速校正振动频率，再分开重叠的信号，让微弱的故障迹象更容易识别。接下来可以用已有的故障记录比较处理前后的识别效果。' },
    ],
    caseUrl: 'https://qiewenpaper.com/app/agent/7a75c20c-a673-44ac-bde2-ecf4da142216',
    references: [],
    questions: [
      { question: '还没有明确题目，可以从哪里开始？', answer: '描述一个你反复遇到的现象。告诉切问你能拿到什么数据、做哪些实验、最难解决的是什么，这些条件会让对话更快聚焦。' },
      { question: '已经读过一篇很相关的论文，能围绕它继续吗？', answer: '可以把论文和你关心的具体问题作为起点，例如某种方法在你的材料或样本上是否仍然适用，再寻找相关研究与可验证的差异。' },
      { question: '怎样从研究假设走到开题讨论？', answer: '写下你对现象的解释、支持它的证据，以及准备怎样试一试。和导师讨论时，可以先确定要比较的两组条件和还缺哪些数据。' },
    ],
  },
}

export function getContent(feature: Feature, brand: Brand, locale: Locale): FeatureContent {
  if (brand === 'qiewen') return qieWenZh[feature]
  return locale === 'en' ? wisPaperEn[feature] : wisPaperZh[feature]
}
