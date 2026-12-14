import type { Brand, Feature, Locale } from './content'
import type { FeatureRoute } from './routes'
import { sourceSlugs } from './sourceRoutes'

// Sections added around the hero and case: chips, output preview, steps, audiences and comparison.
// Feature claims follow the four Agent skills (academic-literature, idea-dialogue, peer-reviewer, nsfc-proposal).
// Copy is kept to one short line per item so the page can be scanned; FAQ answers carry the detail.
// Chinese copy is shared by WisPaper and 切问; only the brand name changes.

export type Chip = { label: string; topic?: string; scope?: string }
export type PreviewRow = { tag: string; tone?: 'major' | 'minor' | 'done' | 'doing' | 'todo' | 'plain'; title: string; text: string; note?: string }
export type CaseCard = {
  discipline: string; title: string; summary: string; url?: string; topic?: string; soon?: boolean; replayLabel?: string
  mode?: string; outputs?: string[]; excerpt?: string; request?: string
  steps?: string[]
  ws?: Workspace
  replayElapsed?: string
}
// What the replay's own workspace showed: the side panel, delivered files and total processing time.
export type Paper = { title: string; status: 'Perfect' | 'Partial'; info: string; tags: string[]; cited: number }
export type Workspace = {
  elapsed?: string
  files: { name: string; meta?: string }[]
  fileCount?: number
  panel: { kind: 'papers'; title: string; papers: Paper[] } | { kind: 'doc'; title: string; sections?: string[] }
}
export type Tutorial = {
  heading: string; intro: string; toolLabel: string; flowHeading?: string
  steps: { title: string; points: string[]; tool: string; phase?: 0 | 1 | 2 }[]
  modes?: { label: string; text: string }[]
}
// Capability cards: each plays a short demo of one deliverable (DeepSeek Harness style).
// Secondary content is drawn as skeleton bars: a number is a bar's width in %, null a skeleton cell.
export type DocLine = { t: 'h' | 'p'; text?: string; sk?: number[]; tag?: string; tone?: PreviewRow['tone'] }
export type Capability = { title: string; text: string } & (
  | { kind: 'doc'; docTitle: string; lines: DocLine[] }
  | { kind: 'process'; prompt: string; done: string; rows: { label: string; state?: 'ok' | 'warn' }[] }
  | { kind: 'table'; head: (string | null)[]; rows: (string | null)[][] }
  | { kind: 'files'; files: string[] }
  | { kind: 'reveal'; claim: string; summary: string; lines: (string | number)[] }
  | { kind: 'chat'; turns: { who: 'you' | 'ai'; text: string }[] }
  // A quick-review taxonomy from a public AI Survey: root → research directions with their citation counts.
  | { kind: 'taxonomy'; root: string; branches: { title: string; cites: number }[]; more: number; refs: string; link: string; url: string }
)
export type Studio = { working: string; steps: string[]; done: string }
export type LitV3 = {
  proof: { kicker: string; heading: string; lead: string; fieldNote: string; open: string; caption: string; contrast: string
    citation: { cite: string; title: string; url: string; fields: [string, string][] }
    pending: { label: string; field: string; text: string } }
  // To show the recording, set src (e.g. /feature-seo/videos/literature-review.mp4), poster, duration (ISO 8601, e.g. PT1M30S)
  // and uploadDate (e.g. 2026-12-10); the player and the VideoObject structured data switch on automatically.
  video: { heading: string; lead: string; title: string; placeholder: string; src?: string; poster?: string; duration?: string; uploadDate?: string
    labels: { ask: string; work: string; result: string; more: string }
    // Screen recordings shown in the hero of the current version (WisPaper editions only).
    recordings?: { title: string; summary: string; src: string; duration: string; url?: string }[]; uploadDate?: string }
  points: { heading: string; lead: string; cards: { title: string; text: string; caption: string; kind: 'split' | 'retry' | 'read' }[]
    split: { root: string; branches: string[]; more: number }; retry: { state: 'fail' | 'turn' | 'ok'; text: string }[]
    read: { full: string; fullWhere: string; abstract: string } }
  scenarios: { heading: string; problemLabel: string; solutionLabel: string
    items: { title: string; problem: string; solution: string; link?: { label: string; url: string } }[] }
  after: { heading: string; lead: string; items: { title: string; text: string; example?: string }[]; link: string }
}
// Literature review, fourth round: one message per section, no repeats.
export const reviewFaqResources = {
  survey: { path: sourceSlugs.survey, label: { zh: '阅读公开综述样例', en: 'Read a published review example' } },
  search: { path: sourceSlugs.search, label: { zh: '检索主题相关论文', en: 'Find papers on your topic' } },
}
export type FaqItem = {
  question: string; answer: string; example?: string; resource?: { path: string; label: Record<Locale, string> }
}
export type LitV4 = {
  proof: { heading: string; lead: string; docTitle: string; docLabel: string; sectionTitle: string
    sources: { number: number; claim: string; title: string; authors: string; journal: string; year: number; doi: string }[]
    sourceLabel: string; viewSource: string; fields: { authors: string; year: string; journal: string }; open: string
    points: { title: string; text: string }[] }
  caps: { heading: string; lead: string; cards: { title: string; text: string }[]
    split: { window: string; query: string; branches: string[] }
    outline: { window: string; docTitle: string; sections: string[] }
    note: { window: string; paper: string; source: string; rows: [string, string][] } }
  after: { heading: string; lead: string
    figure: { title: string; text: string; window: string; ask: string; stages: [string, string, string, string]; file: string; link?: { label: string; url: string } }
    project: { title: string; text: string; window: string; name: string; chats: [string, string]; ask: string; reading: string; files: [string, string, string]; link: string } }
  howto: { heading: string; intro: string; steps: { title: string; text: string }[]; modes: { title: string; text: string }[] }
  faq: FaqItem[]
}
export type LandingCopy = {
  litV3?: LitV3
  litV4?: LitV4
  studio?: Studio
  capabilities?: Capability[]
  casesHeading?: string
  cases?: CaseCard[]
  advantagesHeading?: string
  advantages?: { title: string; text: string }[]
  tutorial?: Tutorial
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

function zh(feature: Feature, brand: Brand, variant?: FeatureRoute['variant']): LandingCopy {
  const B = shortName(brand)
  // Latin brand names take spaces inside Chinese text; 切问 does not.
  const spaced = (name: string) => /^[A-Za-z]/.test(name) ? ' ' + name + ' ' : name
  const full = brandName(brand)
  const about = {
    question: full + '是什么？',
    answer: full + '是面向科研人员的 AI 科研 Agent，提供学术搜索、灵感发现、文献综述、论文评审等功能。论文只从检索结果中引用。',
  }
  const cost = (name: string) => ({
    question: name + '需要付费吗？',
    answer: '注册即可免费试用，具体额度以工作空间中的显示为准。',
  })
  switch (feature) {
    case 'idea-discovery': return {
      studio: { working: '正在一问一答地收窄问题', steps: ['追问你的观察', '检索相关论文', '用相反观点检验直觉', '收窄成研究问题', '整理研究与实验计划'], done: '研究计划已生成' },
      casesHeading: '看看别人从一个困惑出发，找到了什么选题',
      cases: ideaCases(brand, 'zh'),
      advantagesHeading: '为什么用' + spaced(B) + '找科研选题',
      advantages: [
        { title: '一次只问一个关键问题', text: '像导师一样追问你的定义、条件和前提，帮你把模糊的想法说清楚。' },
        { title: '用真实论文检验想法', text: '找来观点相反或结论意外的论文，让你判断自己的直觉站不站得住。' },
        { title: '得到可执行的研究计划', text: '最后整理成包含实验目标、资源、评估方案和风险的研究与实验计划。' },
      ],
      tutorial: {
        heading: '怎样找到一个好的科研选题？5 个步骤',
        flowHeading: '怎样找到好选题：从一个困惑到一份研究计划',
        intro: '好选题要同时满足三点：问题具体、有人关心、你做得了。',
        toolLabel: '用 ' + B,
        steps: [
          { title: '从一个具体现象出发', points: ['写下让你困惑或不满意的现象', '越具体越好：什么对象、什么条件'], tool: '把现象直接写进输入框' },
          { title: '弄清定义和前提', points: ['你说的“有效”“更好”具体指什么', '这个想法在什么条件下会失效'], tool: '一次只追问一个关键问题' },
          { title: '用文献检验直觉', points: ['找和你观点相反的论文', '对比它们的假设和实验条件'], tool: '检索论文，用来追问而不是直接给答案' },
          { title: '收窄成一个研究问题', points: ['一句话能说清楚', '能用手头的数据或设备检验'], tool: '收窄后的问题由你自己说出来' },
          { title: '判断值不值得做', points: ['有没有人做过、差别在哪', '需要多少资源和时间'], tool: '生成含资源、风险和工作量的计划' },
        ],
      },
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
      audienceHeading: '谁适合用 AI 找科研选题',
      audiences: [
        { title: '准备开题的研究生', text: '有大致方向，还不知道具体要研究什么问题。' },
        { title: '想找创新点的研究者', text: '读完论文有疑问，想找到值得深挖的切入点。' },
        { title: '准备申请基金的老师', text: '动笔写申请书之前，先把科学问题想清楚。' },
      ],
      compareHeading: '用 AI 找选题，和直接让 AI 列 idea 有什么不同？',
      compare: [
        { label: '对话方式', ours: '一次只问一个关键问题，逐步收窄', generic: '一次抛出十个笼统的 idea' },
        { label: '文献依据', ours: '用观点相反的真实论文检验你的想法', generic: '很少引用真实论文' },
        { label: '最终产出', ours: '可执行的研究与实验计划', generic: '停留在点子层面' },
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
      studio: { working: '正在检索并撰写综述', steps: ['检索论文', '筛选最相关的文献', '按研究路线分组', '逐节撰写综述', '由检索记录生成参考文献'], done: '综述已完成' },
      casesHeading: '从真实案例，看一篇综述如何写成',
      cases: literatureCases(brand, 'zh'),
      advantagesHeading: '为什么用' + spaced(B) + '写文献综述',
      advantages: [
        { title: '参考文献真实可查', text: '引用来自学术检索结果，可以打开原文核对。' },
        { title: '每条结论都有出处', text: '每篇论文附证据笔记，标明结论来自全文还是摘要，写进论文前方便逐条核对。' },
        { title: '写出研究现状和研究空白', text: '按研究路线归纳已有工作，指出结论分歧和尚未解决的问题，而不是逐篇罗列摘要。' },
      ],
      tutorial: {
        heading: '文献综述怎么写？5 个步骤',
        flowHeading: '文献综述怎么写：从一个问题到一篇带引用的综述',
        intro: '好的综述回答三个问题：这个领域在研究什么、结论在哪里不同、还缺什么。',
        toolLabel: '用 ' + B,
        steps: [
          { title: '定范围', points: ['写清研究问题、时间范围和子方向', '范围太大时，先拆成 2–3 个子问题'], tool: '输入主题时一并写明' },
          { title: '检索与筛选', points: ['用一句话描述问题去检索，不只堆关键词', '查新时先读最接近的工作，写领域综述时再补齐各研究方向的代表文献'], tool: '快速综述一次深度检索，深度综述按子问题检索' },
          { title: '按研究路线分组', points: ['按方法或观点归类，不要逐篇复述', '画一张分类图，看清各条路线'], tool: '快速综述自动生成分类图' },
          { title: '写出分歧和空白', points: ['每组写主要结论和彼此矛盾的地方', '说明矛盾的原因和尚未解决的问题'], tool: '综述按分歧组织，并提出判断' },
          { title: '核对引用', points: ['每条结论回到原文核对', '注意适用条件和论文版本'], tool: '参考文献由检索记录生成，每篇附证据笔记' },
        ],
      },
      eyebrow: '文献综述 · AI Survey',
      examplesLabel: '快速开始',
      chips: [
        { label: '大模型幻觉检测进展', topic: '梳理近五年大语言模型幻觉检测的研究现状，比较主要方法、评测数据集和结论。' },
        { label: '护理硕士论文选题', topic: '结合近五年的护理研究，推荐几个适合护理硕士论文的选题。每个选题有哪些尚未回答的问题，适合研究哪类人群，可以用什么方法？' },
        { label: 'BERT 之后的必读论文', topic: '哪些论文直接继承或改进了 BERT？请按研究路线整理代表作，说明每篇相对 BERT 改了什么，并推荐阅读顺序。' },
        { label: '肠道菌群研究空白', topic: '梳理肠道菌群与抑郁症关系的研究，指出证据不足和尚未解决的问题。' },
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
          { title: '自定检索范围', text: '注明要覆盖的年份、研究对象和方法' },
        ],
      },
      stepsHeading: '怎么用',
      steps: [
        { title: '提出问题，选择模式', text: '写清问题和范围，再选快速或深度综述。' },
        { title: '检索、归纳并撰写', text: '检索论文、按研究路线分组、写出分歧，引用自动生成。' },
        { title: '拿到综述，逐条核对', text: '写进论文前，回到原文核对每条结论。' },
      ],
      audienceHeading: '谁适合用 AI 写文献综述',
      audiences: [
        { title: '写开题报告的研究生', text: '几分钟梳理国内外研究现状，确定先读哪些论文。' },
        { title: '写论文相关工作的作者', text: '对比已有方法和结论，找准自己工作的位置。' },
        { title: '进入新领域的研究者', text: '先查有没有人做过，再决定研究方向。' },
      ],
      compareHeading: 'AI 写文献综述，和通用 AI 工具有什么区别？',
      compare: [
        { label: '文献真实性', ours: '每篇文献和引用字段都来自真实检索，可直达原刊', generic: '可能编造查不到的文献' },
        { label: '检索范围', ours: '自动拆解子方向，交叉检索', generic: '你输入什么就只查什么' },
        ...(variant === 'v3' ? [{ label: '遇到无权限文献', ours: '自动找开放获取版本或预印本替代', generic: '报错，或直接跳过' }] : []),
        { label: '写完之后', ours: '同一个 Agent 里接着画框架图、找创新点', generic: '输出一篇文字就结束' },
      ],
      questions: [
        { question: 'AI 写的文献综述会编造参考文献吗？', answer: '有可能，写进论文前仍需核实。综述里的每一篇论文和每个引用字段（作者、年份、期刊、DOI）都来自真实检索结果，逐字照抄，不凭记忆补；检索记录缺失的字段会留空并标“待核验”。每条引用都可以一键直达原刊核对。' },
        { question: '遇到没有下载权限的论文怎么办？', answer: B + ' 会自动调整检索策略，寻找内容最接近的开放获取版本或预印本；确实拿不到全文的，会标明“仅依据摘要”。' },
        { question: '综述写完，能接着画框架图吗？', answer: '可以。在同一个对话里说“根据综述结构画一张机制主图”，就能得到可放进 PPT 汇报的结构图。' },
        { question: '可以控制综述里的论文数量吗？', answer: '可以在主题里说明希望覆盖的文献数量和范围，实际纳入哪些论文取决于它们与问题的相关性。' },
        { question: '快速综述和深度综述有什么区别？', answer: '快速综述只读摘要，几分钟给出简短综述和分类图。深度综述按子问题检索、可精读全文，耗时更长。' },
        { question: '只想查查有没有人做过，可以吗？', answer: '可以。写下你的想法，' + B + ' 会找出最接近的几项工作并说明差别。' },
        { question: '能写“国内外研究现状”吗？', answer: '可以。输入课题方向并注明“国内外研究现状”，综述会按研究路线整理代表工作和尚未解决的问题。' },
        about, cost('文献综述'),
      ],
      ctaHeading: '写下你的综述主题',
      ctaText: '几分钟后拿到第一版综述。',
      ctaLabel: '生成文献综述',
    }
    case 'paper-review': return {
      studio: { working: '正在评审稿件', steps: ['解析稿件', '自动检查格式、匿名与数字', '4 位审稿人独立评审', '检索相关工作查新', '元评审与修改任务表'], done: '评审报告已完成' },
      casesHeading: '看看一份真实的 AI 评审报告',
      cases: reviewCases(brand, 'zh'),
      advantagesHeading: '为什么用' + spaced(B) + '做投稿前 AI 审稿',
      advantages: [
        { title: '每条意见都引用原文', text: '意见直接引用稿件段落并经程序核对；说“没写”时会列出检索过的关键词。' },
        { title: '投稿前查出格式硬伤', text: '自动检查匿名信息泄露、摘要与表格数字是否一致、LaTeX 格式和必需章节。' },
        { title: '给结论等级，不给虚分', text: '按问题严重程度和修改类型给出四档结论之一，并附修改任务表。' },
      ],
      tutorial: {
        heading: '投稿前怎样自查论文？5 个方面',
        flowHeading: '投稿前怎样自查：从一份稿件到一份评审报告',
        intro: '审稿人最先看的是：结论有没有证据支撑。',
        toolLabel: '用 ' + B,
        steps: [
          { title: '实验', points: ['基线够不够强、比较是否公平', '有没有消融实验和方差'], tool: '专项评审 · 实验与方法' },
          { title: '新颖性', points: ['和最相近的工作差别在哪', '相关工作有没有漏掉关键论文'], tool: '完整评审含查新，只引用检索到的论文' },
          { title: '数字与论证', points: ['摘要和引言的数字与表格一致吗', '主要结论有没有直接证据'], tool: '程序核对摘要、引言与表格数字' },
          { title: '写作与图表', points: ['核心符号是否有定义', '图表能否单独读懂'], tool: '专项评审 · 写作与图表' },
          { title: '格式与匿名', points: ['页数和必需章节是否符合要求', '双盲稿是否泄露作者信息'], tool: '自动检查匿名、LaTeX 格式和必需章节' },
        ],
      },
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
      audienceHeading: '谁适合用 AI 审稿',
      audiences: [
        { title: '投 NeurIPS、ICML、ICLR 之前', text: '按会议审稿标准自查实验、新颖性和写作。' },
        { title: '收到审稿意见之后', text: '逐条起草审稿回复，或检查修改稿是否改到位。' },
        { title: '双盲投稿之前', text: '检查作者信息、致谢和代码链接是否泄露身份。' },
      ],
      compareHeading: 'AI 审稿，和把论文丢给聊天机器人有什么不同？',
      compare: [
        { label: '意见依据', ours: '引用稿件原文并经程序核对', generic: '常把附录里有的内容说成“没写”' },
        { label: '评分方式', ours: '按核实后的问题给结论等级', generic: '给出没有依据的分数' },
        { label: '查新', ours: '只引用检索到的论文', generic: '可能列出并不存在的工作' },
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
      studio: { working: '正在起草申请书', steps: ['确认科学问题与假设', '检索并核对文献', '分章写作', '跨章一致性检查', '导出 Word 文档'], done: '申请书正文已完成' },
      casesHeading: '看看用它写成的课题申请书',
      cases: proposalCases(brand, 'zh'),
      advantagesHeading: '为什么用' + spaced(B) + '写国自然申请书',
      advantages: [
        { title: '各章围绕同一个科学问题', text: '先请你确认科学问题与假设，立项依据、研究内容、研究基础都从它展开。' },
        { title: '参考文献可以核验', text: '文献经检索找到，作者、期刊、年份只取自权威记录，查不到的字段留空。' },
        { title: '不编造前期成果', text: '没提供的数据、成果和合作单位写成占位，在 Word 里补全即可。' },
      ],
      tutorial: {
        heading: '国自然申请书怎么写？5 个部分',
        flowHeading: '国自然申请书怎么写：从一个科学问题到一份申请书',
        intro: '各部分都要围绕同一个科学问题展开，前后说法一致。',
        toolLabel: '用 ' + B,
        steps: [
          { title: '立项依据', points: ['从研究现状引出尚未解决的科学问题', '每个判断都有文献支撑'], tool: '文献经检索并核对出版信息' },
          { title: '研究内容与方案', points: ['每个问题写明比较对象和观测指标', '说明数据和样本从哪里来'], tool: '按确认的科学问题与假设展开' },
          { title: '特色与创新', points: ['和已有工作相比新在哪里', '不要重复研究内容'], tool: '与立项依据保持一致' },
          { title: '研究基础与工作条件', points: ['列出已有成果和原始记录', '说明设备、平台和合作支持'], tool: '未提供的材料写成占位，不编造' },
          { title: '摘要与题目', points: ['写清问题、方法和预期意义', '控制在字数要求以内'], tool: '可写中英文摘要并调整篇幅' },
        ],
      },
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
      audienceHeading: '谁适合用 AI 写国自然',
      audiences: [
        { title: '第一次申请青年科学基金', text: '不确定立项依据、研究内容各写什么、写到什么程度。' },
        { title: '已有初稿需要修改', text: '立项依据不够有力，或研究内容需要重新组织。' },
        { title: '临近截止要压缩篇幅', text: '在保留关键论证的前提下，把正文压到字数要求以内。' },
      ],
      compareHeading: 'AI 写国自然标书，和通用 AI 有什么不同？',
      compare: [
        { label: '论证', ours: '各章围绕同一套科学问题与假设', generic: '各章分别生成，前后容易矛盾' },
        { label: '参考文献', ours: '检索后核对出版信息', generic: '可能编造文献' },
        { label: '前期成果', ours: '缺的写成占位，不编造', generic: '可能虚构数据和成果' },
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

function en(feature: Feature, variant?: FeatureRoute['variant']): LandingCopy {
  const about = {
    question: 'What is WisPaper?',
    answer: 'WisPaper is an AI research agent for scholarly search, idea discovery, literature reviews, paper review and more. Papers are cited only from search results.',
  }
  const cost = (name: string) => ({
    question: 'Is ' + name + ' free?',
    answer: 'You can try it free after signing up. The workspace shows the credits that apply to you.',
  })
  switch (feature) {
    case 'idea-discovery': return {
      studio: { working: 'Narrowing the question, one turn at a time', steps: ['Ask about your observation', 'Search related papers', 'Test the intuition against opposing views', 'Narrow to a research question', 'Write the research and experiment plan'], done: 'Plan ready' },
      casesHeading: 'See the research questions others reached',
      cases: ideaCases('wispaper', 'en'),
      advantagesHeading: 'Why use WisPaper to find a research topic',
      advantages: [
        { title: 'One sharp question at a time', text: 'It probes your definitions, conditions and assumptions until a vague idea becomes clear.' },
        { title: 'Tested against real papers', text: 'It brings in papers that disagree with you, so you can see whether your intuition holds.' },
        { title: 'An actionable research plan', text: 'You finish with a plan covering goals, resources, evaluation and risks.' },
      ],
      tutorial: {
        heading: 'How to find a good research topic in 5 steps',
        flowHeading: 'How to find a research topic: from a puzzle to a research plan',
        intro: 'A good topic is specific, matters to someone and is within your reach.',
        toolLabel: 'With WisPaper',
        steps: [
          { title: 'Start from a specific observation', points: ['Write down what puzzles or bothers you', 'Be specific: which subject, which conditions'], tool: 'Type the observation into the box' },
          { title: 'Pin down definitions and assumptions', points: ['What exactly do "works" or "better" mean?', 'When would the idea fail?'], tool: 'One sharp question at a time' },
          { title: 'Test your intuition against papers', points: ['Find papers that disagree with you', 'Compare their assumptions and conditions'], tool: 'Papers used to probe, not to hand you answers' },
          { title: 'Narrow it to one question', points: ['Say it in one sentence', 'Testable with your data or equipment'], tool: 'You state the narrowed question yourself' },
          { title: 'Decide if it is worth doing', points: ['Has it been done, and how do you differ?', 'What resources and time does it need?'], tool: 'A plan with resources, risks and effort' },
        ],
      },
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
      audienceHeading: 'Who uses WisPaper to find research topics',
      audiences: [
        { title: 'Students choosing a thesis topic', text: 'You have a direction but not yet a research question.' },
        { title: 'Researchers looking for a gap', text: 'A paper left you with doubts and you want a question worth pursuing.' },
        { title: 'PIs preparing a grant', text: 'Pin down the scientific question before you write the proposal.' },
      ],
      compareHeading: 'WisPaper vs. asking a chatbot for research ideas',
      compare: [
        { label: 'Conversation', ours: 'One sharp question at a time', generic: 'Ten generic ideas at once' },
        { label: 'Evidence', ours: 'Real papers that test your idea', generic: 'Rarely cites real papers' },
        { label: 'Result', ours: 'A research and experiment plan', generic: 'Stops at the idea' },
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
      studio: { working: 'Searching and drafting the review', steps: ['Search papers', 'Select the strongest sources', 'Group by approach', 'Draft each section', 'Render references from search records'], done: 'Review complete' },
      casesHeading: 'See reviews others have written with it',
      cases: literatureCases('wispaper', 'en'),
      advantagesHeading: 'Why use WisPaper for your literature review',
      advantages: [
        { title: 'Real, checkable references', text: 'Every citation comes from scholarly search results and links to the paper for verification.' },
        { title: 'A source for every claim', text: 'Each paper has an evidence note showing whether a claim rests on the full text or the abstract.' },
        { title: 'The state of the art and the gaps', text: 'It groups prior work by approach and points out disagreements and open questions.' },
      ],
      tutorial: {
        heading: 'How to write a literature review in 5 steps',
        flowHeading: 'How to write a literature review: from a question to a cited review',
        intro: 'A good review answers three questions: what the field studies, where findings differ and what is missing.',
        toolLabel: 'With WisPaper',
        steps: [
          { title: 'Set the scope', points: ['State the question, years and subtopics', 'Split a broad topic into 2–3 sub-questions'], tool: 'Add the scope to your topic' },
          { title: 'Search and screen', points: ['Describe the problem in a sentence, not just keywords', 'For a novelty check, read the closest studies first; for a field review, include key papers from each area'], tool: 'Quick: one deep search. Deep: one per sub-question' },
          { title: 'Group by approach', points: ['Group by method or view, not paper by paper', 'Draw a taxonomy to see each line of work'], tool: 'Quick review draws the taxonomy' },
          { title: 'Write disagreements and gaps', points: ['State each group’s findings and conflicts', 'Explain why they conflict and what is open'], tool: 'Organised around disagreements, with a view' },
          { title: 'Verify citations', points: ['Check each claim against the original', 'Note the conditions and paper version'], tool: 'References from search records, with evidence notes' },
        ],
      },
      eyebrow: 'Literature Review · AI Survey',
      examplesLabel: 'Quick start',
      chips: [
        { label: 'Survey LLM hallucination detection', topic: 'Review five years of research on detecting hallucinations in large language models. Compare the main methods, benchmarks and findings.' },
        { label: 'Nursing master’s thesis topics', topic: 'Use the last five years of nursing research to suggest feasible topics for a master’s thesis. For each topic, identify an open question, a population to study and a suitable method.' },
        { label: 'Key papers building on BERT', topic: 'Which papers should I read to understand how researchers built on BERT? Group the key papers by approach, explain what each changed and suggest a reading order.' },
        { label: 'Find gaps in microbiome research', topic: 'Review research on the gut microbiome and depression, and point out where the evidence is thin or the questions are still open.' },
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
          { title: 'Custom search scope', text: 'Specify the years, populations and methods to cover' },
        ],
      },
      stepsHeading: 'How it works',
      steps: [
        { title: 'Ask, and pick a mode', text: 'State the question and scope, then choose a quick or deep review.' },
        { title: 'Search, group and write', text: 'It searches, groups papers by approach and states disagreements. References are generated.' },
        { title: 'Get the review, then verify', text: 'Check each claim against the original before you cite it.' },
      ],
      audienceHeading: 'Who uses an AI literature review tool',
      audiences: [
        { title: 'Graduate students writing a proposal', text: 'Map the state of the art in minutes and decide what to read first.' },
        { title: 'Authors writing related work', text: 'Compare prior methods and findings to position your contribution.' },
        { title: 'Researchers entering a new field', text: 'Check for prior work before you commit to a direction.' },
      ],
      compareHeading: 'AI literature review vs. general-purpose AI tools',
      compare: [
        { label: 'Real references', ours: 'Every paper and citation detail comes from real search results', generic: 'May invent references that do not exist' },
        { label: 'Search coverage', ours: 'Splits the topic into sub-questions and searches each', generic: 'Searches only the words you typed' },
        ...(variant === 'v3' ? [{ label: 'Paywalled papers', ours: 'Finds open-access versions or preprints instead', generic: 'Errors out or skips them' }] : []),
        { label: 'After the review', ours: 'Keep going in the same agent: figures, research ideas', generic: 'Stops at a block of text' },
      ],
      questions: [
        { question: 'Does an AI literature review invent references?', answer: 'It can. Check the original paper before you cite it. Every paper and every citation detail (authors, year, venue, DOI) is copied from real search results, never filled in from memory. Missing fields stay empty and are marked “to verify”, and every reference links to the source.' },
        { question: 'What if a paper is behind a paywall?', answer: 'WisPaper changes its search strategy and looks for the closest open-access version or preprint. If the full text is still unavailable, the paper is marked as abstract-only.' },
        { question: 'Can it draw a framework figure after the review?', answer: 'Yes. In the same conversation, ask it to draw a mechanism figure from the review structure and you get a figure ready for your slides.' },
        { question: 'Can I control how many papers are included?', answer: 'You can specify a target number of papers and the scope in your request. Which studies belong in the review depends on their relevance to your question.' },
        { question: 'Quick or deep review?', answer: 'Quick reads abstracts and delivers a short survey with a taxonomy figure in minutes. Deep searches each sub-question, can read full texts and takes longer.' },
        { question: 'Can I just check for prior work?', answer: 'Yes. Describe your idea and WisPaper finds the closest studies and how they differ.' },
        about, cost('the literature review tool'),
      ],
      ctaHeading: 'Enter your review topic',
      ctaText: 'Get a first draft in minutes.',
      ctaLabel: 'Generate a literature review',
    }
    case 'paper-review': return {
      studio: { working: 'Reviewing the manuscript', steps: ['Parse the manuscript', 'Check format, anonymity and numbers', 'Four independent reviewers', 'Search prior work', 'Meta-review and task table'], done: 'Review report ready' },
      casesHeading: 'See a real AI review report',
      cases: reviewCases('wispaper', 'en'),
      advantagesHeading: 'Why use WisPaper for pre-submission peer review',
      advantages: [
        { title: 'Every comment quotes your paper', text: 'Findings quote the manuscript and are checked by script. “Not reported” lists the terms searched.' },
        { title: 'Desk-reject issues caught first', text: 'It checks anonymity leaks, abstract–table mismatches, LaTeX formatting and required sections.' },
        { title: 'A verdict, not a made-up score', text: 'You get one of four verdicts based on severity and fix type, plus a revision task table.' },
      ],
      tutorial: {
        heading: 'How to check your paper before submission',
        flowHeading: 'How to check a paper before submission: from a draft to a review report',
        intro: 'Reviewers look first at whether the evidence supports the claims.',
        toolLabel: 'With WisPaper',
        steps: [
          { title: 'Experiments', points: ['Are baselines strong and comparisons fair?', 'Are there ablations and variance?'], tool: 'Focused review · experiments and method' },
          { title: 'Novelty', points: ['How do you differ from the closest work?', 'Is any key related work missing?'], tool: 'Full review searches prior work' },
          { title: 'Numbers and claims', points: ['Do abstract numbers match the tables?', 'Is each main claim directly supported?'], tool: 'Scripts check numbers against tables' },
          { title: 'Writing and figures', points: ['Is core notation defined?', 'Can figures be read on their own?'], tool: 'Focused review · writing and figures' },
          { title: 'Format and anonymity', points: ['Page limit and required sections', 'No author leaks in a double-blind draft'], tool: 'Automated anonymity, LaTeX and section checks' },
        ],
      },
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
      audienceHeading: 'Who uses AI peer review',
      audiences: [
        { title: 'Before submitting to NeurIPS, ICML or ICLR', text: 'Check experiments, novelty and writing against venue standards.' },
        { title: 'After the reviews arrive', text: 'Draft a point-by-point rebuttal or check your revision.' },
        { title: 'Before a double-blind submission', text: 'Catch author names, acknowledgements and repository links.' },
      ],
      compareHeading: 'AI peer review vs. pasting your paper into a chatbot',
      compare: [
        { label: 'Grounding', ours: 'Verified quotes from your paper', generic: 'Misses what is in the appendix' },
        { label: 'Scoring', ours: 'A verdict from verified findings', generic: 'A score with no basis' },
        { label: 'Prior work', ours: 'Only retrieved papers', generic: 'May cite work that does not exist' },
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
      studio: { working: 'Drafting the proposal', steps: ['Confirm question and hypothesis', 'Search and verify references', 'Write each section', 'Check consistency across sections', 'Export to Word'], done: 'Proposal text ready' },
      casesHeading: 'See grant applications written with it',
      cases: proposalCases('wispaper', 'en'),
      advantagesHeading: 'Why use WisPaper for your NSFC proposal',
      advantages: [
        { title: 'One research question throughout', text: 'You confirm the question and hypothesis first, and every section builds on them.' },
        { title: 'Verifiable references', text: 'Papers are found by search; authors, journals and years come only from authoritative records.' },
        { title: 'No invented preliminary results', text: 'Data, results and partners you have not provided become placeholders to fill in.' },
      ],
      tutorial: {
        heading: 'How to write an NSFC proposal: 5 parts',
        flowHeading: 'How to write an NSFC proposal: from a research question to a proposal',
        intro: 'Every part should build on the same research question.',
        toolLabel: 'With WisPaper',
        steps: [
          { title: 'Rationale', points: ['Lead from prior work to the open question', 'Support each claim with literature'], tool: 'References searched and verified' },
          { title: 'Research plan', points: ['Name the comparison and measure for each question', 'Say where data and samples come from'], tool: 'Built on the confirmed hypothesis' },
          { title: 'Innovation', points: ['What is new compared with prior work', 'Do not repeat the plan'], tool: 'Kept consistent with the rationale' },
          { title: 'Foundation and conditions', points: ['List results and original records', 'Describe equipment and collaborations'], tool: 'Missing material becomes placeholders' },
          { title: 'Abstract and title', points: ['State the question, method and significance', 'Stay within the word limit'], tool: 'Chinese and English abstracts' },
        ],
      },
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
      audienceHeading: 'Who uses WisPaper for NSFC proposals',
      audiences: [
        { title: 'First-time applicants', text: 'Unsure what the rationale and research plan need, or how much detail to give.' },
        { title: 'Researchers revising a draft', text: 'The rationale feels weak or the plan needs restructuring.' },
        { title: 'Applicants near the deadline', text: 'Cut the text to the word limit without losing the key argument.' },
      ],
      compareHeading: 'NSFC proposal writing vs. a general-purpose chatbot',
      compare: [
        { label: 'Argument', ours: 'One hypothesis behind every section', generic: 'Sections that contradict each other' },
        { label: 'References', ours: 'Searched and verified', generic: 'May invent references' },
        { label: 'Preliminary work', ours: 'Placeholders, never invented', generic: 'May invent data' },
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

export function getLandingCopy(feature: Feature, brand: Brand, locale: Locale, variant?: FeatureRoute['variant']): LandingCopy {
  const lang: Locale = locale === 'en' && brand === 'wispaper' ? 'en' : 'zh'
  const copy = lang === 'en' ? en(feature, variant) : zh(feature, brand, variant)
  const cases = copy.cases?.map(card => {
    const ws = card.url ? workspace(card.url, lang) : undefined
    return { ...card, ws: ws && card.replayElapsed ? { ...ws, elapsed: card.replayElapsed } : ws }
  })
  const base = { ...copy, cases, capabilities: capabilities(feature, lang, brand) }
  if (feature !== 'literature-review') return base
  const modes = lang === 'zh'
    ? [{ label: '快速综述', text: '只读摘要，几分钟出稿' }, { label: '深度综述', text: '按子问题检索，精读全文' }]
    : [{ label: 'Quick review', text: 'Abstracts only, minutes' }, { label: 'Deep review', text: 'Per sub-question, full text' }]
  const phases = [0, 1, 1, 1, 2] as const
  return { ...base, litV3: literatureV3(brand, lang), litV4: literatureV4(brand, lang),
    cases: cases?.map(card => ({ ...card, steps: card.url ? caseSteps(card.url, lang) : undefined })),
    tutorial: copy.tutorial && { ...copy.tutorial, modes, steps: copy.tutorial.steps.map((step, i) => ({ ...step, phase: phases[i] })) } }
}

// Demo content is illustrative and labelled as such on the page (output.previewNote).
// Only the point of each card is written out; supporting detail is a skeleton.
function capabilities(feature: Feature, locale: Locale, brand: Brand): Capability[] {
  const t = (zh: string, en: string) => locale === 'zh' ? zh : en
  switch (feature) {
    case 'literature-review': return [
      { kind: 'doc', title: t('有观点的综述', 'A review with a view'), text: t('按研究路线和分歧组织，而不是逐篇摘要。', 'Organised by approach and disagreement, not paper by paper.'),
        docTitle: t('文献综述', 'Literature review'), lines: [
          { t: 'h', text: t('1  检测方法正转向“生成时校验”', '1  Detection is moving to checks during generation') },
          { t: 'p', sk: [96, 72] },
          { t: 'h', text: t('2  两类研究为什么结论不同', '2  Why the findings differ') },
          { t: 'p', sk: [90, 58] },
          { t: 'h', text: t('3  尚未解决的问题', '3  Open problems') },
          { t: 'p', sk: [80] },
        ] },
      quickReviewTaxonomy(brand, locale),
      { kind: 'table', title: t('深度综述 · 研究对照表', 'Deep review · study table'), text: t('按子问题检索，可精读全文，逐篇对照。', 'Per sub-question, with full texts where available.'),
        head: [null, t('方法', 'Method'), t('主要结果', 'Main result'), t('来源', 'Source')], rows: [
          [null, t('生成后打分', 'Post-hoc scoring'), null, t('全文', 'full text')],
          [null, t('边生成边检索', 'Retrieve while generating'), null, t('全文', 'full text')],
          [null, t('不确定性估计', 'Uncertainty estimation'), null, t('全文', 'full text')],
          [null, t('多轮对话基准', 'Multi-turn benchmark'), null, t('摘要', 'abstract')],
        ] },
      { kind: 'reveal', title: t('每条结论都能追溯', 'Every claim is traceable'), text: t('引用来自检索记录，每篇论文附证据笔记。', 'Citations come from search records, with an evidence note per paper.'),
        claim: t('局部的云确实会变亮，能降温多少还要看持续多久。[3]', 'Local brightening is real; cooling depends on how long it lasts. [3]'),
        summary: t('证据笔记 [3]', 'Evidence note [3]'), lines: [t('来源：全文', 'Source: full text'), 88, 64] },
    ]
    case 'idea-discovery': return [
      { kind: 'chat', title: t('一次只问一个问题', 'One question at a time'), text: t('追问你的定义和前提，帮你把直觉说清楚。', 'Questions about your definitions and assumptions.'), turns: [
          { who: 'you', text: t('我想研究行道树能不能给行人降温。', 'I want to study whether street trees cool pedestrians.') },
          { who: 'ai', text: t('你说的“降温”，指气温还是行人感受到的温度？', 'By “cool”, do you mean air temperature or what pedestrians feel?') },
          { who: 'you', text: t('应该是体感温度。', 'What they feel, I think.') },
          { who: 'ai', text: t('那在什么条件下，树荫可能几乎没有作用？', 'Then when might shade make almost no difference?') },
        ] },
      { kind: 'process', title: t('用文献检验直觉', 'Literature tests your intuition'), text: t('找来观点相反的论文，请你判断谁对。', 'Papers with opposing views, for you to weigh.'),
        prompt: t('检索：树荫与行人体感温度', 'Search: tree shade and felt temperature'), done: t('发现一处矛盾', 'Found a tension'), rows: [
          { label: t('论文 A：树荫降温有限', 'Paper A: little cooling') },
          { label: t('论文 B：树荫降温明显', 'Paper B: clear cooling') },
          { label: t('两者测的不是同一种温度', 'They measured different temperatures'), state: 'warn' },
        ] },
      { kind: 'doc', title: t('研究与实验计划', 'Research and experiment plan'), text: t('记录你想清楚的想法，并写明怎样去做。', 'Your idea, plus how to carry it out.'),
        docTitle: t('研究与实验计划 · 10 节', 'Research plan · 10 sections'), lines: [
          { t: 'p', tag: t('核心想法', 'Idea'), text: t('树荫的降温效果会随街道朝向变化吗？', 'Does shade cooling change with street orientation?') },
          { t: 'p', tag: t('实验目标', 'Goal'), tone: 'doing', sk: [70] },
          { t: 'p', tag: t('资源', 'Resources'), tone: 'todo', sk: [52] },
          { t: 'p', tag: t('评估', 'Evaluation'), tone: 'done', sk: [64] },
          { t: 'p', tag: t('风险', 'Risk'), tone: 'major', sk: [46] },
        ] },
      { kind: 'files', title: t('接着往下做', 'Keep going'), text: t('计划可以继续打磨，也可以直接开始实验。', 'Refine the plan, or start running it.'),
        files: [t('研究与实验计划', 'Research and experiment plan'), t('对抗式评审', 'Adversarial review'), t('开始实验', 'Run the experiments'), t('文献综述', 'Literature review')] },
    ]
    case 'paper-review': return [
      { kind: 'process', title: t('4 位审稿人独立评审', 'Four independent reviewers'), text: t('分别审实验、新颖性、技术和写作呈现。', 'Experiments, novelty, soundness and presentation.'),
        prompt: t('评审稿件 · 完整评审', 'Review manuscript · full review'), done: t('元评审已完成', 'Meta-review complete'), rows: [
          { label: t('R1 · 实验', 'R1 · Experiments') },
          { label: t('R2 · 新颖性', 'R2 · Novelty') },
          { label: t('R3 · 技术', 'R3 · Soundness') },
          { label: t('R4 · 写作呈现', 'R4 · Presentation') },
        ] },
      { kind: 'reveal', title: t('每条意见都引用原文', 'Every finding quotes the paper'), text: t('引文由程序核对，对不上的意见会被删除。', 'Quotes are checked by script; failures are dropped.'),
        claim: t('MAJOR · 两组模型的输入长度不一致', 'MAJOR · The two groups saw different input lengths'),
        summary: t('原文依据 · 附录 B.2', 'Evidence · Appendix B.2'), lines: [t('引文在稿件中找到 ✓', 'Quote found in the manuscript ✓'), 84, 60] },
      { kind: 'table', title: t('修改任务表', 'Revision task table'), text: t('按严重程度排序，注明修改类型。', 'Sorted by severity, with a fix type.'),
        head: [t('任务', 'Task'), t('级别', 'Severity'), t('类型', 'Fix')], rows: [
          [null, 'MAJOR', t('补实验', 'experiment')],
          [null, 'MAJOR', t('改文字', 'text')],
          [null, 'MAJOR', t('补分析', 'analysis')],
          [null, 'MINOR', t('改文字', 'text')],
        ] },
      { kind: 'doc', title: t('结论等级，不打分', 'A verdict, not a score'), text: t('根据核实后的问题给出四档结论之一。', 'One of four verdicts from verified findings.'),
        docTitle: t('评审结论', 'Verdict'), lines: [
          { t: 'p', tag: t('结论', 'Verdict'), tone: 'major', text: t('需要补实验', 'Needs new experiments') },
          { t: 'p', tag: 'MAJOR', tone: 'minor', sk: [62] },
          { t: 'p', tag: 'MAJOR', tone: 'minor', sk: [48] },
          { t: 'p', tag: 'MINOR', tone: 'minor', sk: [56] },
        ] },
    ]
    case 'nsfc-proposal': return [
      { kind: 'chat', title: t('先确认科学论证', 'Confirm the scientific case first'), text: t('一次只问一件事，动笔前请你确认。', 'One question at a time, confirmed before writing.'), turns: [
          { who: 'ai', text: t('这次申请哪一类项目？', 'Which programme are you applying to?') },
          { who: 'you', text: t('青年科学基金。', 'The Young Scientists Fund.') },
          { who: 'ai', text: t('我拟好了科学问题与假设，请确认。', 'Here is a draft question and hypothesis to confirm.') },
        ] },
      { kind: 'process', title: t('引用都经过核对', 'Verified references'), text: t('出版信息只取自权威记录，不凭记忆补。', 'Details come only from authoritative records.'),
        prompt: t('检索并核对参考文献', 'Search and verify references'), done: t('已写入参考文献', 'Added to the references'), rows: [
          { label: t('核对作者、期刊、年份', 'Check authors, journals, years') },
          { label: t('1 篇查不到卷期：留空，不凭记忆填', '1 record lacks pages: left blank, not guessed'), state: 'warn' },
          { label: t('写入参考文献', 'Write the reference list') },
        ] },
      { kind: 'doc', title: t('各章口径一致', 'Sections that agree'), text: t('各章围绕同一套问题与假设，最后统一检查。', 'One question and hypothesis, checked across sections.'),
        docTitle: t('申请书正文', 'Proposal'), lines: [
          { t: 'p', tag: t('已起草', 'Drafted'), tone: 'done', text: t('立项依据', 'Rationale') },
          { t: 'p', tag: t('已起草', 'Drafted'), tone: 'done', text: t('研究内容与年度计划', 'Plan and schedule') },
          { t: 'p', tag: t('占位', 'Placeholder'), tone: 'todo', text: t('研究基础：前期成果待你补充', 'Foundation: your results to add') },
          { t: 'p', tag: t('已检查', 'Checked'), tone: 'doing', text: t('跨章一致性', 'Consistency across sections') },
        ] },
      { kind: 'files', title: t('交付 Word 文档', 'Delivered in Word'), text: t('正文、AI 使用说明和待补清单一起交付。', 'Main text, AI-use statement and a to-do list.'),
        files: [t('申请书正文', 'Proposal text'), t('生成式人工智能使用说明', 'Generative AI statement'), t('待补材料清单', 'Items to complete'), t('参考文献', 'References')] },
    ]
  }
}

// Taxonomy of a public AI Survey (quick review) result, read from the survey's own flowchart:
// root = survey title, branches = research directions, subs = sub-directions with cited paper numbers.
type TaxonomyData = { root: string; refs: number; branches: { title: string; subs: { title: string | null; cites: number[] }[] }[] }
const hypothesisTaxonomy: TaxonomyData = {
  root: "Hypothesis Generation: Methods, Systems, Applications, and Evaluation", refs: 103,
  branches: [
    { title: "Automated and Machine Learning Methods", subs: [{ title: "Transformer and LLM-based Approaches", cites: [17, 18, 29, 48] }, { title: "Knowledge-grounded and Causal LLM Methods", cites: [21, 24, 33] }, { title: "Representation Learning and Unsupervised Models", cites: [5, 19, 34, 6] }, { title: "Literature- and Data-driven Integrated Methods", cites: [11, 61] }] },
    { title: "Knowledge Graphs and Temporal Graph Methods", subs: [{ title: null, cites: [1, 41, 45, 62, 63, 68, 70] }] },
    { title: "Abductive and Logical Reasoning", subs: [{ title: null, cites: [31, 44, 60] }] },
    { title: "Biomedical Literature Mining and Computational Systems", subs: [{ title: null, cites: [10, 36, 72, 94, 89, 86] }] },
    { title: "Evaluation, Benchmarks, and Datasets", subs: [{ title: null, cites: [20, 23, 28, 71, 82] }] },
    { title: "Human-centered, Cognitive, and Educational Studies", subs: [{ title: "Clinical Diagnostic and Professional Hypothesis Generation", cites: [27, 4, 16, 74] }, { title: "Learning, Explanation, and Qualitative Methods", cites: [26, 40, 42, 43, 58, 78, 9] }] },
    { title: "Tools, Visualization, and Interactive Systems", subs: [{ title: null, cites: [7, 49, 39, 15, 80, 56] }] },
    { title: "Multi-Hypothesis Tracking and Vision Sampling", subs: [{ title: null, cites: [37, 54, 84, 67, 59, 50] }] },
    { title: "Statistical and Probabilistic Frameworks", subs: [{ title: null, cites: [35, 47, 51] }] },
    { title: "Domain-specific Case Studies and Applications", subs: [{ title: "Epidemiology and Outbreak Investigation Methods", cites: [46, 81, 92, 93, 101, 103, 66] }, { title: "Clinical Case Reports and Observational Studies", cites: [73, 76, 79, 90, 99, 98, 97] }, { title: "Genomics, Proteomics, and Multi-omics", cites: [13, 89, 94, 102, 95, 86] }, { title: "Ecology, Natural Products, and Computational Biology", cites: [14, 65, 100, 38, 77] }, { title: "Social Science, Entrepreneurship, and Implementation", cites: [83, 53, 85, 87, 88] }] },
    { title: "Surveys, Philosophy, and Foundations", subs: [{ title: "Philosophy and Epistemology", cites: [55, 25, 30, 57, 96, 64, 3] }, { title: "Surveys and Methodological Reviews", cites: [22, 32, 12, 8, 69, 2] }] },
  ],
}
const ultrasoundTaxonomy: TaxonomyData = {
  root: "Vision-Language and Multimodal AI for Ultrasound Imaging and Medical Robotics", refs: 36,
  branches: [
    { title: "Ultrasound Vision-Language Models for Perception and Diagnosis", subs: [{ title: "Generalist Ultrasound Vision-Language Foundation Models", cites: [4, 10, 20, 21, 23, 34] }, { title: "Cardiac Ultrasound Vision-Language Models", cites: [2, 6, 26, 33] }, { title: "Fetal Ultrasound Vision-Language Models and Benchmarks", cites: [28, 30] }, { title: "Breast Ultrasound Vision-Language Models", cites: [17, 29] }, { title: "Abdominal and Hepatobiliary Ultrasound Vision-Language Models", cites: [18, 25, 27] }, { title: "Ophthalmic, Vascular, and Intravascular Ultrasound Models", cites: [5, 15, 22] }] },
    { title: "Ultrasound Benchmarks, Datasets, and Training Pipelines", subs: [{ title: "Ultrasound Vision-Language Benchmarks and Instruction-Tuned Assistants", cites: [8, 9, 12] }, { title: "Multimodal Positional Reasoning Segmentation Frameworks", cites: [3, 19] }] },
    { title: "Agentic and Robotic Systems with Vision-Language-Action and Ultrasound", subs: [{ title: "Ultrasound-Guided Robotic Assistants and Planning Systems", cites: [7, 35] }, { title: "Echocardiography and Training Agents with Vision-Language Models", cites: [11, 32] }, { title: "Robustness and Foundational Vision-Language-Action Research", cites: [13, 36] }] },
    { title: "Surveys of Vision-Language Models, Medical Agents, and Ultrasound AI", subs: [{ title: "Vision-Language Models and Ultrasound Imaging Surveys", cites: [1, 24] }, { title: "Medical Agents, Robotics, and Surgical AI Surveys", cites: [14, 16, 31] }] },
  ],
}
// The quick-review card shows the first branches of the taxonomy; the rest are counted.
const SHOWN = 5
function quickReviewTaxonomy(brand: Brand, locale: Locale): Capability {
  const data = brand === 'qiewen' ? ultrasoundTaxonomy : hypothesisTaxonomy
  const zh = locale === 'zh'
  const branches = data.branches.map(branch => ({ title: branch.title, cites: branch.subs.reduce((sum, sub) => sum + sub.cites.length, 0) }))
  return {
    kind: 'taxonomy',
    title: zh ? '快速综述 · AI Survey' : 'Quick review · AI Survey',
    text: zh ? '一次深度检索，只读摘要，几分钟生成领域分类图。' : 'One deep search over abstracts: a taxonomy of the field in minutes.',
    root: data.root,
    branches: branches.slice(0, SHOWN),
    more: Math.max(0, branches.length - SHOWN),
    refs: zh ? data.refs + ' 篇参考文献 · ' + branches.length + ' 个研究方向' : data.refs + ' references · ' + branches.length + ' directions',
    link: zh ? '查看完整综述' : 'Read the full survey',
    url: brand === 'qiewen'
      ? 'https://qiewenpaper.com/zh/survey/survey-on-ultrasound-vla-and-vlm-articles-20260228'
      : 'https://www.wispaper.ai/' + locale + '/survey/hypothesis-generation-20260210',
  }
}

// The citation, search tree, outline and evidence note follow the same review.
function literatureV4(brand: Brand, locale: Locale): LitV4 {
  const zh = locale === 'zh'
  const qiewen = brand === 'qiewen'
  const B = shortName(brand)
  const sp = qiewen ? B : ' ' + B + ' '
  const docTitle = zh ? '海洋云增亮：证据与不确定性' : 'Marine cloud brightening: evidence and uncertainty'
  const sources = [
    { number: 2, doi: '10.1029/2019AV000111', title: 'Substantial Cloud Brightening From Shipping in Subtropical Low Clouds',
      authors: 'Diamond, Director, Eastman, Possner, Wood', journal: 'AGU Advances', year: 2020,
      claim: zh ? '卫星观测显示，航道上空的低云在气溶胶增加后反射更多阳光。'
        : 'Satellites show that low clouds over a shipping lane reflect more sunlight as aerosol levels rise.' },
    { number: 3, doi: '10.1126/science.abd3980', title: 'Aerosol-cloud-climate cooling overestimated by ship-track data',
      authors: 'Glassmeier, Hoffmann, Johnson, Yamaguchi, Carslaw, Feingold', journal: 'Science', year: 2021,
      claim: zh ? '云的含水量和覆盖面积随后会发生调整，抵消部分增亮效应。因此，基于船迹的估计可能高估降温效果。'
        : 'Cloud water and cover then change, offsetting some of that brightening. Ship tracks may therefore overstate the cooling.' },
  ]
  const figureLink = qiewen ? undefined : { label: zh ? '看案例：综述 + 概览图' : 'See a case: review plus overview figure', url: 'https://www.wispaper.ai/app/agent/8f681472-691e-42da-bc4a-7adb4ab4ec01' }
  if (!zh) return {
    proof: { heading: 'Every reference is real, down to each field',
      lead: 'Authors, year, venue and DOI are copied from search results, never written from memory. Click any citation to open the source.',
      docTitle, docLabel: 'Review excerpt', sectionTitle: '3.2 Cloud adjustments',
      sources, sourceLabel: 'Cited source', viewSource: 'View cited source', fields: { authors: 'Authors', year: 'Year', journal: 'Journal' }, open: 'Open the paper',
      points: [{ title: 'Real from the first draft', text: 'Every paper arrives with its details from the search, so you edit an argument instead of hunting for references.' },
        { title: 'Check any citation in one click', text: 'Each reference opens the published paper, so checking before you cite takes seconds.' },
        { title: 'Missing details are flagged', text: 'If a detail cannot be found, the review says so instead of inventing a plausible page number.' }] },
    caps: { heading: 'Searches wider, goes further, reads deeper', lead: 'Check how closely prior work matches your idea, or explore each subtopic to compare methods.',
      cards: [
        { title: 'Splits the topic into sub-questions', text: 'Searching each subtopic helps uncover key papers that the original keywords might miss.' },
        { title: 'A review structured for your field', text: 'Introduce the topic and explain the methods or how studies are grouped. Compare findings, discuss challenges and limitations, then outline future directions and draw conclusions.' },
        { title: 'Reads the full text', text: 'Body, figures and conclusions, not just the abstract. Each paper gets an evidence note on what the claims rest on.' },
      ],
      split: { window: 'Search plan', query: 'The cooling effect of marine cloud brightening',
        branches: ['Ship tracks and satellite observations', 'Climate models and cooling estimates', 'Sampling bias and uncertainty'] },
      outline: { window: 'Review outline', docTitle, sections: ['Background: marine clouds', 'Framework: data and models', 'Comparing cooling estimates', 'Limits of ship-track evidence', 'Future work: longer records', 'Conclusions'] },
      note: { window: 'Evidence note', paper: 'Glassmeier et al. · 2021', source: 'Source: full text', rows: [['Body', 'Changes in cloud water offset some brightening'], ['Figures', 'Ship tracks compared with longer-term estimates'], ['Conclusion', 'Ship tracks overstate the cooling effect']] } },
    after: { heading: 'After the review, keep going',
      lead: 'The literature review is part of the WisPaper research agent, which keeps working in the background on long tasks.',
      figure: { title: 'Draw the framework figure', text: 'Ask for a mechanism figure from the review structure and get one ready for your slides.',
        window: 'Marine cloud brightening', ask: 'Draw a mechanism diagram for sections 2–4 of the review.',
        stages: ['Aerosols', 'Cloud droplets', 'Cloud albedo', 'Adjustments'], file: 'Evidence overview', link: figureLink },
      project: { title: 'Pick up in the same project', text: 'New conversations in a project read what is already there, so there is no need to re-upload files or explain again.',
        window: 'Projects', name: 'Marine cloud brightening', chats: ['Literature review', 'Find research gaps'],
        ask: 'Help me find research gaps in this review.', reading: 'Project files reviewed', files: ['Review', 'Citation checks', 'Evidence overview'], link: 'Find research ideas' } },
    howto: { heading: 'Describe your topic in one sentence and get a literature review you can use',
      intro: 'See where studies agree, where they differ, and what remains unanswered.',
      steps: [
        { title: 'State your question', text: 'Describe your topic in one sentence. No need to come up with keywords: if the question is broad, WisPaper breaks it into 2–3 smaller ones.' },
        { title: 'Find relevant studies', text: 'The search automatically finds and screens representative papers for each subtopic. Start with the closest matches to check for prior work, or expand to 20 or more papers for a review.' },
        { title: 'Group studies by approach', text: 'Instead of summarizing one paper at a time, the review groups studies by method and perspective. A diagram shows how the approaches fit together.' },
        { title: 'Find disagreements and gaps', text: 'See what each line of research concludes, where findings conflict and why. An unanswered question can be the starting point for your own study.' },
        { title: 'Trace each claim to its source', text: 'Each finding points to a specific paper, with the conditions it applies to and the version cited, so you can check the evidence before you cite it.' },
      ],
      modes: [
        { title: 'Quick mode', text: 'Get a concise review and a diagram of the main approaches in minutes. Use it to get your bearings or check for similar work.' },
        { title: 'Standard mode', text: 'Search each subtopic in depth and draw on full texts for a more complete review. Use it when writing a proposal or paper.' },
      ] },
    faq: [
      { question: 'How do I compare research from my country and abroad in a thesis proposal?',
        answer: 'Break your topic into specific questions. For each one, compare where findings agree, where they differ and what evidence is missing. This helps you explain what your study will add.',
        example: 'For example: “Review how generative AI feedback affects university students’ writing in English. Compare how studies in China and elsewhere measure improvement, and cite the papers behind each finding.”', resource: reviewFaqResources.survey },
      { question: 'Can AI invent references in a literature review? How do I check them?',
        answer: 'Yes. AI can invent a reference or cite a real paper for a claim it does not support. Look up the title or DOI to confirm the paper exists, then check the claim against the original. WisPaper citations link to their sources and flag missing details for verification.' },
      { question: 'How can I find out whether someone has already studied my thesis topic?',
        answer: 'Search for the key concepts using synonyms in both Chinese and English. Compare the closest studies with yours: who or what did they study, which methods did they use and what did they find? No results does not mean the topic is new.', resource: reviewFaqResources.search },
      { question: 'How do I limit my literature review to studies from the past five years?',
        answer: 'Specify the publication period, population and type of study. Say what to leave out as well.',
        example: 'For example: “Include only empirical studies published in the past five years that focus on university students. Exclude studies of primary or secondary school students.”' },
      { question: 'Can I cite an abstract in a literature review if I cannot get the full paper?',
        answer: 'Use the abstract for screening and cite only what it explicitly reports. For a specific claim about methods, figures or limitations, check the full text. Try an open version from the journal, a copy in the author’s repository or access through your library.' },
      { question: 'Should I choose a quick review or a deep review?',
        answer: 'Choose Quick review (formerly AI Survey) to get your bearings: it uses abstracts to produce a short overview and a diagram of the main research areas. Choose Deep review to compare methods and findings: it searches each sub-question and compares the evidence across papers, using full texts where available.' },
    ],
  }
  return {
    proof: { heading: '每一条引用都真实可查，细到每个字段',
      lead: '作者、年份、期刊、DOI 逐字取自检索结果，不凭记忆填写。点开任意一条引用，直达原刊。',
      docTitle, docLabel: '综述原文', sectionTitle: '3.2 云的调整效应',
      sources, sourceLabel: '引用来源', viewSource: '查看引用来源', fields: { authors: '作者', year: '年份', journal: '期刊' }, open: '直达原刊',
      points: [{ title: '初稿里的引用就是真的', text: '每篇论文连同作者、期刊、DOI 一起从检索带进综述，不用再逐条找来源。' },
        { title: '写进论文前，点一下就能核对', text: '每条引用都链接到原刊，核对一条只要几秒。' },
        { title: '缺失的字段标为待核验', text: '检索里找不到的信息会直接告诉你，而不是凭空补一个看似合理的页码。' }] },
    caps: { heading: '检索更全，找得更远，读得更深', lead: '想判断选题是否有人做过，可以先查最接近的工作；要比较不同方法，再按子问题深入读。',
      cards: [
        { title: '多维拆解搜索', text: '把选题拆成多个子方向分别检索，找出只用原关键词容易漏掉的关键文献。' },
        { title: '符合学科惯用的综述结构', text: '引言交代研究背景，再说明方法或分类框架。正文比较研究发现、讨论挑战与局限，最后指出未来方向并归纳结论。' },
        { title: '精读全文', text: '正文、图表和结论都读，而不是只读摘要；每篇论文附证据笔记，写明依据在哪里。' },
      ],
      split: { window: '多维检索', query: '海洋云增亮的降温效应', branches: ['船迹与卫星观测', '气候模型与效应估计', '样本偏差与不确定性'] },
      outline: { window: '综述目录', docTitle, sections: ['研究背景：海洋低云与气候', '分类框架：观测与模拟', '增亮效应的证据比较', '挑战与局限：船迹样本偏差', '未来方向：长期观测', '结论'] },
      note: { window: '证据笔记', paper: 'Glassmeier 等 · 2021', source: '来源：全文', rows: [['正文', '云水调整会抵消部分增亮'], ['图表', '对照船迹与更长时间尺度的估计'], ['结论', '船迹数据高估降温效应']] } },
    after: { heading: '综述之后，接着做',
      lead: '文献综述是' + (qiewen ? '切问学术' : ' WisPaper ') + '学术 Agent 的一项功能，Agent 能在后台持续完成长任务。',
      figure: { title: '画一张框架主图', text: '导师要一张综述框架图？接着说一句，就能得到可放进 PPT 的结构图。',
        window: '海洋云增亮', ask: '按综述第 2–4 节，画一张机制图',
        stages: ['气溶胶', '云滴', '云反照率', '调整效应'], file: '证据概览图', link: figureLink },
      project: { title: '在同一个项目里接着找创新点', text: '同一方向的对话放进一个项目，新对话会自动读取已有内容，不用重新上传文件、交代背景。',
        window: '项目', name: '海洋云增亮', chats: ['文献综述', '找创新点'],
        ask: '基于这篇综述，帮我找创新点', reading: '已读取项目资料', files: ['综述正文', '引用核查', '证据概览图'], link: '去找创新点' } },
    howto: { heading: '一句话说清你的课题，拿到一篇能直接用的文献综述',
      intro: '看清已有研究的共识、分歧和空白。',
      steps: [
        { title: '说出你的问题', text: '用一句话描述课题就行，不用自己凑关键词。范围太大时，会帮你拆成 2–3 个子问题。' },
        { title: '自动检索与筛选', text: '按子方向分别检索，补齐各条路线的代表性文献。只是查新就先看最接近的几篇，要写综述就扩展到 20 篇以上。' },
        { title: '按研究路线归类', text: '按方法和观点分组，不逐篇复述。同时生成一张分类图，各条路线一眼就能看清。' },
        { title: '找出分歧和空白', text: '写出每条路线的主要结论、彼此矛盾的地方和原因，以及还没解决的问题。你的选题切入点往往就在这里。' },
        { title: '引用可追溯', text: '结论对应到具体文献，并注明适用条件和论文版本，方便你核对、放心引用。' },
      ],
      modes: [
        { title: '快速模式', text: '几分钟出一份简明综述和分类图，适合快速摸底、查新。' },
        { title: '标准模式', text: '分方向深度检索，可以精读全文，生成更完整的综述，适合开题和写论文。' },
      ] },
    faq: [
      { question: '开题报告里的国内外研究现状怎么写？',
        answer: '先把选题拆成几个具体问题，再围绕每个问题比较国内外研究：哪些结论一致，哪些还有分歧，哪些问题还缺少证据。这样比逐篇罗列“谁做了什么”更容易写出自己的研究切入点。',
        example: '例如：“请梳理生成式 AI 反馈对大学生英语写作的影响，比较国内外研究如何衡量写作进步，并列出每项结论对应的论文。”', resource: reviewFaqResources.survey },
      { question: 'AI 写文献综述会编造参考文献吗？怎么核实？',
        answer: '有可能。AI 可能编造文献，也可能引用真实论文，却写出原文不支持的结论。先用题名或 DOI 确认论文存在，再读原文核对它是否支持这条论断。' + sp + '的引用可以点开查看来源，缺失的字段会标为“待核验”。' },
      { question: '怎么查我的论文选题有没有人做过？',
        answer: '把选题拆成几个核心概念，为每个概念列出中英文同义词，换几组词检索。挑出最接近的论文，比较研究对象、方法和结论，看它们回答的是不是同一个问题。没搜到不等于没人做过。', resource: reviewFaqResources.search },
      { question: '怎么限定文献综述的范围，只看近五年的研究？',
        answer: '写明发表时间、研究对象和研究类型，也列出要排除的范围。',
        example: '例如：“只看近五年发表、以大学生为对象的实证研究，排除面向中小学生的研究。”' },
      { question: '写文献综述时找不到论文全文，只有摘要能引用吗？',
        answer: '摘要可以用来初筛，也可以引用其中明确写出的信息。涉及具体方法、数据或适用条件时，要回到全文核实。可以找期刊的开放版本、作者存档，或通过图书馆获取全文。' },
      { question: '写文献综述，该选快速综述还是深度综述？',
        answer: '刚接触一个领域，想先看有哪些研究方向，选快速综述（原 AI Survey）：根据摘要生成简短综述和分类图。要比较不同研究的方法、结论和分歧，选深度综述：按子问题检索，有全文时精读全文，逐篇对照证据。' },
    ],
  }
}

// Screen recordings of three WisPaper literature review cases (1360×800, H.264). They show the
// WisPaper interface, so 切问 pages do not use them.
function recordings(brand: Brand, locale: Locale) {
  if (brand === 'qiewen') return undefined
  const zh = locale === 'zh'
  const agent = 'https://www.wispaper.ai/app/agent/'
  return [
    { title: zh ? '腕戴睡眠监测设备的准确性' : 'Wrist-worn sleep trackers vs PSG', summary: zh ? '医学 · 对比多导睡眠图，附证据表和引用核查' : 'Medicine · evidence table and citation audit',
      src: '/feature-seo/videos/literature-review-01.mp4', duration: 'PT11S', url: agent + 'a7f01cb9-f86c-471f-b307-d79f9d839dea' },
    { title: zh ? '大语言模型在策略蒸馏综述' : 'On-policy distillation for LLMs', summary: zh ? '计算机科学 · 380 篇论文，附引用网络' : 'Computer science · 380 papers and a citation network',
      src: '/feature-seo/videos/literature-review-02.mp4', duration: 'PT10S', url: agent + 'e60bed7d-e235-4fbd-920b-510d4784dbff' },
    { title: zh ? '海洋云增亮：证据与不确定性' : 'Marine cloud brightening: evidence and uncertainty', summary: zh ? '地球科学 · 综述 + 概览图' : 'Earth science · review plus overview figure',
      src: '/feature-seo/videos/literature-review-03.mp4', duration: 'PT13S', url: agent + '8f681472-691e-42da-bc4a-7adb4ab4ec01' },
  ]
}

function literatureV3(brand: Brand, locale: Locale): LitV3 {
  const zh = locale === 'zh'
  const B = shortName(brand)
  // Latin brand names take spaces inside Chinese text; 切问 does not.
  const sp = brand === 'qiewen' ? B : ' ' + B + ' '
  const data = brand === 'qiewen' ? ultrasoundTaxonomy : hypothesisTaxonomy
  const SHOW = 5
  const citation = { cite: '[3]', title: 'Aerosol-cloud-climate cooling overestimated by ship-track data', url: 'https://doi.org/10.1126/science.abd3980',
    fields: [[zh ? '作者' : 'Authors', 'Glassmeier, Hoffmann, Johnson, Yamaguchi, Carslaw, Feingold'], [zh ? '年份' : 'Year', '2021'],
      [zh ? '期刊' : 'Venue', 'Science'], ['DOI', '10.1126/science.abd3980']] as [string, string][] }
  if (!zh) return {
    proof: { kicker: 'Real references · near-zero hallucinations', heading: 'Every paper and every citation detail comes from real search',
      lead: 'Authors, year, venue and DOI are copied from search results, never filled in from memory. Every reference in the review links straight to the source.',
      fieldNote: 'from search results', open: 'Open the source', caption: 'A real reference from a published review case',
      contrast: 'General AI tools can invent references that look right but do not exist. In a thesis, that is academic misconduct.',
      citation, pending: { label: 'To verify', field: 'Volume and pages', text: 'Missing from the search record, so the field is left empty and flagged, not guessed.' } },
    video: { heading: 'See how a review comes together, from a real case', lead: 'From the question to the finished review, without editing.',
      title: 'From question to delivered review', placeholder: 'Screen recording coming soon', recordings: recordings(brand, 'en'), uploadDate: '2026-12-03',
      labels: { ask: 'The request', work: 'What the agent did', result: 'What it delivered', more: 'More real cases' } },
    points: { heading: 'Searches wider, digs further, reads deeper', lead: 'Start with the closest studies for a novelty check, or search each subtopic for a broader review.',
      cards: [
        { kind: 'split', title: 'Multi-angle search', text: 'Searching each sub-question helps uncover key papers that the original keywords might miss.', caption: 'Example: the research directions of a published review' },
        { kind: 'retry', title: 'Keeps searching when blocked', text: 'When a paper is paywalled, it does not stop or skip it. It changes strategy and finds the closest open-access version or preprint.', caption: 'From the processing notes of real replays' },
        { kind: 'read', title: 'Reads the full text', text: 'Body, figures and conclusions, not just the abstract. Each paper gets an evidence note saying what the claims rest on.', caption: 'Evidence notes in a review' },
      ],
      split: { root: data.root, branches: data.branches.slice(0, SHOW).map(b => b.title), more: Math.max(0, data.branches.length - SHOW) },
      retry: [{ state: 'fail', text: 'Publisher PDF blocked (403)' }, { state: 'turn', text: 'Change strategy: look for open-access copies and preprints' }, { state: 'ok', text: '19 full texts retrieved via Europe PMC and PLoS' }],
      read: { full: 'Source: full text', fullWhere: 'Section 4 · Figure 3 · Table 2', abstract: 'Source: abstract only (full text unavailable)' } },
    scenarios: { heading: 'Three common literature review problems, solved', problemLabel: 'The problem', solutionLabel: 'With WisPaper', items: [
      { title: 'Writing a review, afraid of a narrow view or fake references', problem: 'Most AI tools search only what you type and may cite papers that do not exist. If that is caught, it is misconduct.',
        solution: 'WisPaper splits the topic into sub-questions and cross-searches them. Every claim rests on a real paper you can open with one click.' },
      { title: 'Stuck behind a paywall', problem: 'Looking for the latest review on medical LLMs, the key journal paper is paywalled and the AI tool errors out or skips it.',
        solution: 'Iterative search: it notices the block, changes strategy and finds the closest open-access paper or preprint with concrete results.' },
      { title: 'Review done, now your supervisor wants a framework figure', problem: 'Most review tools stop at a block of text. A figure means another tool.',
        solution: 'In the same agent, ask it to draw a mechanism figure from the review structure, and get a figure ready for your slides.',
        link: { label: 'See a case: review plus overview figure', url: 'https://www.wispaper.ai/app/agent/8f681472-691e-42da-bc4a-7adb4ab4ec01' } },
    ] },
    after: { heading: 'After the review, keep going in the same project',
      lead: 'The literature review is one part of the WisPaper research agent, which runs in the background on long tasks such as literature research, paper reproduction and long reviews.',
      items: [
        { title: 'New conversations pick up where you left off', text: 'Put conversations on one topic in a project. A new conversation reads what is already there, so there is no need to re-upload files or explain the background again.', example: '“Find research gaps based on the review above”' },
        { title: 'One task per conversation, one topic per project', text: 'Keep the review, idea discovery and paper review in separate conversations so nothing gets lost in a long thread, and keep different topics in different projects.' },
      ], link: 'Find research ideas' },
  }
  return {
    proof: { kicker: '真实文献 · 文献与引用近乎零幻觉', heading: '每一篇文献、每一个引用字段，都来自真实检索',
      lead: '作者、年份、期刊、DOI 逐字取自检索结果，不凭记忆填补；写进综述的每条引用，都能一键直达原刊核对。',
      fieldNote: '来自检索结果', open: '直达原刊', caption: '示例：公开综述案例中引用的一篇真实论文',
      contrast: '通用 AI 可能编造看似合理、却查不到的文献；写进论文被查出来，就是学术不端。',
      citation, pending: { label: '待核验', field: '卷期页码', text: '检索记录里没有，字段留空并标出，不凭记忆补全。' } },
    video: { heading: '从真实案例，看一篇综述如何写成', lead: '从提问到交付，完整录屏，不剪辑。',
      title: '从提问到交付一篇综述', placeholder: '录屏制作中', recordings: recordings(brand, 'zh'), uploadDate: '2026-12-03',
      labels: { ask: '用户的请求', work: 'Agent 做了什么', result: '交付了什么', more: '更多真实案例' } },
    points: { heading: '检索更全，找得更远，读得更深', lead: '查新时聚焦最接近的工作，写领域综述时按子方向梳理关键文献。',
      cards: [
        { kind: 'split', title: '多维拆解搜索', text: '把选题拆成多个子方向交叉检索，找出只用原关键词容易漏掉的关键文献。', caption: '示例：一篇公开综述拆出的研究方向' },
        { kind: 'retry', title: '多轮自主迭代搜索', text: '遇到没有权限的文献，不卡住也不跳过，自动调整策略，找内容最接近的开放获取文献或预印本。', caption: '来自真实回放的处理记录' },
        { kind: 'read', title: '精读全文', text: '从正文到图表和结论都读，而不是只读摘要；每篇论文附证据笔记，标明依据从哪里来。', caption: '综述里的证据笔记' },
      ],
      split: { root: data.root, branches: data.branches.slice(0, SHOW).map(b => b.title), more: Math.max(0, data.branches.length - SHOW) },
      retry: [{ state: 'fail', text: '出版商 PDF 无权限（403）' }, { state: 'turn', text: '调整策略：查找开放获取版本与预印本' }, { state: 'ok', text: '通过 Europe PMC、PLoS 获取 19 篇全文' }],
      read: { full: '来源：全文', fullWhere: '第 4 节 · 图 3 · 表 2', abstract: '来源：仅摘要（全文不可得）' } },
    scenarios: { heading: '文献综述的三个常见难题，' + sp.trimStart() + '怎么解决', problemLabel: '难题', solutionLabel: sp.trim() + (brand === 'qiewen' ? '的做法' : ' 的做法'), items: [
      { title: '开题写综述，怕视角太窄、漏掉分支、出现假文献', problem: '通用 AI 往往你输入什么就只查什么，还可能编造引用；一旦被查出来，就是学术不端。',
        solution: '自动把选题拆成多个子方向交叉检索，每句结论都有真实文献支撑，可一键核验、直达原刊。' },
      { title: '调研卡在付费墙，关键文献下载不了', problem: '查医疗大模型的最新进展时，顶级期刊的综述没有数据库权限，普通 AI 工具报错或直接跳过。',
        solution: '多轮自主迭代检索：发现无权限后自动调整策略，找出内容最接近、带具体实验数据的开放获取文献或预印本。' },
      { title: '综述写完，导师又要一张框架主图', problem: '多数综述工具输出一篇文字就结束了，画图还得换工具。',
        solution: '在同一个 Agent 里接着说“根据刚才的综述结构画一张机制主图”，直接得到可放进 PPT 汇报的高清结构图。',
        link: brand === 'wispaper' ? { label: '看案例：综述 + 概览图', url: 'https://www.wispaper.ai/app/agent/8f681472-691e-42da-bc4a-7adb4ab4ec01' } : undefined },
    ] },
    after: { heading: '综述之后，在同一个项目里接着做',
      lead: '文献综述是' + (brand === 'qiewen' ? '切问学术' : ' WisPaper ') + '学术 Agent 的一项功能。学术 Agent 能在后台持续运行，完成文献调研、实验复现和长篇综述。',
      items: [
        { title: '新对话自动接上进度', text: '把同一方向的对话放进一个项目，新开对话时会自动读取已有内容，不用重新上传文件、重复交代背景。', example: '“基于前面的综述，帮我找创新点”' },
        { title: '一个任务一个对话，一个方向一个项目', text: '综述、找灵感、评审拆到不同对话里做，避免一个对话太长丢失前面的信息；研究多个方向时各建一个项目，互不串台。' },
      ], link: '去找创新点' },
  }
}

export const moreFeatureText: Record<Feature, Record<Locale, string>> = {
  'idea-discovery': { zh: '从模糊方向到研究计划', en: 'From a vague idea to a plan' },
  'literature-review': { zh: '几分钟得到带引用的综述', en: 'A cited review in minutes' },
  'paper-review': { zh: '投稿前的 AI 审稿', en: 'AI peer review before submission' },
  'nsfc-proposal': { zh: '起草和修改国自然正文', en: 'Draft and revise NSFC sections' },
}

// Workspace details read from each replay (side-panel papers, delivered files, processing time),
// keyed by replay id. File names are shown as plain labels, not the agent's internal file names.
const planSections = (locale: Locale) => locale === 'zh'
  ? ['Idea 概述', '复杂度评估', '实验目标', '资源情况', '实验步骤', '评估方案']
  : ['Idea overview', 'Complexity', 'Goals', 'Resources', 'Experiment steps', 'Evaluation']
function workspace(url: string, locale: Locale): Workspace | undefined {
  const t = (zh: string, en: string) => locale === 'zh' ? zh : en
  const papersTitle = t('搜索结果', 'Search Results')
  const planTitle = t('研究计划', 'Research Plan')
  const id = url.split('/').pop()
  switch (id) {
    case 'e60bed7d-e235-4fbd-920b-510d4784dbff': return { elapsed: '7m45s',
      files: [{ name: t('综述正文', 'Survey'), meta: 'MD · 150.9 KB' }, { name: t('文献整理', 'Literature notes'), meta: 'MD · 408.4 KB' }], fileCount: 5,
      panel: { kind: 'doc', title: t('文献综述', 'Literature review') } }
    case 'a7f01cb9-f86c-471f-b307-d79f9d839dea': return { elapsed: '43m46s',
      files: [{ name: t('证据综述', 'Evidence review'), meta: 'MD · 28.3 KB' }, { name: t('证据表', 'Evidence table'), meta: 'CSV · 12.6 KB' }, { name: t('引用核查报告', 'Citation audit'), meta: 'MD · 188.2 KB' }], fileCount: 3,
      panel: { kind: 'papers', title: papersTitle, papers: [
        { title: 'A performance validation of six commercial wrist-worn wearable sleep-tracking devices for sleep stage scoring compared to polysomnography', status: 'Perfect', info: 'An-Marie Schyvens, Brent Peters, Veerle Ross, Johan Verbraecken - Sleep Advances, 2025', tags: ['Q3', 'IF 2.2'], cited: 17 },
        { title: 'Performance of consumer wrist-worn sleep tracking devices compared to polysomnography: a meta-analysis', status: 'Partial', info: 'Young Jeong Lee, Jae Yong Lee, Yun Jin Kang, Ji Ho Choi - Journal of Clinical Sleep Medicine, 2024', tags: ['Q2', 'IF 3.4'], cited: 15 },
        { title: 'Evaluating Accuracy in Five Commercial Sleep-Tracking Devices Compared to Research-Grade Actigraphy and Polysomnography', status: 'Partial', info: 'Kyle A. Kainec, Jamie Caccavaro, Annika Berlin, Rebecca M. C. Spencer - Sensors, 2024', tags: ['Q2', 'IF 4'], cited: 44 },
      ] } }
    case '8f681472-691e-42da-bc4a-7adb4ab4ec01': return { elapsed: '11m20s',
      files: [{ name: t('综述正文', 'Review'), meta: 'MD · 55.0 KB' }, { name: t('引用核查', 'Citation checks'), meta: 'MD · 10.6 KB' }, { name: t('证据概览图', 'Evidence overview figure'), meta: 'SVG · 28.0 KB' }], fileCount: 7,
      panel: { kind: 'papers', title: papersTitle, papers: [
        { title: 'Model analysis of biases in the satellite-diagnosed aerosol effect on the cloud liquid water path', status: 'Perfect', info: 'Harri Kokkola, Juha Tonttila, Pekka Kolmonen, Antti Arola - Atmospheric Chemistry and Physics, 2025', tags: ['Q1', 'IF 5.7'], cited: 2 },
        { title: 'How Cloud Droplet Number Concentration Impacts Liquid Water Path and Precipitation in Marine Stratocumulus Clouds', status: 'Perfect', info: 'Lukas Zipfel, Hendrik Andersen, Daniel Peter Grosvenor, Jan Cermak - Atmosphere, 2024', tags: ['Q3', 'IF 2.6'], cited: 0 },
        { title: 'Machine-Learning Based Analysis of Liquid Water Path Adjustments to Aerosol Perturbations in Marine Boundary Layer Clouds', status: 'Partial', info: 'Lukas Zipfel, Hendrik Andersen, Jan Cermak - Atmosphere, 2022', tags: ['Q3', 'IF 2.6'], cited: 18 },
      ] } }
    case '0ea48e0e-f18f-4f5f-b783-6b67a764e2be': return { elapsed: '6m23s',
      files: [{ name: t('研究与实验计划', 'Research and experiment plan'), meta: 'MD · 63.8 KB' }, { name: t('文献整理', 'Literature notes'), meta: 'MD · 58.6 KB' }], fileCount: 2,
      panel: { kind: 'doc', title: planTitle, sections: planSections(locale) } }
    case '317b7d5f-f51d-4898-ae60-ab3a1a511b1d': return { elapsed: '25m35s',
      files: [{ name: t('研究与实验计划', 'Research and experiment plan'), meta: 'MD · 39.9 KB' }, { name: t('文献整理', 'Literature notes'), meta: 'MD · 30.2 KB' }], fileCount: 5,
      panel: { kind: 'doc', title: planTitle, sections: planSections(locale) } }
    case 'e4257c81-10dc-422c-b857-a93793601661': return { elapsed: '45m45s',
      files: [{ name: t('研究方案', 'Research proposal'), meta: 'MD · 43.4 KB' }, { name: t('测量路径图', 'Measurement-pathway map'), meta: 'PNG · 1.1 MB' }, { name: t('概览图', 'Overview figure'), meta: 'SVG · 26.6 KB' }], fileCount: 7,
      panel: { kind: 'doc', title: planTitle, sections: planSections(locale) } }
    case 'fb73c55c-6502-4251-8832-5f4d5e993708': return { elapsed: '37m51s',
      files: [{ name: t('评审报告', 'Review report'), meta: 'MD · 60.6 KB' }, { name: t('主张–证据对照表', 'Claim–evidence matrix'), meta: 'MD · 22.5 KB' }, { name: t('事实核查', 'Fact-check audit'), meta: 'MD · 62.7 KB' }], fileCount: 4,
      panel: { kind: 'papers', title: papersTitle, papers: [
        { title: 'Reversible Instance Normalization for Accurate Time-Series Forecasting against Distribution Shift', status: 'Perfect', info: 'Taesung Kim, Jinhee Kim, Jangho Choi, J. Choo - ICLR, 2022', tags: ['CCF-A'], cited: 877 },
      ] } }
    case '6d35a223-2ee2-42c6-bddd-5a58852d63b5': return {
      files: [{ name: t('执行摘要与索引', 'Executive summary'), meta: 'MD · 19.8 KB' }], fileCount: 1,
      panel: { kind: 'doc', title: planTitle } }
    case '3f001d71-68ac-4613-9903-ba71705828ed': return { elapsed: '6m50s',
      files: [{ name: '综述正文', meta: 'MD' }],
      panel: { kind: 'papers', title: papersTitle, papers: [
        { title: 'Meta-path guided policy distillation for resilient coordination in autonomous unmanned swarm', status: 'Perfect', info: 'Xingye Han, Huifang Wang, Yuqing Lin, Siwen Wei - PLOS ONE, 2025', tags: ['Q2', 'IF 2.6'], cited: 0 },
        { title: 'FedHPD: Heterogeneous Federated Reinforcement Learning via Policy Distillation', status: 'Perfect', info: 'Wenzheng Jiang, Ji Wang, Cheston Tan, Flint Xiaofeng Fan - AAMAS, 2025', tags: ['CCF-B'], cited: 0 },
        { title: 'FedCruise: Collaborative Cruise Guidance With Federated Policy Distillation in Multiple Ride-Hailing Platforms', status: 'Partial', info: 'Guolin Sun, Gerald Tietaa Maale, Daniel Ayepah-Mensah, Jun Jiang - IEEE Internet of Things Journal, 2024', tags: ['Q1', 'IF 8.9'], cited: 1 },
      ] } }
    case 'cb94fd9d-7f64-45f6-b8fb-4bcc4f3fcef0': return { elapsed: '9m40s', files: [{ name: '系统综述', meta: 'MD' }], panel: { kind: 'doc', title: '文献综述' } }
    case 'e1943646-356b-4c46-b5dd-70dd5837c448': return { elapsed: '3m34s', files: [{ name: '研究与实验计划', meta: 'MD' }], panel: { kind: 'doc', title: planTitle, sections: planSections('zh') } }
    case '7b392c44-b0c3-45e1-9688-5c09bbd69038': return { files: [{ name: '研究与实验计划', meta: 'MD' }], panel: { kind: 'doc', title: planTitle, sections: planSections('zh') } }
    case '2a4ccfc4-d11a-4147-bcff-ec23a1719547': return { files: [{ name: '研究方案', meta: 'MD' }, { name: '研究与实验计划', meta: 'MD' }], panel: { kind: 'doc', title: planTitle, sections: planSections('zh') } }
    case 'ea004b93-b949-40ad-bd80-54168385b2a5': return { files: [{ name: '立论依据' }, { name: '研究方案' }], panel: { kind: 'doc', title: planTitle } }
  }
  return undefined
}

// Tool steps for each case, condensed from its replay's tool calls and progress notes
// (search counts, full texts parsed, what was checked). Wording is edited for the page.
const CASE_STEPS: Record<string, { zh: string[]; en?: string[] }> = {
  'a7f01cb9-f86c-471f-b307-d79f9d839dea': {
    zh: ['检索论文 · 6 组子问题', '筛掉无关结果，获取开放全文', '读取 19 篇全文，提取证据', '逐篇整理设备型号与一致性指标'],
    en: ['Search papers · 6 facets', 'Drop off-topic hits, fetch open-access PDFs', 'Read 19 full texts and extract evidence', 'Tabulate devices and agreement metrics'] },
  'e60bed7d-e235-4fbd-920b-510d4784dbff': {
    zh: ['检索论文 · 33 组查询', '解析 60 篇全文', '按目标函数与失效模式分组', '生成引用网络，撰写综述'],
    en: ['Search papers · 33 queries', 'Parse 60 full texts', 'Group by objective and failure mode', 'Build the citation network and write'] },
  '8f681472-691e-42da-bc4a-7adb4ab4ec01': {
    zh: ['检索论文 · 15 组查询', '检索结果原样写入引用台账', '解析 31 篇全文，写证据笔记', '无下载权限的论文改用摘要并标注'],
    en: ['Search papers · 15 queries', 'Feed raw results into the citation ledger', 'Parse 31 full texts into evidence notes', 'Fall back to abstracts where downloads are blocked'] },
  '3f001d71-68ac-4613-9903-ba71705828ed': { zh: ['检索在策略蒸馏相关论文', '筛选教师与学生不同系列的实验', '整理代表论文对照表', '撰写综述正文'] },
  'cb94fd9d-7f64-45f6-b8fb-4bcc4f3fcef0': { zh: ['读取上传的 Baker 综述', '检索 30 余篇最新文献', '分析折叠与酶催化的难度差异', '写成 10 章系统综述'] },
}
function caseSteps(url: string, locale: Locale) {
  const steps = CASE_STEPS[url.split('/').pop() ?? '']
  return steps ? (locale === 'en' ? steps.en : steps.zh) : undefined
}

// Replay cases for the case studio, checked against each replay's mode tag or output files.
// mode, outputs and excerpt restate the replay's own card text; nothing here is invented.
const wpAgent = 'https://www.wispaper.ai/app/agent/'
const qwAgent = 'https://qiewenpaper.com/app/agent/'
const englishReplay = (cards: CaseCard[]) => cards.map(card => card.soon ? card : { ...card, replayLabel: '查看英文回放' })

function literatureCases(brand: Brand, locale: Locale): CaseCard[] {
  if (brand === 'qiewen') return [
    { discipline: '计算机科学', title: 'On Policy Distillation 研究工作概述', summary: '梳理理论基础、代表方法与工程框架。', mode: '文献综述',
      outputs: ['综述正文', '代表论文对照表'], excerpt: '重点讨论如何缓解大模型蒸馏中的暴露偏差。',
      url: qwAgent + '3f001d71-68ac-4613-9903-ba71705828ed', topic: '梳理大语言模型在策略蒸馏（on-policy distillation）的最新研究，比较教师和学生来自不同模型系列时的做法。' },
    // Started in idea discovery mode; its delivered output is a 33-paper systematic review.
    { discipline: '生物信息学', title: '蛋白质设计大模型的系统综述', summary: '从结构预测到从头设计，整理 33 篇核心文献。', mode: '系统综述',
      outputs: ['10 章系统综述', '33 篇核心文献'], excerpt: '分析大模型为何在折叠、结合上已有突破，在酶催化上仍然困难。',
      url: qwAgent + 'cb94fd9d-7f64-45f6-b8fb-4bcc4f3fcef0', topic: '综述蛋白质设计大模型的研究进展，从结构预测到从头设计，并分析尚未解决的问题。' },
    { discipline: '医学', title: '更多中文综述案例', summary: '临床与公共卫生方向的综述回放整理中。', soon: true },
  ]
  if (locale === 'zh') return [
    { discipline: '医学', title: '腕戴睡眠监测设备的准确性', summary: '对比多导睡眠图，附证据表和引用核查。', mode: '文献综述', replayElapsed: '9m12s',
      outputs: ['证据综述', '证据表', '引用核查', '模拟同行评审'], excerpt: '区分睡眠–觉醒判断与睡眠分期，分别评估准确性。',
      url: wpAgent + 'a7f01cb9-f86c-471f-b307-d79f9d839dea', topic: '评估腕戴睡眠监测设备与多导睡眠图（PSG）的一致性，区分睡眠–觉醒判断和睡眠分期。' },
    { discipline: '计算机科学', title: '大语言模型在策略蒸馏综述', summary: '基于 380 篇论文，附可追溯的引用网络。', mode: '文献综述',
      outputs: ['综述正文', '380 篇论文语料', '引用网络'], excerpt: '梳理目标函数、失效模式、稳定方法和跨模型系列的师生迁移。',
      url: wpAgent + 'e60bed7d-e235-4fbd-920b-510d4784dbff', topic: '梳理大语言模型在策略蒸馏（on-policy distillation）的研究，包括目标函数、失效模式和稳定方法。' },
    { discipline: '环境科学', title: '海洋云增亮：证据与不确定性', summary: '区分观测与模型推断，附证据图和概览图。', mode: '文献综述',
      outputs: ['综述正文', '引用核查', '证据图', '概览图'], excerpt: '核对原论文后，修订了部分定量说法和适用范围。',
      url: wpAgent + '8f681472-691e-42da-bc4a-7adb4ab4ec01', topic: '梳理海洋云增亮的物理机制和不确定性，区分观测结果、模型推断和未解决的问题。' },
  ]
  return [
    { discipline: 'Medicine', title: 'Wrist-worn sleep trackers vs PSG', summary: 'An evidence review with an evidence table and citation audit.', mode: 'Literature review', replayElapsed: '9m12s',
      outputs: ['Evidence review', 'Evidence table', 'Citation audit', 'Simulated peer review'], excerpt: 'Sleep–wake detection and sleep staging are assessed separately.',
      url: wpAgent + 'a7f01cb9-f86c-471f-b307-d79f9d839dea', topic: 'Review how well wrist-worn sleep trackers agree with polysomnography in adults, separating sleep–wake detection from sleep staging.' },
    { discipline: 'Computer Science', title: 'On-policy distillation for LLMs', summary: 'A survey built on 380 papers with a citation network.', mode: 'Literature review',
      outputs: ['Survey', '380-paper corpus', 'Citation network'], excerpt: 'Objectives, failure modes, stabilisation and cross-family teacher–student transfer.',
      url: wpAgent + 'e60bed7d-e235-4fbd-920b-510d4784dbff', topic: 'Survey on-policy distillation for large language models: objectives, failure modes and stabilisation methods.' },
    { discipline: 'Environmental Science', title: 'Marine cloud brightening', summary: 'Observations separated from model inference.', mode: 'Literature review',
      outputs: ['Review', 'Citation checks', 'Evidence map', 'Overview figure'], excerpt: 'Checking the originals led to revised figures and scope.',
      url: wpAgent + '8f681472-691e-42da-bc4a-7adb4ab4ec01', topic: 'Review the physical mechanisms and uncertainties of marine cloud brightening, separating observations, model inference and open questions.' },
  ]
}

function ideaCases(brand: Brand, locale: Locale): CaseCard[] {
  if (brand === 'qiewen') return [
    { discipline: '心理学', title: '中学生非自杀性自伤与数字媒体压力', summary: '从“数字媒体压力指什么”问起。', mode: '灵感发现',
      outputs: ['研究与实验计划'], excerpt: '提出“补偿–剥夺”视角，研究手机管控、线上归属感与自伤风险的非线性关系。',
      url: qwAgent + 'e1943646-356b-4c46-b5dd-70dd5837c448', topic: '我想研究中学生非自杀性自伤与数字媒体压力之间的关系，但还说不清具体要研究什么。' },
    { discipline: '机械工程', title: '变工况下的轧机减速机故障诊断', summary: '收窄到多传感器可信度评估。', mode: '灵感发现',
      outputs: ['研究思路', '研究与实验计划'], excerpt: '提出工况感知的多传感器可信度评估思路，提高诊断可解释性。',
      url: qwAgent + '7b392c44-b0c3-45e1-9688-5c09bbd69038', topic: '变工况下轧机减速机的故障诊断效果不稳定，我想找一个有创新性的研究思路。' },
    { discipline: '计算机科学', title: 'FaithfulGRPO：提升 RAG 忠实性', summary: '用上下文归因奖励训练 RAG。', mode: '灵感发现',
      outputs: ['研究方案', '研究与实验计划'], excerpt: '用 token 级上下文归因奖励结合 GRPO，并用消融实验和多个基准验证。',
      url: qwAgent + '2a4ccfc4-d11a-4147-bcff-ec23a1719547', topic: '大模型 RAG 在知识冲突时常依赖参数记忆而不是检索内容，我想找一个提升忠实性的研究方向。' },
  ]
  if (locale === 'zh') return englishReplay([
    { discipline: '计算机科学', title: 'APE-RL：让 RAG 更忠实于上下文', summary: '把注意力探针变成 token 级奖励。', mode: '灵感发现',
      outputs: ['研究方案', '可复现的实验计划'], excerpt: '用熵感知的信用分配，把注意力利用信号变成稠密奖励。',
      url: wpAgent + '0ea48e0e-f18f-4f5f-b783-6b67a764e2be', topic: 'RAG 模型生成时常常不忠实于检索到的上下文，我想找一个可以用强化学习改进的研究问题。' },
    { discipline: '化学', title: '绣球花为什么会变蓝', summary: '从花色疑问收窄到配位与堆叠机制。', mode: '灵感发现',
      outputs: ['研究与实验计划'], excerpt: '把“颜色形成”“颜色保持”和“色素是否完好”分开验证。',
      url: wpAgent + '317b7d5f-f51d-4898-ae60-ab3a1a511b1d', topic: '我想弄清绣球花变蓝时铝和辅助色素各起什么作用，并设计一个能用光谱仪验证的实验。' },
    { discipline: '环境科学', title: '颗石藻水华消退时碳去了哪里', summary: '以文献为依据的研究方案。', mode: '灵感发现',
      outputs: ['研究方案', '测量路径图', '概览图', '来源表'], excerpt: '把碳的去向拆成几条可以分别测量的路径。',
      url: wpAgent + 'e4257c81-10dc-422c-b857-a93793601661', topic: '颗石藻水华消退时，碳最终去了哪里？我想把这个问题收窄成可以测量的研究方案。' },
  ])
  return [
    { discipline: 'Computer Science', title: 'APE-RL: context-faithful RAG', summary: 'An attention probe turned into a token-level reward.', mode: 'Idea discovery',
      outputs: ['Research proposal', 'Reproducible experiment plan'], excerpt: 'Entropy-aware credit assignment turns attention use into a dense reward.',
      url: wpAgent + '0ea48e0e-f18f-4f5f-b783-6b67a764e2be', topic: 'RAG models often ignore the retrieved context. I want a research question I could address with reinforcement learning.' },
    { discipline: 'Chemistry', title: 'Why hydrangeas turn blue', summary: 'From a question about colour to coordination and stacking.', mode: 'Idea discovery',
      outputs: ['Research and experiment plan'], excerpt: 'Colour formation, colour retention and pigment integrity are tested separately.',
      url: wpAgent + '317b7d5f-f51d-4898-ae60-ab3a1a511b1d', topic: 'I want to understand how aluminium and a copigment make hydrangeas blue, and design a test I can run with a spectrometer.' },
    { discipline: 'Environmental Science', title: 'Where carbon goes as blooms end', summary: 'A literature-grounded proposal.', mode: 'Idea discovery',
      outputs: ['Proposal', 'Measurement-pathway map', 'Overview figure', 'Source tables'], excerpt: 'Carbon fate is split into pathways that can be measured separately.',
      url: wpAgent + 'e4257c81-10dc-422c-b857-a93793601661', topic: 'Where does carbon go when a coccolithophore bloom ends? I want to narrow this into something I can measure.' },
  ]
}

function reviewCases(brand: Brand, locale: Locale): CaseCard[] {
  const en = locale === 'en'
  const dlinear: CaseCard = { url: wpAgent + 'fb73c55c-6502-4251-8832-5f4d5e993708', discipline: en ? 'Computer Science' : '计算机科学',
    title: en ? 'DLinear vs Transformers: simulated review' : 'DLinear 与 Transformer：模拟同行评审',
    summary: en ? 'Claim–evidence matrix and revision advice.' : '附主张–证据对照表和修改建议。', mode: en ? 'Full review' : '完整评审',
    outputs: en ? ['Review report', 'Claim–evidence matrix', 'Revision advice', 'Citation checks'] : ['评审报告', '主张–证据对照表', '修改建议', '引用核查'],
    excerpt: en ? 'The two model groups saw 336 vs 96 time steps; compare them under matching conditions.' : '两组模型输入长度不同（336 对 96），建议在相同条件下比较。' }
  // 切问 has no Chinese review replay yet; its card names the language, not the sister brand.
  if (brand === 'qiewen') return [
    { ...dlinear, replayLabel: '查看英文原始回放' },
    { discipline: '更多学科', title: '更多中文评审案例', summary: '中文论文的评审回放整理中。', soon: true },
  ]
  const cards: CaseCard[] = [
    dlinear,
    { url: wpAgent + 'a7f01cb9-f86c-471f-b307-d79f9d839dea', discipline: en ? 'Medicine' : '医学',
      title: en ? 'Sleep trackers vs PSG: review with peer review' : '腕戴睡眠监测综述的模拟评审',
      summary: en ? 'An evidence review, then a simulated peer review.' : '先写证据综述，再做一轮模拟评审。', mode: en ? 'Review + peer review' : '综述 + 模拟评审',
      outputs: en ? ['Evidence review', 'Citation audit', 'Simulated peer review'] : ['证据综述', '引用核查', '模拟同行评审'],
      excerpt: en ? 'The finished review is read again from a reviewer’s side.' : '综述完成后，再从审稿人的角度检查一遍。' },
    { discipline: en ? 'More fields' : '更多学科', title: en ? 'More review cases' : '更多评审案例',
      summary: en ? 'More review replays are on the way.' : '更多学科的评审回放整理中。', soon: true },
  ]
  return en ? cards : englishReplay(cards)
}

function proposalCases(brand: Brand, locale: Locale): CaseCard[] {
  const en = locale === 'en'
  // Neither site has a public NSFC replay yet; education grant applications are shown and labelled as such.
  if (brand === 'qiewen') return [
    { discipline: '教育学 · 课题申请书', title: '生成式 AI 赋能中学综合实践课程', summary: '立项依据与研究方案（非国自然）。', mode: '课题申请书',
      outputs: ['立论依据', '研究方案'], excerpt: '计划在至少三所中学开展准实验，比较课程实施后的变化。',
      url: qwAgent + 'ea004b93-b949-40ad-bd80-54168385b2a5', request: '撰写“生成式 AI 赋能中学综合实践活动课程”的项目申请书。' },
    { discipline: '国自然', title: '国自然申请书案例', summary: '青年科学基金、面上项目的回放整理中。', soon: true },
  ]
  const cards: CaseCard[] = [
    { discipline: en ? 'Education · Grant application' : '教育学 · 课题申请书', title: en ? 'PRISM: AI scaffolding for school inquiry' : 'PRISM：中学探究课的 AI 支架系统',
      summary: en ? 'A grant-ready package (not NSFC).' : '完整的课题申请材料（非国自然）。', mode: en ? 'Grant application' : '课题申请书',
      outputs: en ? ['Grant package', '97 verified references'] : ['课题申请材料', '97 条已核对文献'],
      excerpt: en ? 'Teacher-governed, stage-aware support that does not replace student reasoning.' : '由教师主导、按探究阶段提供支架，不替代学生思考。',
      url: wpAgent + '6d35a223-2ee2-42c6-bddd-5a58852d63b5',
      request: en ? 'Prepare a district education research grant application on generative AI for middle-school inquiry.' : '为区、市级教育科研课题撰写申请材料：生成式 AI 支持中学探究学习。' },
    { discipline: en ? 'NSFC' : '国自然', title: en ? 'NSFC proposal cases' : '国自然申请书案例',
      summary: en ? 'Young Scientists and General Program replays are on the way.' : '青年科学基金、面上项目的回放整理中。', soon: true },
  ]
  return en ? cards : englishReplay(cards)
}
