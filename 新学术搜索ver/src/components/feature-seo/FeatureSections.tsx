import React from 'react';
import { ArrowRight, ArrowUpRight, Check, FileText, X } from 'lucide-react';
import type { Feature, Locale } from './content';
import { featureIcons } from './featureIcons';
import { resolveFeatureHref } from './FeatureLandingLayout';
import { useFeatureScope } from './FeatureSpecimenScope';
import { moreFeatureText, type LandingCopy } from './landingContent';
import { featureLabels, type FeatureRoute } from './routes';
import { sourceSlugs } from './sourceRoutes';
import './feature-sections.css';

// What the task produces, drawn as a document so crawlers and readers get the same text.
export function FeatureOutputPreview({ copy }: { copy: LandingCopy }) {
  const { id } = useFeatureScope();
  const { output } = copy;
  return <section className="fx-output" aria-labelledby={id('fx-output-title')}><div className="fx-inner fx-output-inner">
    <div className="fx-output-copy">
      <h2 id={id('fx-output-title')}>{output.heading}</h2>
      <p className="fx-lead">{output.intro}</p>
      <dl className="fx-points">{output.points.map(point => <div key={point.title}>
        <dt><Check size={16} strokeWidth={2.4} aria-hidden="true"/>{point.title}</dt><dd>{point.text}</dd>
      </div>)}</dl>
    </div>
    <figure className="fx-doc">
      <div className="fx-doc-bar">
        <FileText size={16} aria-hidden="true"/><strong>{output.previewTitle}</strong>
        <span>{output.previewMeta}</span>
      </div>
      <ol className="fx-doc-rows" role="list">{output.rows.map(row => <li key={row.title}>
        <span className="fx-tag" data-tone={row.tone ?? 'plain'}>{row.tag}</span>
        <div><b>{row.title}{row.note && <span className="fx-note">{row.note}</span>}</b><p>{row.text}</p></div>
      </li>)}</ol>
      <figcaption>{output.previewNote}</figcaption>
    </figure>
  </div></section>;
}

export function FeatureHowItWorks({ copy }: { copy: LandingCopy }) {
  const { id } = useFeatureScope();
  return <section className="fx-how" aria-labelledby={id('fx-how-title')}><div className="fx-inner">
    <h2 id={id('fx-how-title')}>{copy.stepsHeading}</h2>
    <ol className="fx-how-steps" role="list">{copy.steps.map((step, index) => <li key={step.title}>
      <span className="fx-how-number" aria-hidden="true">{index + 1}</span>
      <h3>{step.title}</h3><p>{step.text}</p>
    </li>)}</ol>
  </div></section>;
}

export function FeatureAudience({ copy, locale }: { copy: LandingCopy; locale: Locale }) {
  const { id } = useFeatureScope();
  const zh = locale === 'zh';
  const ours = copy.eyebrow.split(' · ')[0];
  const generic = zh ? '通用 AI 聊天工具' : 'General AI chatbot';
  return <section className="fx-audience" aria-labelledby={id('fx-audience-title')}><div className="fx-inner">
    <h2 id={id('fx-audience-title')}>{copy.audienceHeading}</h2>
    <ul className="fx-cards" role="list">{copy.audiences.map(item => <li key={item.title}>
      <h3>{item.title}</h3><p>{item.text}</p>
    </li>)}</ul>
    <h2 className="fx-compare-title" id={id('fx-compare-title')}>{copy.compareHeading}</h2>
    <table className="fx-compare" aria-labelledby={id('fx-compare-title')}>
      <thead><tr>
        <th scope="col"><span className="fs-visually-hidden">{zh ? '对比项' : 'Aspect'}</span></th>
        <th scope="col" className="fx-compare-ours">{ours}</th>
        <th scope="col">{generic}</th>
      </tr></thead>
      <tbody>{copy.compare.map(row => <tr key={row.label}>
        <th scope="row">{row.label}</th>
        <td className="fx-compare-ours" data-label={ours}><Check size={15} strokeWidth={2.4} aria-hidden="true"/>{row.ours}</td>
        <td data-label={generic}><X size={15} strokeWidth={2.2} aria-hidden="true"/>{row.generic}</td>
      </tr>)}</tbody>
    </table>
  </div></section>;
}

const order: Feature[] = ['idea-discovery', 'literature-review', 'paper-review', 'nsfc-proposal'];

export function FeatureMoreTools({ page }: { page: FeatureRoute }) {
  const { id, preview, basePath } = useFeatureScope();
  const { feature, locale } = page;
  const zh = locale === 'zh';
  const href = (path: string) => resolveFeatureHref('./' + path, preview ? basePath : undefined);
  return <section className="fx-more" aria-labelledby={id('fx-more-title')}><div className="fx-inner">
    <h2 id={id('fx-more-title')}>{zh ? '更多科研功能' : 'More research tools'}</h2>
    <ul className="fx-more-grid" role="list">
      {order.filter(item => item !== feature).map(item => {
        const Icon = featureIcons[item];
        return <li key={item}><a href={href(item)}>
          <span className="fx-more-icon"><Icon size={18} strokeWidth={1.8} aria-hidden="true"/></span>
          <strong>{featureLabels[item][locale]}</strong><span>{moreFeatureText[item][locale]}</span>
          <ArrowRight className="fx-more-arrow" size={16} aria-hidden="true"/>
        </a></li>;
      })}
      <li><a href={href(sourceSlugs.search)}>
        <span className="fx-more-icon"><ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true"/></span>
        <strong>{zh ? '学术搜索' : 'Scholar Search'}</strong>
        <span>{zh ? '用一句话检索论文' : 'Search papers in plain language'}</span>
        <ArrowRight className="fx-more-arrow" size={16} aria-hidden="true"/>
      </a></li>
    </ul>
  </div></section>;
}

export function FeatureClosingCta({ copy, page }: { copy: LandingCopy; page: FeatureRoute }) {
  const { id, preview, basePath } = useFeatureScope();
  const target = page.feature === 'paper-review' ? '#fs-task' : '#fs-topic';
  return <section className="fx-closing" aria-labelledby={id('fx-closing-title')}><div className="fx-inner">
    <h2 id={id('fx-closing-title')}>{copy.ctaHeading}</h2>
    <p>{copy.ctaText}</p>
    <a className="fx-closing-button" href={resolveFeatureHref(target, preview ? basePath : undefined)}>
      {copy.ctaLabel}<ArrowRight size={17} aria-hidden="true"/>
    </a>
  </div></section>;
}
