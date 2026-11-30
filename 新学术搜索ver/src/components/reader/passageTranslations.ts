import { mockSentencePairs } from '../../data/mockSentences';
import type { Passage } from './readerAnnotations';

export type TargetLanguage = 'en' | 'zh';
type Translation = { text: string; target: TargetLanguage; contextual?: boolean };

// Reader terminology for short selections that fall inside a longer aligned sentence.
const terminology: [string, string][] = [
  ['attention', '注意力'], ['attention mechanism', '注意力机制'], ['attention mechanisms', '注意力机制'],
  ['self-attention', '自注意力'], ['multi-head attention', '多头注意力'], ['scaled dot-product attention', '缩放点积注意力'],
  ['sequence transduction', '序列转换'], ['sequence transduction models', '序列转换模型'],
  ['the dominant sequence transduction models', '主流的序列转换模型'],
  ['recurrent neural networks', '循环神经网络'], ['convolutional neural networks', '卷积神经网络'],
  ['neural networks', '神经网络'], ['an encoder and a decoder', '一个编码器和一个解码器'],
  ['encoder', '编码器'], ['decoder', '解码器'], ['machine translation', '机器翻译'],
  ['the Transformer', 'Transformer 模型'], ['Transformer', 'Transformer 模型'],
  ['language modeling', '语言建模'], ['training time', '训练时间'], ['training', '训练'],
  ['layer normalization', '层归一化'], ['residual connections', '残差连接'],
  ['abstract', '摘要'], ['introduction', '引言'], ['model architecture', '模型架构'],
  ['deep learning', '深度学习'], ['generative adversarial networks', '生成对抗网络'],
];
const aligned = mockSentencePairs.filter(row => !row.elementId.includes('-fill-'));
const normalize = (text: string) => text.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu, ' ').replace(/(?<=\p{Script=Han}) (?=\p{Script=Han})/gu, '').replace(/[.!?。！？]+$/u, '');

export function findPassageTranslation(passage: Passage, readLine: (id: string) => string | null): Translation | null {
  const selected = normalize(passage.text);
  if (!selected) return null;
  const target = /\p{Script=Han}/u.test(passage.text) ? 'en' : 'zh';
  const from = target === 'zh' ? 'original' : 'translation';
  const to = target === 'zh' ? 'translation' : 'original';
  const term = terminology.find(pair => normalize(pair[target === 'zh' ? 0 : 1]) === selected);
  if (term) return { text: term[target === 'zh' ? 1 : 0], target };

  // Check whole sentences by content, including text selected from an uploaded PDF.
  for (let start = 0; start < aligned.length; start++) {
    let original = '';
    const output: string[] = [];
    for (let i = start; i < aligned.length; i++) {
      original += (i === start || target === 'en' ? '' : ' ') + aligned[i][from];
      const prefix = normalize(original);
      if (!selected.startsWith(prefix)) break;
      output.push(aligned[i][to]);
      if (selected === prefix) return { text: output.join(target === 'zh' ? '' : ' '), target };
    }
  }

  // Other paper previews reuse the sample's span IDs. Verify the actual rendered text
  // before borrowing the surrounding sentence from the bilingual sample.
  const context: string[] = [];
  const parts: string[] = [];
  for (const segment of passage.segments) {
    const source = readLine(segment.elementId);
    const sentence = aligned.find(row => row.id === segment.elementId);
    if (!source || !sentence || source !== sentence[from]) return null;
    parts.push(source.slice(segment.start, segment.end));
    context.push(sentence[to]);
  }
  return context.length && normalize(parts.join(target === 'zh' ? ' ' : '')) === selected
    ? { text: context.join(target === 'zh' ? '' : ' '), target, contextual: true } : null;
}

type Availability = 'unavailable' | 'downloadable' | 'downloading' | 'available';
type LanguagePair = { sourceLanguage: string; targetLanguage: TargetLanguage };
type Monitor = { addEventListener(type: 'downloadprogress', handler: (event: { loaded: number }) => void): void };
export interface LocalTranslator {
  availability(pair: LanguagePair): Promise<Availability>;
  create(options: LanguagePair & { signal: AbortSignal; monitor: (monitor: Monitor) => void }): Promise<{
    translate(text: string, options: { signal: AbortSignal }): Promise<string>; destroy(): void;
  }>;
}
interface LocalDetector {
  availability(): Promise<Availability>;
  create(options: { signal: AbortSignal }): Promise<{
    detect(text: string, options: { signal: AbortSignal }): Promise<{ detectedLanguage: string; confidence: number }[]>; destroy(): void;
  }>;
}
export const browserTranslation = () => window as Window & { Translator?: LocalTranslator; LanguageDetector?: LocalDetector };

export async function sourceLanguageFor(text: string, signal: AbortSignal): Promise<string | null> {
  if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)) return 'ja';
  if (/\p{Script=Hangul}/u.test(text)) return 'ko';
  if (/\p{Script=Han}/u.test(text)) return 'zh';
  const detector = browserTranslation().LanguageDetector;
  try {
    if (detector && await detector.availability() === 'available') {
      const instance = await detector.create({ signal });
      try {
        const [result] = await instance.detect(text, { signal });
        if (result?.confidence >= 0.55 && result.detectedLanguage !== 'und') return result.detectedLanguage;
      } finally { instance.destroy(); }
    }
  } catch (error) { if (signal.aborted) throw error; }
  // The offline fallback only infers English from common English words.
  return /\b(the|a|an|and|of|to|from|with|we|are|in|is|our|this|these|that|learning|attention|networks?|models?|using)\b/i.test(text) ? 'en' : null;
}
