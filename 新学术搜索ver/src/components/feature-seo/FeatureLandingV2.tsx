import React, { useState } from 'react';
import { ArrowUp, Check, FileUp, X } from 'lucide-react';
import type { FeatureContent, Locale } from './content';
import type { Composer } from './FeatureTaskForm';
import { useFeatureScope } from './FeatureSpecimenScope';
import type { LandingCopy } from './landingContent';
import './feature-landing-v2.css';
import './feature-tail.css';
import { rv, useReveal } from './reveal';

// Sections of the conversion-first template: advantages and the closing input.
// The case player lives in FeatureCaseStudio, the output demos in FeatureCapabilities.

export function FeatureAdvantages({ copy, content, locale, tableOnly = false }: { copy: LandingCopy; content: FeatureContent; locale: Locale; tableOnly?: boolean }) {
  const { id } = useFeatureScope();
  const zh = locale === 'zh';
  const reveal = useReveal<HTMLElement>();
  const ours = copy.eyebrow.split(' · ')[0];
  const generic = zh ? '通用 AI 聊天工具' : 'General AI chatbot';
  return <section className="v2-advantages" aria-labelledby={id('v2-adv-title')} {...(tableOnly ? reveal : {})}><div className="fx-inner">
    {!tableOnly && <>
      <h2 id={id('v2-adv-title')}>{copy.advantagesHeading ?? copy.compareHeading}</h2>
      <ul className="v2-adv-cards" role="list">{(copy.advantages ?? content.benefits).map(item => <li key={item.title}>
      <h3>{item.title}</h3><p>{item.text}</p>
      </li>)}</ul>
    </>}
    {/* A visible heading, so the comparison is readable and indexable, not only labelled. */}
    {tableOnly ? <h2 className="v2-compare-title v2-compare-solo rv" id={id('v2-adv-title')}>{copy.compareHeading}</h2>
      : <h3 className="v2-compare-title" id={id('v2-compare-title')}>{copy.compareHeading}</h3>}
    <table className="fx-compare" aria-labelledby={id(tableOnly ? 'v2-adv-title' : 'v2-compare-title')}>
      <thead {...(tableOnly ? { className: "rv", style: rv(560) } : {})}><tr>
        <th scope="col"><span className="fs-visually-hidden">{zh ? '对比项' : 'Aspect'}</span></th>
        <th scope="col" className="fx-compare-ours">{ours}</th>
        <th scope="col">{generic}</th>
      </tr></thead>
      <tbody>{copy.compare.map((row, i) => <tr key={row.label} {...(tableOnly ? { className: "rv", style: rv(660 + i * 120) } : {})}>
        <th scope="row">{row.label}</th>
        <td className="fx-compare-ours" data-label={ours}><Check size={15} strokeWidth={2.4} aria-hidden="true"/>{row.ours}</td>
        <td data-label={generic}><X size={15} strokeWidth={2.2} aria-hidden="true"/>{row.generic}</td>
      </tr>)}</tbody>
    </table>
  </div></section>;
}

export function FeatureAudienceCards({ copy }: { copy: LandingCopy }) {
  const { id } = useFeatureScope();
  return <section className="fx-audience" aria-labelledby={id('fx-audience-title')}><div className="fx-inner">
    <h2 id={id('fx-audience-title')}>{copy.audienceHeading}</h2>
    <ul className="fx-cards" role="list">{copy.audiences.map(item => <li key={item.title}>
      <h3>{item.title}</h3><p>{item.text}</p>
    </li>)}</ul>
  </div></section>;
}

// The closing call repeats the hero input; submitting hands the text to the hero form.
export function FeatureClosingInput({ copy, composer, placeholder, locale, upload = false }: {
  copy: LandingCopy; composer: React.RefObject<Composer | null>; placeholder: string; locale: Locale; upload?: boolean;
}) {
  const { id } = useFeatureScope();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const zh = locale === 'zh';
  const reveal = useReveal<HTMLElement>(0.3);
  const literature = Boolean(copy.litV3);
  return <section className="fx-closing" aria-labelledby={id('fx-closing-title')} {...(literature ? reveal : {})}><div className="fx-inner">
    {literature && <span className="fx-closing-glow" aria-hidden="true"/>}
    <h2 id={id('fx-closing-title')} className={literature ? "rv" : undefined}>{copy.ctaHeading}</h2>
    <p {...(literature ? { className: "rv", style: rv(110) } : {})}>{copy.ctaText}</p>
    {upload ? <button type="button" className="fx-closing-button v2-closing-upload" aria-haspopup="dialog" onClick={() => composer.current?.pickFile()}>
      <FileUp size={17} aria-hidden="true"/>{zh ? '选择 PDF 稿件' : 'Choose a PDF manuscript'}
    </button> : <form className={literature ? "v2-closing-form rv" : "v2-closing-form"} style={literature ? rv(220) : undefined} onSubmit={event => {
      event.preventDefault();
      if (!text.trim()) { setError(zh ? '请先写下你的研究主题。' : 'Enter your research topic first.'); return; }
      setError(''); composer.current?.launchWith(text);
    }}>
      <div className={'fs-input-surface' + (error ? ' has-error' : '')}>
        <label htmlFor={id('fs-topic-closing')} className="fs-visually-hidden">{copy.ctaLabel}</label>
        <textarea id={id('fs-topic-closing')} className="v2-closing-input" rows={2} value={text} placeholder={placeholder}
          aria-invalid={!!error || undefined} aria-describedby={error ? id('fs-closing-error') : undefined}
          onChange={event => { setText(event.target.value); setError(''); }}
          onKeyDown={event => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
              event.preventDefault(); event.currentTarget.form?.requestSubmit();
            }
          }}/>
        <button className="fs-submit" type="submit" aria-label={copy.ctaLabel} title={copy.ctaLabel} aria-haspopup="dialog">
          <ArrowUp size={21} strokeWidth={2} aria-hidden="true"/>
        </button>
      </div>
      {error && <p className="fs-error" role="alert" id={id('fs-closing-error')}>{error}</p>}
    </form>}
  </div></section>;
}
