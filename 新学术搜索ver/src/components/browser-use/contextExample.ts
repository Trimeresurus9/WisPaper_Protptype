import type { ContextTurn, History } from './context';
import { historyLabel, historyTokens, recall } from './context';

export type ExampleAnswer = {
  answer: string;
  process: { summary: string; lines: string[] };
  tools: ContextTurn['tools'];
};

type Example = [question: string, answer: string, action: string, result: string, tokens: number];
const zh: Example[] = [
  ['把这项研究叫作「云杉」。我想看文献问答里的引用错误，第一步怎么做？',
    '先区分两类错误：没找到证据，以及找到了证据却引用不当。只看最终答案，很难判断该改检索还是生成。',
    '检索文献', '按检索失败和引用不当整理研究方法', 12600],
  ['先限定在中文论文问答，评估集怎么抽样？',
    '按问题需要的证据数量分层。先各抽 50 道单篇和跨篇问题，记录参考答案对应的原文段落。',
    '读取评估方案', '对照单篇和跨篇问题的标注方式', 9200],
  ['想把检索和生成拆开测，给我一个成本低的对照方案。',
    '用同一批问题跑两次：一组提供人工核对的段落，一组使用实际检索结果。两组固定模型、提示词和证据长度。',
    '对照实验设计', '核对证据来源、模型和输入长度', 10400],
  ['一句话里引用了两篇文章，怎么算对？',
    '把句子拆成可验证的主张，逐条核对引用。两篇文章合起来才能支撑的主张，标记为联合支持，并保留两处原文。',
    '比对标注规范', '检查联合支持和部分支持的边界', 8600],
  ['组会上只展示一张图。怎样让大家看懂是哪一步出了问题？',
    '用一张配对点图。每行是一类问题，两个点分别表示提供人工证据和使用检索证据时的引用准确率。\n\n两点相距越远，越值得先排查检索环节。如果两点都偏低，就回看主张拆分和引用是否匹配。',
    '整理评估指标', '按问题类型对齐两组结果，保留逐条核查记录', 7600],
];
const en: Example[] = [
  ['Let’s call this study “Spruce”. How should we investigate citation errors in literature Q&A?',
    'Separate missing evidence from misuse of retrieved evidence. The answer alone cannot tell us whether to improve retrieval or generation.',
    'Literature search', 'Grouped methods by source of error', 12600],
  ['Limit it to Chinese papers. How should we sample questions?',
    'Stratify by the number of sources needed. Sample 50 single-paper and 50 cross-paper questions and record their supporting passages.',
    'Read evaluation plans', 'Compared annotation schemes', 9200],
  ['How can we test retrieval separately from generation on a small budget?',
    'Run the same questions with manually verified passages and with retrieved passages. Keep the model, prompt and evidence length fixed.',
    'Compare designs', 'Checked sources, model and input length', 10400],
  ['What if one sentence cites two papers?',
    'Split the sentence into verifiable claims. Mark evidence as joint support when both papers are needed and keep both passages.',
    'Check guidelines', 'Compared partial and joint support', 8600],
  ['I have room for one chart at the lab meeting. How can I show where the errors come from?',
    'Use a paired dot plot, one row per question type. Plot citation accuracy for verified and retrieved evidence.\n\nA wide gap suggests checking retrieval first. If both scores are low, review claim boundaries and citation matching.',
    'Organize metrics', 'Aligned both conditions by question type', 7600],
];

export function exampleConversation(english: boolean) {
  return (english ? en : zh).flatMap(([question, answer, name, result, tokens]) => [
    { role: 'user' as const, text: question },
    {
      role: 'agent' as const, text: question, status: 'done' as const,
      example: {
        answer,
        tools: [{ name, result, tokens }],
        process: { summary: name + ' · ' + result, lines: [name, result, tokens.toLocaleString('en-US') + ' Tokens'] },
      },
    },
  ]);
}

export function exampleReply(query: string, history: History, english: boolean): ExampleAnswer {
  const source = historyLabel(history, english);
  const detail = history.turns[history.turns.length - 1]?.answer ?? history.summary?.split('\n').pop() ?? '';
  return {
    answer: recall(query, history, english) ?? (english ? 'From the previous discussion: ' : '根据上轮讨论：') + detail.split('\n')[0].slice(0, 150),
    tools: [],
    process: {
      summary: (english ? 'Used: ' : '本轮参考：') + source,
      lines: [source, historyTokens(history).toLocaleString('en-US') + ' Tokens',
        ...(history.summary?.split('\n') ?? []), ...history.turns.map(turn => turn.question)],
    },
  };
}
