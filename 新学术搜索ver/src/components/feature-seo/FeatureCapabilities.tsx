import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check, ChevronRight, FileText, TriangleAlert } from 'lucide-react';
import type { Locale } from './content';
import { useFeatureScope } from './FeatureSpecimenScope';
import type { Capability, LandingCopy } from './landingContent';
import './feature-capabilities.css';

// Output section in the style of the DeepSeek Harness capability grid. Each card builds up its
// demo once when it scrolls into view, then stays finished. Only the point of each card is text;
// supporting detail is drawn as skeleton bars so the key line stands out. The static HTML (and
// reduced motion) shows every card finished.

const TICK = 650;

function stepsOf(cap: Capability) {
  switch (cap.kind) {
    case 'doc': return cap.lines.length;
    case 'process': return cap.rows.length + 2;
    case 'table': return cap.rows.length;
    case 'files': return cap.files.length;
    case 'reveal': return cap.lines.length + 1;
    case 'chat': return cap.turns.length;
    case 'taxonomy': return cap.branches.length + 2;
  }
}

const at = (i: number): CSSProperties => ({ ['--i' as string]: i });
const Bar = ({ width }: { width: number }) => <span className="cap-sk" style={{ width: width + '%' }} aria-hidden="true"/>;

function Demo({ cap, step }: { cap: Capability; step: number }) {
  switch (cap.kind) {
    case 'doc': return <div className="cap-doc">
      <p className="cap-doc-title"><FileText size={14} aria-hidden="true"/>{cap.docTitle}</p>
      {cap.lines.map((line, i) => <div key={i} className={'cap-line cap-line-' + line.t} data-on={i < step || undefined} style={at(i)}>
        {line.tag && <span className="cap-tag" data-tone={line.tone ?? 'plain'}>{line.tag}</span>}
        {line.text ? <span className="cap-line-text">{line.text}</span>
          : <span className="cap-line-sk">{(line.sk ?? []).map((width, j) => <Bar key={j} width={width}/>)}</span>}
      </div>)}
    </div>;
    case 'process': {
      const shown = Math.max(0, step - 1);
      const finished = step >= cap.rows.length + 2;
      return <div className="cap-process">
        <div className="cap-prompt" data-on={step >= 1 || undefined}>{cap.prompt}</div>
        <ul role="list">{cap.rows.map((row, i) => <li key={i} data-on={i < shown || undefined} data-state={row.state ?? 'ok'} style={at(i)}>
          {row.state === 'warn' ? <TriangleAlert size={13} aria-hidden="true"/> : <Check size={13} strokeWidth={2.6} aria-hidden="true"/>}
          <b>{row.label}</b>
        </li>)}</ul>
        <p className="cap-result" data-on={finished || undefined}><Check size={14} strokeWidth={2.6} aria-hidden="true"/>{cap.done}</p>
      </div>;
    }
    case 'table': return <div className="cap-table-wrap"><table className="cap-table">
      <thead><tr>{cap.head.map((cell, i) => <th key={i} scope="col">{cell ?? <Bar width={40}/>}</th>)}</tr></thead>
      <tbody>{cap.rows.map((row, i) => <tr key={i} data-on={i < step || undefined} style={at(i)}>
        {row.map((cell, j) => <td key={j}>{cell ?? <Bar width={[70, 56, 64, 48][i % 4]}/>}</td>)}
      </tr>)}</tbody>
    </table></div>;
    case 'files': return <div className="cap-files">{cap.files.map((file, i) =>
      <div key={i} className="cap-file" data-on={i < step || undefined} style={at(i)}>
        <FileText size={18} aria-hidden="true"/><div><b>{file}</b><Bar width={38}/></div>
      </div>)}
    </div>;
    case 'reveal': return <div className="cap-reveal">
      <p className="cap-reveal-claim">{cap.claim}</p>
      <div className="cap-disclosure" data-open={step >= 1 || undefined}>
        <p className="cap-disclosure-head"><ChevronRight size={14} aria-hidden="true"/>{cap.summary}</p>
        <ul role="list">{cap.lines.map((line, i) => <li key={i} data-on={i < step - 1 || undefined} style={at(i)}>
          {typeof line === 'number' ? <Bar width={line}/> : line}
        </li>)}</ul>
      </div>
    </div>;
    case 'chat': return <div className="cap-chat">{cap.turns.map((turn, i) =>
      <p key={i} className={'cap-turn cap-turn-' + turn.who} data-on={i < step || undefined} style={at(i)}>{turn.text}</p>)}
    </div>;
    // The survey's own taxonomy: the root, then its research directions with citation counts.
    case 'taxonomy': return <div className="cap-tax">
      <div className="cap-tax-tree">
        <div className="cap-tax-root" data-on={step >= 1 || undefined}><span>Taxonomy</span><b>{cap.root}</b></div>
        <ol className="cap-tax-branches" role="list">{cap.branches.map((branch, i) => <li key={branch.title} data-on={i < step - 1 || undefined} style={at(i)}>
          <span className="cap-tax-name">{branch.title}</span><span className="cap-tax-count">{branch.cites}</span>
        </li>)}
          {cap.more > 0 && <li className="cap-tax-more" data-on={step >= cap.branches.length + 2 || undefined}>+{cap.more}</li>}
        </ol>
      </div>
      <p className="cap-tax-foot" data-on={step >= cap.branches.length + 2 || undefined}>
        <span>{cap.refs}</span>
        <a href={cap.url} target="_blank" rel="noreferrer">{cap.link}<ArrowUpRight size={13} aria-hidden="true"/></a>
      </p>
    </div>;
  }
}

function CapabilityCard({ cap }: { cap: Capability }) {
  const node = useRef<HTMLElement>(null);
  const total = stepsOf(cap);
  // Start finished so the server and first client render match; the demo rewinds once on screen.
  const [step, setStep] = useState(total);
  const [armed, setArmed] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = node.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    setArmed(true); setStep(0);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setPlaying(true); observer.disconnect(); }
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || step >= total) return;
    const timer = window.setTimeout(() => setStep(step + 1), TICK);
    return () => window.clearTimeout(timer);
  }, [playing, step, total]);
  return <article className="cap-card" ref={node} data-armed={armed || undefined} data-seen={playing || undefined}>
    <header>
      <h3>{cap.title}</h3>
      <p>{cap.text}</p>
    </header>
    <div className="cap-stage"><Demo cap={cap} step={step}/></div>
  </article>;
}

export default function FeatureCapabilities({ copy }: { copy: LandingCopy; locale: Locale }) {
  const { id } = useFeatureScope();
  return <section className="fx-output cap-section" aria-labelledby={id('fx-output-title')}><div className="fx-inner">
    <header className="cap-intro">
      <h2 id={id('fx-output-title')}>{copy.output.heading}</h2>
      <p className="fx-lead">{copy.output.intro}</p>
    </header>
    <div className="cap-grid">{(copy.capabilities ?? []).map(cap => <CapabilityCard key={cap.title} cap={cap}/>)}</div>
    <p className="cap-note">{copy.output.previewNote}</p>
  </div></section>;
}
