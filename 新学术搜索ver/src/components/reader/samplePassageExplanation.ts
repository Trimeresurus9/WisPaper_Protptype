import { mockSentencePairs } from '../../data/mockSentences';
import type { Passage } from './readerAnnotations';

interface ReadingGloss {
  terms: string[];
  sentences?: number[];
  zh: string;
  en: string;
}

const glosses: ReadingGloss[] = [
  {
    terms: ['sequence transduction', 'sequence transduction model', 'sequence transduction models', 'encoder-decoder', 'encoder-decoder architecture', '序列转换'],
    sentences: [4, 15, 19],
    zh: '机器翻译是一种序列转换任务：输入是一串源语言词，输出是一串目标语言词，长度可以不同。编码器先读懂输入，解码器再利用它的表示逐步生成译文。',
    en: 'Translation is a sequence transduction task. The input words and the translated words form two sequences whose lengths may differ. An encoder represents the input, and a decoder uses that representation to produce the translation.',
  },
  {
    terms: ['transformer', 'the transformer', 'attention is all you need'],
    sentences: [1, 6, 13],
    zh: 'Transformer 用注意力让序列中相隔很远的词直接交换信息。例如处理代词时，模型可以查看句子开头的名词，建立二者之间的联系。',
    en: 'The Transformer uses attention to connect distant words directly. When representing a pronoun, for example, the model can draw on a noun much earlier in the sentence.',
  },
  {
    terms: ['attention', 'attention mechanism', 'attention mechanisms', '注意力机制'],
    sentences: [5, 11, 12, 29, 30, 31],
    zh: '在翻译中，生成一个目标词可能需要参考几个不同的源词。注意力为这些位置分配权重，再把它们的信息组合起来，作为当前词的上下文。',
    en: 'Producing one translated word may require information from several source words. Attention gives those positions different weights and combines their representations into a context for that word.',
  },
  {
    terms: ['machine translation tasks', 'parallelizable', 'parallelization', 'parallel training', '并行训练'],
    sentences: [7, 49],
    zh: '训练时，多个词的位置可以同时计算，从而减少必须依次执行的步骤。这解释了计算方式的变化；实际节省的时间还取决于任务规模与硬件。',
    en: 'During training, many token positions can be processed together. That reduces the number of steps that must run in sequence. The time saved also depends on task size and hardware.',
  },
  {
    terms: ['recurrent', 'recurrence', 'recurrent network', 'recurrent networks', 'recurrent neural networks', 'rnn', '循环神经网络'],
    sentences: [9, 10],
    zh: '循环网络按顺序读取输入，每一步都接收前一步留下的状态。因此，一个词的信息要传到很远的位置，往往要经过许多中间步骤。',
    en: 'A recurrent network reads the input in order, passing a state from one step to the next. Information from an early word may therefore cross many steps to reach a distant word.',
  },
  {
    terms: ['encoder', 'continuous representations', '编码器'],
    sentences: [16],
    zh: '编码器把每个输入词转换成一组数值。这些数值也包含上下文信息，所以同一个词在不同句子中可以得到不同的表示。',
    en: 'The encoder turns each input token into a numeric representation informed by its context. The same word can therefore acquire different representations in different sentences.',
  },
  {
    terms: ['decoder', '解码器'],
    sentences: [17, 26, 27],
    zh: '解码器根据已生成的词和编码器提供的原文信息，预测下一个词。重复这个过程就形成完整的输出序列。',
    en: 'The decoder predicts the next token using the output so far and information from the encoder. Repeating this step builds the output sequence.',
  },
  {
    terms: ['feed-forward network', 'encoder stack', 'sub-layers', '前馈网络'],
    sentences: [14, 18, 20, 21, 22],
    zh: '一层先用自注意力汇集其他词的信息，再用前馈网络分别加工每个位置的表示。堆叠多层后，后一层可以继续处理前一层已整合的信息。',
    en: 'Self-attention mixes information across tokens. A feed-forward network then transforms each position separately. Stacking layers lets the next layer build on information that has already been combined.',
  },
  {
    terms: ['residual connection', 'residual connections', 'layer normalization', 'layernorm', '残差连接', '层归一化'],
    sentences: [23, 24, 25, 28],
    zh: '子层学习对输入做多大的调整，再把这个调整加回输入。相加的两项需要维度一致；随后的层归一化用于调整特征的尺度。',
    en: 'The sublayer learns an update that is added back to the input. The two terms need matching dimensions for that sum. Layer normalization then adjusts the scale of the features.',
  },
  {
    terms: ['scaled dot-product attention', 'dot product', 'dot products', 'softmax', 'queries', 'keys', 'values', 'key-value pairs', '点积注意力'],
    sentences: [32, 33, 34, 35, 36, 37, 38],
    zh: '查询向量表示当前位置需要什么信息，键向量用于匹配，值向量携带可提取的内容。点积分数经过缩放和 softmax 转成权重，权重决定从各个值中取多少信息。',
    en: 'A query represents what a position is looking for. Keys are compared with it, and values carry the information to retrieve. Scaling and softmax turn the comparison scores into weights for combining the values.',
  },
  {
    terms: ['multi-head attention', 'multi-head self-attention', 'attention head', 'representation subspaces', '多头注意力'],
    sentences: [39, 40, 41, 42, 43, 44],
    zh: '每个注意力头用自己学到的变换来比较词，因此不同的头可以关注不同关系。把各个头的结果拼接并投影后，同一位置的表示就能结合多种关系。',
    en: 'Each head learns its own transformation for comparing tokens, so different heads can attend to different relationships. Their results are joined and projected into one representation at each position.',
  },
  {
    terms: ['self-attention', 'long-range dependencies', 'path length', 'computation complexity', 'computational complexity', '自注意力', '长距离依赖'],
    sentences: [45, 46, 47, 48, 50, 51, 52],
    zh: '自注意力可以在一层内连接两个相隔很远的位置，缩短信息传递路径。权衡是每个位置都可能与所有位置比较，长序列会带来更高的计算开销。',
    en: 'Self-attention can connect two distant positions within a single layer, shortening the information path. Comparing each position with every other one can make long sequences expensive to process.',
  },
  {
    terms: ['bert', 'bidirectional encoder representations from transformers', 'deep bidirectional representations'],
    zh: 'BERT 在表示一个词时同时利用它左右两侧的上下文。例如，判断 bank 指河岸还是银行时，两侧出现的词都可以提供线索。',
    en: 'BERT uses context on both sides of a word to represent it. For example, words before and after “bank” can help distinguish a riverbank from a financial institution.',
  },
  {
    terms: ['gan', 'gans', 'generative adversarial networks', 'adversarial process'],
    zh: '生成器学习合成样本，判别器学习区分真实样本和生成样本。训练时，判别器给出的信号帮助生成器调整下一次生成的结果。',
    en: 'A generator learns to produce samples while a discriminator learns to distinguish generated samples from real ones. Feedback from the discriminator guides updates to the generator.',
  },
];

function normalized(text: string) {
  return text.toLowerCase().replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();
}

export function samplePassageExplanation(passage: Passage, zh: boolean): string {
  const text = normalized(passage.text);
  const term = text.replace(/^[“"'(]+|[”"'),.;:。；，]+$/g, '');
  let entry = glosses.find(gloss => gloss.terms.includes(term));
  if (!entry && text.length >= 8) {
    const sentence = mockSentencePairs.find(line => {
      if (line.page !== passage.page || line.elementId.includes('-fill-')) return false;
      const original = normalized(line.original);
      const translation = normalized(line.translation);
      return original.includes(text) || translation.includes(text)
        || (original.length > 10 && text.includes(original))
        || (translation.length > 6 && text.includes(translation));
    });
    const number = Number(sentence?.id.replace('sent-', ''));
    entry = glosses.find(gloss => gloss.sentences?.includes(number));
  }
  if (entry) return zh ? entry.zh : entry.en;
  return zh ? '暂无这段原文的示例释义。' : 'No example explanation is available for this passage.';
}
