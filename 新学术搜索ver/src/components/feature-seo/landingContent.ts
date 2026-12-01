import type { Brand, Feature, Locale } from './content'

// Sections added around the hero and case: chips, output preview, steps, audiences and comparison.
// Feature claims follow the four Agent skills (academic-literature, idea-dialogue, peer-reviewer, nsfc-proposal).
// Copy is kept to one short line per item so the page can be scanned; FAQ answers carry the detail.
// Chinese copy is shared by WisPaper and 切问; only the brand name changes.

export type Chip = { label: string; topic?: string; scope?: string }
export type PreviewRow = { tag: string; tone?: 'major' | 'minor' | 'done' | 'doing' | 'todo' | 'plain'; title: string; text: string; note?: string }
export type LandingCopy = {
  eyebrow: string
  examplesLabel: string
  chips: Chip[]
  trust: string[]
  output: {
    heading: string
    intro: string
    previewTitle: string
    previewMeta: string
    rows: PreviewRow[]
    previewNote: string
    points: { title: string; text: string }[]
  }
  stepsHeading: string
  steps: { title: string; text: string }[]
  audienceHeading: string
  audiences: { title: string; text: string }[]
  compareHeading: string
  compare: { label: string; ours: string; generic: string }[]
  questions: { question: string; answer: string }[]
  ctaHeading: string
  ctaText: string
  ctaLabel: string
}

export const brandName = (brand: Brand) => brand === 'qiewen' ? '切问学术' : 'WisPaper'
const shortName = (brand: Brand) => brand === 'qiewen' ? '切问' : 'WisPaper'

function zh(feature: Feature, brand: Brand): LandingCopy {
  const B = shortName(brand)
  const full = brandName(brand)
  const about = {
    question: full + '是什么？',
    answer: full + '是面向科研人员的 AI 科研 Agent，提供学术搜索、灵感发现、文献综述、论文评审等功能。论文只从检索结果中引用。',
  }
  const cost = (name: string) => ({
    question: name + '需要付费吗？',
    answer: '注册即可免费试用，具体额度以工作空间中的显示为准。',
  })
  const compareHeading = '和通用 AI 聊天工具有什么不同？'
  switch (feature) {
    case 'idea-discovery': return {
      eyebrow: '灵感发现 · AI 科研选题',
      examplesLabel: '试试',
      chips: [
        { label: '方法到现场就失灵', topic: '我用的方法在实验室数据上效果很好，换到真实场景就明显变差。我想弄清原因，并找到一个可以研究的问题。' },
        { label: '想接着一篇论文做', topic: '我刚读完一篇论文，想在它的基础上找一个还没有被回答、而我能做的问题。' },
        { label: '想法还很模糊', topic: '我有一个模糊的研究想法，但还说不清它到底要解决什么问题，也不知道下一步该怎么做。' },
      ],
      trust: ['免费试用', '一次只问一个问题', '产出研究计划'],
      output: {
        heading: '你会得到一份研究与实验计划',
        intro: '记录你在对话中想清楚的核心想法，并写明怎样去做。',
        previewTitle: '研究与实验计划（示例）',
        previewMeta: '共 10 节',
        rows: [
          { tag: '核心想法', tone: 'plain', title: '树荫的降温效果会随街道朝向变化吗？', text: '多数研究只测气温，没测体感温度。' },
          { tag: '实验目标', tone: 'doing', title: '比较两种朝向街道的降温差值', text: '同一时段测量树荫内外的黑球温度。' },
          { tag: '资源', tone: 'todo', title: '黑球温度计、6 条街道', text: '对话中提到的设备和场地都记在这里。' },
          { tag: '风险', tone: 'major', title: '阴雨天导致样本不足', text: '预留备选测量日。' },
        ],
        previewNote: '示例内容',
        points: [
          { title: '核心想法', text: '你自己说出的 insight' },
          { title: '实验目标与资源', text: '验证什么、需要什么' },
          { title: '步骤与评估方案', text: '先做什么、怎样判断' },
          { title: '风险与工作量', text: '可能卡在哪、要多久' },
        ],
      },
      stepsHeading: '怎么用',
      steps: [
        { title: '说出困惑', text: '一个现象、一篇论文或一个模糊想法' },
        { title: '一问一答', text: '用相关论文检验你的直觉' },
        { title: '拿到计划', text: '可继续修改，再决定是否实验' },
      ],
      audienceHeading: '适合谁',
      audiences: [
        { title: '准备开题', text: '有方向，还没有具体问题' },
        { title: '读论文有疑问', text: '想弄清结论背后的问题' },
        { title: '准备申请基金', text: '先把科学问题想清楚' },
      ],
      compareHeading,
      compare: [
        { label: '对话', ours: '一次问一个关键问题', generic: '一次抛出十个笼统 idea' },
        { label: '文献', ours: '用相反观点检验你的直觉', generic: '很少引用真实论文' },
        { label: '结果', ours: '可执行的研究计划', generic: '停留在点子层面' },
      ],
      questions: [
        { question: '找到很相近的论文怎么办？', answer: B + ' 会直接告诉你，并追问你们的差别在哪里。这个差别往往就是值得研究的地方。' },
        about, cost('灵感发现'),
      ],
      ctaHeading: '从一个困惑开始',
      ctaText: '说说最近一直在想的问题。',
      ctaLabel: '开始探索选题',
    }
    case 'literature-review': return {
      eyebrow: '文献综述 · AI Survey',
      examplesLabel: '试试',
      chips: [
        { label: '大模型幻觉检测', topic: '梳理近五年大语言模型幻觉检测的研究，比较主要方法、评测数据集和结论。' },
        { label: '肠道菌群与抑郁症', topic: '综述肠道菌群与抑郁症关系的研究，区分动物实验、观察性研究和临床试验的证据。' },
        { label: '有没有人做过', topic: '帮我看看有没有人做过用检索增强方法生成代码的研究，列出最接近的几项工作，并说明它们和我的想法有什么不同。' },
      ],
      trust: ['免费试用', '几分钟出稿', '引用来自真实检索'],
      output: {
        heading: '你会得到一篇有观点的综述',
        intro: '按研究路线和分歧组织，而不是逐篇摘要堆砌。',
        previewTitle: '文献综述（示例）',
        previewMeta: '快速综述 · 附分类图',
        rows: [
          { tag: '观点', tone: 'plain', title: '检测方法正转向“生成时校验”', text: '早期多在生成后判断 [1][2]，近两年更多边生成边核对 [4–6]。' },
          { tag: '分歧', tone: 'plain', title: '[2] 与 [5] 为什么结论不同', text: '评测数据集和“幻觉”的定义不同。' },
          { tag: '分类图', tone: 'doing', title: '研究路线一览', text: '每个分支标注代表论文。' },
          { tag: '证据', tone: 'done', title: '每篇论文一份证据笔记', text: '注明依据全文还是仅摘要。' },
        ],
        previewNote: '示例内容',
        points: [
          { title: '快速综述 · AI Survey', text: '只读摘要，几分钟出稿' },
          { title: '深度综述', text: '按子问题检索，可读全文' },
          { title: '3 篇到 20 篇以上', text: '从查新到领域综述' },
        ],
      },
      stepsHeading: '怎么用',
      steps: [
        { title: '输入主题', text: '可注明年份、方向或篇幅' },
        { title: '选择模式', text: '快速综述或深度综述' },
        { title: '阅读核对', text: '点开引用即可看原论文' },
      ],
      audienceHeading: '适合谁',
      audiences: [
        { title: '写开题报告', text: '快速了解研究现状' },
        { title: '写相关工作', text: '找到自己工作的位置' },
        { title: '判断有没有人做过', text: '投入之前先查新' },
      ],
      compareHeading,
      compare: [
        { label: '参考文献', ours: '由检索记录自动生成', generic: '可能编造查不到的文献' },
        { label: '写法', ours: '有观点的综合', generic: '逐篇复述摘要' },
        { label: '核对', ours: '每篇有证据笔记', generic: '说不清结论出处' },
      ],
      questions: [
        { question: '快速综述和深度综述有什么区别？', answer: '快速综述只读摘要，几分钟给出简短综述和分类图。深度综述按子问题检索、可精读全文，耗时更长。' },
        { question: '只想查查有没有人做过，可以吗？', answer: '可以。写下你的想法，' + B + ' 会找出最接近的几项工作并说明差别。' },
        about, cost('文献综述'),
      ],
      ctaHeading: '写下你的综述主题',
      ctaText: '几分钟后拿到第一版综述。',
      ctaLabel: '生成文献综述',
    }
    case 'paper-review': return {
      eyebrow: '论文评审 · AI 审稿',
      examplesLabel: '评审方式',
      chips: [
        { label: '完整评审', scope: 'full' },
        { label: '快速评审', scope: 'quick' },
        { label: '起草审稿回复', scope: 'rebuttal' },
      ],
      trust: ['免费试用', 'NeurIPS · ICML · ICLR 等会议', '意见引用原文'],
      output: {
        heading: '你会得到一份评审报告和修改任务表',
        intro: '不打分，按核实后的问题给出结论等级。',
        previewTitle: '评审报告（示例）',
        previewMeta: '结论：需要补实验',
        rows: [
          { tag: 'MAJOR', tone: 'major', note: '补实验', title: '两组模型的输入长度不一致', text: '附录 B.2：336 步对 96 步。' },
          { tag: 'MAJOR', tone: 'major', note: '改文字', title: '表 3 未说明运行次数', text: '请补充种子数和方差。' },
          { tag: 'MINOR', tone: 'minor', note: '改文字', title: '图 2 坐标轴缺单位', text: '补充单位和数据来源。' },
        ],
        previewNote: '第一条来自下方真实案例',
        points: [
          { title: '完整评审', text: '4 位审稿人 + 查新，约 20 分钟' },
          { title: '快速评审', text: '找出最严重的 5 个问题，约 10 分钟' },
          { title: '专项评审', text: '只看实验，或只看写作与图表' },
          { title: '审稿之后', text: '起草 rebuttal，或复查修改稿' },
        ],
      },
      stepsHeading: '怎么用',
      steps: [
        { title: '上传稿件', text: 'PDF，也支持 LaTeX 和 arXiv' },
        { title: '选择方式', text: '完整、快速、专项或审稿之后' },
        { title: '按表修改', text: '先改阻断性问题和补实验' },
      ],
      audienceHeading: '适合谁',
      audiences: [
        { title: '投会议之前', text: '按会议审稿标准自查' },
        { title: '收到审稿意见', text: '起草回复或复查修改稿' },
        { title: '双盲投稿', text: '检查是否泄露作者身份' },
      ],
      compareHeading,
      compare: [
        { label: '依据', ours: '引用原文并经程序核对', generic: '常把附录里有的说成“没写”' },
        { label: '评分', ours: '按问题给结论等级', generic: '给出没有依据的分数' },
        { label: '查新', ours: '只引用检索到的论文', generic: '可能列出不存在的工作' },
      ],
      questions: [
        { question: '适用于哪些论文？', answer: '目前按 NeurIPS、ICML、ICLR、ACL/ARR、CVPR、AAAI、COLM 等会议的标准评审。投其他会议或期刊时，开始时注明即可。' },
        { question: '会给论文打分吗？', answer: '不打分。报告给出四档结论之一：存在阻断性问题、需要补实验、需要改文字或补分析、可以投稿。' },
        about, cost('论文评审'),
      ],
      ctaHeading: '投稿前，先让 AI 审一遍',
      ctaText: '上传稿件，拿到可核对的评审报告。',
      ctaLabel: '开始论文预审',
    }
    case 'nsfc-proposal': return {
      eyebrow: '国自然申请书 · 国家自然科学基金',
      examplesLabel: '写作任务',
      chips: [
        { label: '起草正文', scope: 'draft' },
        { label: '修改一章', scope: 'chapter' },
        { label: '摘要与题目', scope: 'abstract' },
      ],
      trust: ['免费试用', '青年基金 · 面上项目', '交付 Word'],
      output: {
        heading: '你会得到一份各章一致的申请书正文',
        intro: '先确认科学问题与假设，再据此写各章。',
        previewTitle: '申请书正文（示例）',
        previewMeta: '青年科学基金 · Word',
        rows: [
          { tag: '已确认', tone: 'done', title: '科学问题与假设', text: '各章都围绕它展开。' },
          { tag: '已起草', tone: 'done', title: '立项依据', text: '引用 12 篇，出版信息已核对。' },
          { tag: '已起草', tone: 'doing', title: '研究内容与年度计划', text: '每个问题写明比较对象和指标。' },
          { tag: '待补充', tone: 'todo', title: '研究基础', text: '未提供的成果留出占位，不编造。' },
        ],
        previewNote: '示例内容',
        points: [
          { title: '写整份或几章', text: '立项依据、研究内容、研究基础等' },
          { title: '只改一章', text: '其余部分保持不变' },
          { title: '摘要与题目', text: '中英文摘要，或中译英' },
          { title: '篇幅对齐', text: '扩写或压缩到要求之内' },
        ],
      },
      stepsHeading: '怎么用',
      steps: [
        { title: '说明方向', text: '项目类型和想解决的问题' },
        { title: '确认论证', text: '确认科学问题与假设' },
        { title: '分章写作', text: '检查一致后交付 Word' },
      ],
      audienceHeading: '适合谁',
      audiences: [
        { title: '第一次申请', text: '不确定各章写什么' },
        { title: '已有初稿', text: '立项依据需要加强' },
        { title: '临近截止', text: '压缩到篇幅要求之内' },
      ],
      compareHeading,
      compare: [
        { label: '论证', ours: '各章围绕同一套假设', generic: '前后说法容易对不上' },
        { label: '文献', ours: '检索并核对出版信息', generic: '可能编造文献' },
        { label: '前期材料', ours: '缺的写占位，不编造', generic: '可能虚构成果和数据' },
      ],
      questions: [
        { question: '支持哪些项目类型？', answer: '青年科学基金项目（C 类，3 年）和面上项目（4 年）。其他类型可在开始时说明。' },
        { question: '会写预算和申请代码吗？', answer: '不会。只负责正文、摘要与题目和篇幅，并起草生成式人工智能使用说明。' },
        about, cost('国自然申请书写作'),
      ],
      ctaHeading: '从科学问题开始写',
      ctaText: '写下研究问题，或粘贴已有章节。',
      ctaLabel: '开始起草申请书',
    }
  }
}

function en(feature: Feature): LandingCopy {
  const about = {
    question: 'What is WisPaper?',
    answer: 'WisPaper is an AI research agent for scholarly search, idea discovery, literature reviews, paper review and more. Papers are cited only from search results.',
  }
  const cost = (name: string) => ({
    question: 'Is ' + name + ' free?',
    answer: 'You can try it free after signing up. The workspace shows the credits that apply to you.',
  })
  const compareHeading = 'How is this different from a general AI chatbot?'
  switch (feature) {
    case 'idea-discovery': return {
      eyebrow: 'Idea Discovery · AI research ideas',
      examplesLabel: 'Try',
      chips: [
        { label: 'Fails outside the lab', topic: 'My method works well on lab data but performs much worse in real-world settings. I want to understand why and find a question I can study.' },
        { label: 'Build on a paper', topic: 'I just read a paper and want to find an open question that builds on it and that I could realistically study.' },
        { label: 'A vague idea', topic: 'I have a vague research idea but cannot yet say what problem it solves or how to take it forward.' },
      ],
      trust: ['Free to try', 'One question at a time', 'Ends in a research plan'],
      output: {
        heading: 'You get a research and experiment plan',
        intro: 'It records the idea you reached and how to pursue it.',
        previewTitle: 'Research plan (example)',
        previewMeta: '10 sections',
        rows: [
          { tag: 'Idea', tone: 'plain', title: 'Does street orientation change how shade cools?', text: 'Most studies measure air, not felt, temperature.' },
          { tag: 'Goal', tone: 'doing', title: 'Compare cooling on two street orientations', text: 'Measure globe temperature in and out of shade.' },
          { tag: 'Resources', tone: 'todo', title: 'Globe thermometers, six streets', text: 'Equipment and sites from the conversation.' },
          { tag: 'Risk', tone: 'major', title: 'Too few samples in bad weather', text: 'Plan back-up days.' },
        ],
        previewNote: 'Illustrative',
        points: [
          { title: 'Core idea', text: 'The insight you arrived at' },
          { title: 'Goals and resources', text: 'What to test, what you need' },
          { title: 'Steps and evaluation', text: 'What first, how to judge it' },
          { title: 'Risks and effort', text: 'Where it may stall, how long' },
        ],
      },
      stepsHeading: 'How it works',
      steps: [
        { title: 'Share a puzzle', text: 'An observation, a paper or a vague idea' },
        { title: 'Talk it through', text: 'Papers test your intuition' },
        { title: 'Get a plan', text: 'Revise it, then run experiments' },
      ],
      audienceHeading: 'Who it is for',
      audiences: [
        { title: 'Starting a thesis', text: 'A direction, but no question yet' },
        { title: 'Doubting a paper', text: 'Find the question behind it' },
        { title: 'Preparing a grant', text: 'Pin down the research question' },
      ],
      compareHeading,
      compare: [
        { label: 'Conversation', ours: 'One sharp question at a time', generic: 'Ten generic ideas at once' },
        { label: 'Literature', ours: 'Opposing papers test your idea', generic: 'Rarely cites real papers' },
        { label: 'Result', ours: 'An actionable plan', generic: 'Stops at the idea' },
      ],
      questions: [
        { question: 'What if a paper is close to my idea?', answer: 'WisPaper tells you and asks how your idea differs. That difference is often what makes the work worth doing.' },
        about, cost('Idea Discovery'),
      ],
      ctaHeading: 'Start with a puzzle',
      ctaText: 'Share the question on your mind.',
      ctaLabel: 'Explore research ideas',
    }
    case 'literature-review': return {
      eyebrow: 'Literature Review · AI Survey',
      examplesLabel: 'Try',
      chips: [
        { label: 'LLM hallucination', topic: 'Review research from the past five years on detecting hallucinations in large language models. Compare the main methods, benchmarks and findings.' },
        { label: 'Gut microbiome', topic: 'Review research on the gut microbiome and depression. Separate evidence from animal studies, observational studies and clinical trials.' },
        { label: 'Has anyone done this?', topic: 'Is there prior work on retrieval-augmented code generation? List the closest studies and how they differ from my idea.' },
      ],
      trust: ['Free to try', 'Ready in minutes', 'Citations from real search'],
      output: {
        heading: 'You get a review that takes a view',
        intro: 'Organised by approach and disagreement, not paper by paper.',
        previewTitle: 'Literature review (example)',
        previewMeta: 'Quick review · Taxonomy figure',
        rows: [
          { tag: 'Thesis', tone: 'plain', title: 'Detection is moving to checks during generation', text: 'Early work judged outputs afterwards [1][2]; recent work verifies as it goes [4–6].' },
          { tag: 'Dispute', tone: 'plain', title: 'Why [2] and [5] disagree', text: 'Different benchmarks and definitions.' },
          { tag: 'Figure', tone: 'doing', title: 'Taxonomy of approaches', text: 'Key papers on each branch.' },
          { tag: 'Evidence', tone: 'done', title: 'An evidence note per paper', text: 'Full text or abstract only.' },
        ],
        previewNote: 'Illustrative',
        points: [
          { title: 'Quick review · AI Survey', text: 'Abstracts only, ready in minutes' },
          { title: 'Deep review', text: 'Per sub-question, full texts' },
          { title: '3 to 20+ papers', text: 'From novelty check to survey' },
        ],
      },
      stepsHeading: 'How it works',
      steps: [
        { title: 'Enter a topic', text: 'Add years, subtopics or length' },
        { title: 'Pick a mode', text: 'Quick or deep review' },
        { title: 'Read and check', text: 'Open any citation' },
      ],
      audienceHeading: 'Who it is for',
      audiences: [
        { title: 'Thesis proposals', text: 'Map a field quickly' },
        { title: 'Related work', text: 'Position your own work' },
        { title: 'Novelty checks', text: 'See if it has been done' },
      ],
      compareHeading,
      compare: [
        { label: 'References', ours: 'Generated from search records', generic: 'May invent references' },
        { label: 'Writing', ours: 'A synthesis with a view', generic: 'One summary per paper' },
        { label: 'Checking', ours: 'An evidence note per paper', generic: 'Unclear sources' },
      ],
      questions: [
        { question: 'Quick or deep review?', answer: 'Quick reads abstracts and delivers a short survey with a taxonomy figure in minutes. Deep searches each sub-question, can read full texts and takes longer.' },
        { question: 'Can I just check for prior work?', answer: 'Yes. Describe your idea and WisPaper finds the closest studies and how they differ.' },
        about, cost('the literature review tool'),
      ],
      ctaHeading: 'Enter your review topic',
      ctaText: 'Get a first draft in minutes.',
      ctaLabel: 'Generate a literature review',
    }
    case 'paper-review': return {
      eyebrow: 'Paper Review · AI peer review',
      examplesLabel: 'Review type',
      chips: [
        { label: 'Full review', scope: 'full' },
        { label: 'Quick review', scope: 'quick' },
        { label: 'Draft a rebuttal', scope: 'rebuttal' },
      ],
      trust: ['Free to try', 'NeurIPS · ICML · ICLR and more', 'Findings quote your paper'],
      output: {
        heading: 'You get a review report and a revision task list',
        intro: 'No score: a verdict based on verified findings.',
        previewTitle: 'Review report (example)',
        previewMeta: 'Verdict: needs new experiments',
        rows: [
          { tag: 'MAJOR', tone: 'major', note: 'experiment', title: 'Input lengths differ between groups', text: 'Appendix B.2: 336 vs 96 time steps.' },
          { tag: 'MAJOR', tone: 'major', note: 'text', title: 'Table 3 omits the number of runs', text: 'State seeds and variance.' },
          { tag: 'MINOR', tone: 'minor', note: 'text', title: 'Figure 2 axes lack units', text: 'Add units and the data source.' },
        ],
        previewNote: 'The first finding is from the real case below',
        points: [
          { title: 'Full review', text: 'Four reviewers + prior-work search, ~20 min' },
          { title: 'Quick review', text: 'Top five problems, ~10 min' },
          { title: 'Focused review', text: 'Experiments, or writing and figures' },
          { title: 'After the reviews', text: 'Rebuttal draft or revision check' },
        ],
      },
      stepsHeading: 'How it works',
      steps: [
        { title: 'Upload', text: 'PDF, LaTeX or an arXiv id' },
        { title: 'Pick a type', text: 'Full, quick, focused or after reviews' },
        { title: 'Revise', text: 'Blocking issues and experiments first' },
      ],
      audienceHeading: 'Who it is for',
      audiences: [
        { title: 'Before submitting', text: 'Check against venue standards' },
        { title: 'After reviews', text: 'Rebuttal or revision check' },
        { title: 'Double-blind', text: 'Catch identity leaks' },
      ],
      compareHeading,
      compare: [
        { label: 'Grounding', ours: 'Verified quotes from your paper', generic: 'Misses what is in the appendix' },
        { label: 'Scoring', ours: 'A verdict from findings', generic: 'Scores with no basis' },
        { label: 'Prior work', ours: 'Only retrieved papers', generic: 'May list work that does not exist' },
      ],
      questions: [
        { question: 'Which papers is it built for?', answer: 'Papers for venues such as NeurIPS, ICML, ICLR, ACL/ARR, CVPR, AAAI and COLM. For another venue or a journal, say so at the start.' },
        { question: 'Does it score my paper?', answer: 'No. It gives one of four verdicts: blocking issues, needs new experiments, needs text or analysis fixes, or ready to submit.' },
        about, cost('Paper Review'),
      ],
      ctaHeading: 'Get feedback before you submit',
      ctaText: 'Upload your paper for a checkable review.',
      ctaLabel: 'Start a pre-submission review',
    }
    case 'nsfc-proposal': return {
      eyebrow: 'NSFC Proposal · National Natural Science Foundation of China',
      examplesLabel: 'Task',
      chips: [
        { label: 'Full draft', scope: 'draft' },
        { label: 'Revise a section', scope: 'chapter' },
        { label: 'Abstract and title', scope: 'abstract' },
      ],
      trust: ['Free to try', 'Young Scientists · General Program', 'Delivered in Word'],
      output: {
        heading: 'You get proposal sections that agree with each other',
        intro: 'Confirm the question and hypothesis, then every section follows.',
        previewTitle: 'Proposal (example)',
        previewMeta: 'Young Scientists Fund · Word',
        rows: [
          { tag: 'Confirmed', tone: 'done', title: 'Question and hypothesis', text: 'Every section builds on it.' },
          { tag: 'Drafted', tone: 'done', title: 'Rationale', text: '12 references, details verified.' },
          { tag: 'Drafted', tone: 'doing', title: 'Research plan and schedule', text: 'Each question has a measure.' },
          { tag: 'To add', tone: 'todo', title: 'Research foundation', text: 'Placeholders, never invented.' },
        ],
        previewNote: 'Illustrative',
        points: [
          { title: 'Full text or sections', text: 'Rationale, plan, foundation and more' },
          { title: 'Revise one section', text: 'The rest stays as it is' },
          { title: 'Abstract and title', text: 'Chinese and English' },
          { title: 'Length', text: 'Expand or cut to fit' },
        ],
      },
      stepsHeading: 'How it works',
      steps: [
        { title: 'Describe', text: 'Programme and research problem' },
        { title: 'Confirm', text: 'Question and hypothesis' },
        { title: 'Write', text: 'Checked, then delivered in Word' },
      ],
      audienceHeading: 'Who it is for',
      audiences: [
        { title: 'First-time applicants', text: 'Unsure what each section needs' },
        { title: 'Revising a draft', text: 'Strengthen the rationale' },
        { title: 'Near the deadline', text: 'Cut to the length limit' },
      ],
      compareHeading,
      compare: [
        { label: 'Argument', ours: 'One hypothesis behind every section', generic: 'Sections contradict each other' },
        { label: 'References', ours: 'Searched and verified', generic: 'May invent references' },
        { label: 'Prior results', ours: 'Placeholders, never invented', generic: 'May invent data' },
      ],
      questions: [
        { question: 'Which programmes are supported?', answer: 'The Young Scientists Fund (Category C, 3 years) and the General Program (4 years). Describe other programmes at the start.' },
        { question: 'Does it write the budget or application code?', answer: 'No. It covers the main text, abstract, title and length, and drafts a statement on the use of generative AI.' },
        about, cost('NSFC proposal writing'),
      ],
      ctaHeading: 'Start from your research question',
      ctaText: 'Describe it, or paste a section.',
      ctaLabel: 'Start my proposal',
    }
  }
}

export function getLandingCopy(feature: Feature, brand: Brand, locale: Locale): LandingCopy {
  return locale === 'en' && brand === 'wispaper' ? en(feature) : zh(feature, brand)
}

export const moreFeatureText: Record<Feature, Record<Locale, string>> = {
  'idea-discovery': { zh: '从模糊方向到研究计划', en: 'From a vague idea to a plan' },
  'literature-review': { zh: '几分钟得到带引用的综述', en: 'A cited review in minutes' },
  'paper-review': { zh: '投稿前的 AI 审稿', en: 'AI peer review before submission' },
  'nsfc-proposal': { zh: '起草和修改国自然正文', en: 'Draft and revise NSFC sections' },
}
