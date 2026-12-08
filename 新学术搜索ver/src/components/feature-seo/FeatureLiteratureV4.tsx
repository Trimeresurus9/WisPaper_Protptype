import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, FileText, FolderOpen, List, MessageSquare, Search, Zap } from 'lucide-react';
import { useFeatureScope } from './FeatureSpecimenScope';
import { resolveFeatureHref } from './FeatureLandingLayout';
import type { LitV4 } from './landingContent';
import './feature-literature-v4.css';

// 1 · Read the claim alongside its published source.
export function Lit4Proof({ proof }: { proof: LitV4['proof'] }) {
  const { id } = useFeatureScope();
  const [selected, setSelected] = React.useState(3);
  const sourcePaneId = id('citation-source');
  return <section className="l4 l4-proof" aria-labelledby={id('l4-proof-title')}><div className="fx-inner">
    <header className="l4-head">
      <h2 id={id('l4-proof-title')}>{proof.heading}</h2>
      <p>{proof.lead}</p>
    </header>
    <div className="l4-stage-proof" id={id('citation-reader')}>
      <div className="l4-reader">
        <article className="l4-manuscript" aria-labelledby={id('citation-review-title')}>
          <div className="l4-document-label"><span>{proof.docLabel}</span>{proof.sectionTitle}</div>
          <h3 id={id('citation-review-title')}>{proof.docTitle}</h3>
          <div className="l4-passage">
            <p>{proof.sources.map(source => <React.Fragment key={source.number}>
              <span className="l4-claim" data-selected={selected === source.number}>{source.claim}{'\u00a0'}
                <button type="button" className="l4-reference" aria-label={proof.sourceLabel + ' [' + source.number + ']: ' + source.title}
                  aria-pressed={selected === source.number} aria-controls={sourcePaneId}
                  onClick={() => setSelected(source.number)}>{`[${source.number}]`}</button>
              </span>{' '}
            </React.Fragment>)}</p>
            <div className="l4-source-jump">
              <a href={'#' + sourcePaneId}><span className="l4-source-number">[{selected}]</span>{proof.viewSource}</a>
            </div>
          </div>
        </article>
        <aside className="l4-source" id={sourcePaneId} aria-label={proof.sourceLabel} tabIndex={-1}>
          <div className="l4-source-heading" role="status" aria-atomic="true">
            <span className="l4-source-number">[{selected}]</span>{proof.sourceLabel}
          </div>
          <div className="l4-source-pages">{proof.sources.map(source => {
            const active = selected === source.number;
            const fields = [
              [proof.fields.authors, source.authors], [proof.fields.year, source.year],
              [proof.fields.journal, source.journal], ['DOI', source.doi],
            ];
            return <div className="l4-source-page" key={source.number} aria-hidden={!active}>
              <h3 lang="en">{source.title}</h3>
              <dl className="l4-source-fields">{fields.map(([label, value]) => <div key={label}>
                <dt>{label}</dt><dd lang="en">{value}</dd>
              </div>)}</dl>
              <a className="l4-original" href={'https://doi.org/' + source.doi} target="_blank" rel="noreferrer" tabIndex={active ? undefined : -1}>
                {proof.open}<ArrowUpRight size={14} aria-hidden="true"/>
              </a>
            </div>;
          })}</div>
        </aside>
      </div>
    </div>
    <ul className="l4-points" role="list">{proof.points.map(point => <li key={point.title}><h3>{point.title}</h3><p>{point.text}</p></li>)}</ul>
  </div></section>;
}

function CapabilityCard({ tone, title, text, children, id }: {
  tone: 'blue' | 'violet' | 'teal'; title: string; text: string; children: React.ReactNode; id?: string;
}) {
  return <li className="l4-card" id={id}>
    <h3>{title}</h3><p>{text}</p>
    <div className={'l4-stage l4-stage-' + tone}>{children}</div>
  </li>;
}

function Win({ icon: Icon, label, meta, children }: { icon: typeof Search; label: string; meta?: string; children: React.ReactNode }) {
  return <div className="l4-w">
    <div className="l4-w-bar"><Icon size={15} aria-hidden="true"/><h4>{label}</h4>
      {meta && <span className="l4-w-badge">{meta}</span>}
    </div>
    {children}
  </div>;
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
      <CapabilityCard tone="blue" title={split.title} text={split.text}>
        <Win icon={Search} label={caps.split.window}>
          <p className="l4-w-topic l4-w-root">{caps.split.query}</p>
          <ol className="l4-search-tree">{caps.split.branches.map((branch, i) => <li key={branch}>
            <span>{String(i + 1).padStart(2, '0')}</span>{branch}
          </li>)}</ol>
        </Win>
      </CapabilityCard>
      <CapabilityCard tone="violet" title={outline.title} text={outline.text} id={id('review-structure')}>
        <Win icon={List} label={caps.outline.window}>
          <p className="l4-w-topic">{caps.outline.docTitle}</p>
          <ol className="l4-w-toc">{caps.outline.sections.map((section, i) => <li key={section} data-on={i === 2 || undefined}>
            <span>{String(i + 1).padStart(2, '0')}</span>{section}
          </li>)}</ol>
        </Win>
      </CapabilityCard>
      <CapabilityCard tone="teal" title={read.title} text={read.text}>
        <Win icon={FileText} label={caps.note.window} meta={caps.note.source}>
          <p className="l4-w-topic">{caps.note.paper}</p>
          <dl className="l4-w-notes">{caps.note.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </Win>
      </CapabilityCard>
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
