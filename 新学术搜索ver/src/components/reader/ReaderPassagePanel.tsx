import React, { useEffect, useRef } from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { mockSentencePairs } from '../../data/mockSentences';
import type { Passage } from './readerAnnotations';
import { samplePassageExplanation } from './samplePassageExplanation';
import './reader-passage-panel.css';

export { samplePassageExplanation };

export interface PassageQuestion {
  id: string;
  passage: Passage;
  prompt: string;
}

export interface PassageTurn {
  prompt: string;
  answer: string;
}

export function samplePassageAnswer(passage: Passage, question: string, zh: boolean) {
  const text = passage.text.replace(/\s+/g, ' ').trim();
  const matched = mockSentencePairs.find(sentence =>
    sentence.page === passage.page &&
    (text.includes(sentence.original) || (text.length >= 4 && sentence.original.includes(text))),
  );
  const topic = matched?.original ?? text;
  if (/evidence|limitation|prove|证据|局限|证明|依据/i.test(question)) {
    if (/two machine translation tasks/i.test(topic)) {
      return zh
        ? '作者报告了两项机器翻译任务的结果，并比较了翻译质量和训练时间。要判断差距有多大，还需要查看实验表中的得分、硬件和训练设置。'
        : 'The authors report results on two translation tasks, comparing quality and training time. The score tables, hardware and training setup would tell us how large the difference was.';
    }
    return zh
      ? '可以从这段原文确认作者的表述。若要评价证据强弱，还需要对照文中的实验条件、比较对象和测量结果。'
      : 'This passage establishes what the authors say. To assess the evidence, check the study conditions, the comparison group and the reported measurements.';
  }
  if (/encoder|decoder|编码器|解码器/i.test(topic) && /example|举例|例子/i.test(question)) {
    return zh
      ? '以英译中为例，编码器先把英文输入转换成一组表示，解码器再参考这些表示，逐个生成中文词。这里的输入与输出长度可以不同。'
      : 'In English-to-Chinese translation, an encoder turns the English words into representations. A decoder uses them to produce Chinese tokens one at a time. The two sequences can have different lengths.';
  }
  return samplePassageExplanation(passage, zh);
}

export function PassageTranscript({ passage, turns, zh }: { passage: Passage; turns: PassageTurn[]; zh: boolean }) {
  const lastTurn = useRef<HTMLElement>(null);
  useEffect(() => {
    if (turns.length > 1) lastTurn.current?.scrollIntoView({ block: 'nearest' });
  }, [passage, turns.length]);
  return (
    <div className="wp-passage-thread" role="log" aria-label={zh ? '划词问答' : 'Passage conversation'} aria-live="polite">
      <div className="wp-passage-source">
        <span><FileText size={13} />{zh ? `第 ${passage.page} 页` : `Page ${passage.page}`}</span>
        <blockquote>{passage.text}</blockquote>
      </div>
      {turns.map((turn, index) => (
        <section key={index} ref={index === turns.length - 1 ? lastTurn : undefined} className="wp-passage-turn">
          <p className="wp-passage-question">{turn.prompt}</p>
          <div className="wp-passage-reply">
            <span><Sparkles size={14} /> {zh ? '示例回答' : 'Example response'}</span>
            <p>{turn.answer}</p>
          </div>
        </section>
      ))}
    </div>
  );
}
