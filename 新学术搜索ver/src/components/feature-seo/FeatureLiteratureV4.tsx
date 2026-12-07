import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Check, FileText, FolderOpen, List, MessageSquare, Search, Zap } from 'lucide-react';
import { useFeatureScope } from './FeatureSpecimenScope';
import { resolveFeatureHref } from './FeatureLandingLayout';
import type { LitV4 } from './landingContent';
import './feature-literature-v4.css';

// Literature review, fourth round. Layout follows clawsgo.ai: a left-aligned heading and one line,
// then cards whose tinted stage holds a small product window cropped by the card edge. Static:
// nothing enters on scroll; only hover and links respond.

// 1 · Real references: a review paragraph with its citation opened field by field.
export function Lit4Proof({ proof }: { proof: LitV4['proof'] }) {
  const { id } = useFeatureScope();
  const { citation } = proof;
  return <section className="l4 l4-proof" aria-labelledby={id('l4-proof-title')}><div className="fx-inner">
    <header className="l4-head">
      <h2 id={id('l4-proof-title')}>{proof.heading}</h2>
      <p>{proof.lead}</p>
    </header>
    <div className="l4-stage l4-stage-proof">
      <div className="l4-doc" aria-hidden="true">
        <p className="l4-doc-meta">{proof.docMeta}</p>
        <p className="l4-doc-title">{proof.docTitle}</p>
        <p className="l4-doc-text">{proof.para.map((part, i) => 't' in part ? <React.Fragment key={i}>{part.t}</React.Fragment>
          : <span key={i} className="l4-doc-cite" data-on={part.on || undefined}>{part.cite}</span>)}</p>
        <span className="l4-sk" style={{ width: '94%' }}/><span className="l4-sk" style={{ width: '88%' }}/><span className="l4-sk" style={{ width: '62%' }}/>
        <span className="l4-sk l4-sk-gap" style={{ width: '91%' }}/><span className="l4-sk" style={{ width: '76%' }}/>
      </div>
      <figure className="l4-cite">
        <div className="l4-cite-head"><span className="l4-cite-no">{citation.cite}</span><b>{citation.title}</b></div>
        <dl>{citation.fields.map(([label, value]) => <div key={label}>
          <dt>{label}</dt><dd>{value}</dd>
          <Check size={13} strokeWidth={2.8} aria-label={proof.fieldNote}/>
        </div>)}</dl>
        <a href={citation.url} target="_blank" rel="noreferrer">{proof.open}<ArrowUpRight size={14} aria-hidden="true"/></a>
      </figure>
    </div>
    <ul className="l4-points" role="list">{proof.points.map(point => <li key={point.title}><h3>{point.title}</h3><p>{point.text}</p></li>)}</ul>
  </div></section>;
}

// 2 · Search coverage, review structure and full-text evidence.
export function Lit4Caps({ caps }: { caps: LitV4['caps'] }) {
  const { id } = useFeatureScope();
  const [split, outline, read] = caps.cards;
  return <section className="l4 l4-caps" aria-labelledby={id('l4-caps-title')}><div className="fx-inner">
    <header className="l4-head">
      <h2 id={id('l4-caps-title')}>{caps.heading}</h2>
      <p>{caps.lead}</p>
    </header>
    <ul className="l4-cards" role="list">
      <li className="l4-card">
        <h3>{split.title}</h3><p>{split.text}</p>
        <div className="l4-stage l4-stage-blue"><div className="l4-win" aria-hidden="true">
          <p className="l4-query"><Search size={13}/>{caps.split.query}</p>
          <p className="l4-root"><span>{caps.split.root}</span></p>
          <ul className="l4-branches">{caps.split.branches.map(b => <li key={b}>{b}</li>)}
            {caps.split.more > 0 && <li className="l4-branches-more">+{caps.split.more}</li>}</ul>
        </div></div>
      </li>
      <li className="l4-card" id={id('review-structure')}>
        <h3>{outline.title}</h3><p>{outline.text}</p>
        <div className="l4-stage l4-stage-violet"><figure className="l4-win">
          <figcaption className="l4-note-title"><List size={13} aria-hidden="true"/>{caps.outline.title}</figcaption>
          <ol className="l4-outline">{caps.outline.sections.map(section => <li key={section}>{section}</li>)}</ol>
        </figure></div>
      </li>
      <li className="l4-card">
        <h3>{read.title}</h3><p>{read.text}</p>
        <div className="l4-stage l4-stage-teal"><div className="l4-win" aria-hidden="true">
          <p className="l4-note-title"><FileText size={13}/>{caps.note.title}</p>
          <span className="l4-note-source">{caps.note.source}</span>
          <dl className="l4-note-rows">{caps.note.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div></div>
      </li>
    </ul>
  </div></section>;
}

// 3 · After the review: the framework figure and the next conversation in the same project.
export function Lit4After({ after }: { after: LitV4['after'] }) {
  const { id, preview, basePath } = useFeatureScope();
  const { figure, project } = after;
  return <section className="l4 l4-after" aria-labelledby={id('l4-after-title')}><div className="fx-inner">
    <header className="l4-head">
      <h2 id={id('l4-after-title')}>{after.heading}</h2>
      <p>{after.lead}</p>
    </header>
    <ul className="l4-cards l4-cards-2" role="list">
      <li className="l4-card">
        <h3>{figure.title}</h3><p>{figure.text}</p>
        {figure.link && <a className="l4-link" href={figure.link.url} target="_blank" rel="noreferrer">{figure.link.label}<ArrowUpRight size={13} aria-hidden="true"/></a>}
        <div className="l4-stage l4-stage-blue"><div className="l4-win" aria-hidden="true">
          <p className="l4-ask">{figure.ask}</p>
          <div className="l4-figure">{figure.boxes.map((box, i) => <React.Fragment key={box}>
            {i > 0 && <ArrowRight size={14} className="l4-figure-arrow"/>}<span>{box}</span>
          </React.Fragment>)}</div>
        </div></div>
      </li>
      <li className="l4-card">
        <h3>{project.title}</h3><p>{project.text}</p>
        <a className="l4-link" href={resolveFeatureHref('./idea-discovery', preview ? basePath : undefined)}>{project.link}<ArrowRight size={13} aria-hidden="true"/></a>
        <div className="l4-stage l4-stage-teal"><div className="l4-win l4-win-split" aria-hidden="true">
          <div className="l4-project">
            <p className="l4-project-name"><FolderOpen size={13}/>{project.name}</p>
            <ul>{project.chats.map((chat, i) => <li key={chat.title} data-on={i === project.chats.length - 1 || undefined}>
              <MessageSquare size={12}/><span>{chat.title}</span><em>{chat.state}</em>
            </li>)}</ul>
          </div>
          <div className="l4-project-chat"><p className="l4-ask">{project.ask}</p><span className="l4-sk" style={{ width: '90%' }}/><span className="l4-sk" style={{ width: '70%' }}/></div>
        </div></div>
      </li>
    </ul>
  </div></section>;
}

// 4 · The five steps and a comparison of review modes.
export function Lit4HowTo({ howto }: { howto: LitV4['howto'] }) {
  const { id } = useFeatureScope();
  return <section className="l4 l4-howto" aria-labelledby={id('l4-howto-title')}><div className="fx-inner">
    <header className="l4-head">
      <h2 id={id('l4-howto-title')}>{howto.heading}</h2>
      <p>{howto.intro}</p>
    </header>
    <ol className="l4-steps">{howto.steps.map((step, i) => <li key={step.title}>
      <span className="l4-step-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      <h3>{step.title}</h3><p>{step.text}</p>
    </li>)}</ol>
    <dl className="l4-howto-modes">{howto.modes.map((mode, i) => {
      const Icon = i === 0 ? Zap : BookOpen;
      return <div key={mode.title}>
        <dt><Icon size={19} strokeWidth={1.8} aria-hidden="true"/>{mode.title}</dt>
        <dd>{mode.text}</dd>
      </div>;
    })}</dl>
  </div></section>;
}
