import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check, FileText, Sparkles } from 'lucide-react';
import type { Locale } from './content';
import { useFeatureScope } from './FeatureSpecimenScope';
import type { CaseCard, LandingCopy } from './landingContent';
import './feature-flow.css';

// "How to" as one timeline, following clawsgo.ai's "From a question to a cited deliverable":
// step text on the left, a line with a node per step, and the content on the right with no card
// around it — the request typed out, the tutorial steps as a run log scrolling through a faded
// window, then the deliverable from a real case.
// Every animation is set up front with fixed delays and starts when the section scrolls into view.
// Without JavaScript, or with reduced motion, the timeline is shown finished.

const WORD_MS = 57;   // per word (English), as in the reference
const CHAR_MS = 26;   // per character for Chinese, which has no spaces between words
const ROW_MS = 110;   // log rows arrive and scroll at this rate

const delay = (ms: number): CSSProperties => ({ animationDelay: Math.round(ms) + 'ms' });

// "43m46s" → "43:46"; "1h 12m" style is not used by the replays.
function clock(elapsed?: string) {
  const m = elapsed?.match(/^(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:([\d.]+)s)?$/);
  if (!m) return null;
  const h = +(m[1] ?? 0), min = +(m[2] ?? 0), s = Math.round(+(m[3] ?? 0));
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? h + ':' + pad(min) + ':' + pad(s) : pad(min) + ':' + pad(s);
}

// Tutorial steps the reader does: a title and its points, as a quiet checklist.
function PhaseSteps({ steps, modes, start, zh }: {
  steps: { title: string; points: string[] }[]; modes?: { label: string; text: string }[]; start: number; zh: boolean;
}) {
  let i = 0;
  const next = () => delay(start + (i++) * 120);
  return <div className="flow-you">
    {steps.map(step => <div key={step.title} className="flow-you-step">
      <b className="ilo-item" style={next()} data-tutorial="step">{step.title}</b>
      <ul role="list">{step.points.map(point => <li key={point} className="ilo-item" style={next()}>{point}</li>)}</ul>
    </div>)}
    {modes && <div className="flow-modes ilo-item" style={next()} role="list" aria-label={zh ? '综述模式' : 'Review modes'}>
      {modes.map(mode => <span key={mode.label} role="listitem"><b>{mode.label}</b>{mode.text}</span>)}
    </div>}
  </div>;
}

export default function FeatureFlow({ copy, locale, agentName }: { copy: LandingCopy; locale: Locale; agentName: string }) {
  const { id } = useFeatureScope();
  const root = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);
  const tutorial = copy.tutorial;
  const zh = locale === 'zh';

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    setArmed(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); observer.disconnect(); }
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!tutorial) return null;
  const real = (copy.cases ?? []).filter(card => !card.soon);
  // Prefer a case whose replay records its processing time, so the timestamps are real.
  const phased = !!tutorial.modes;
  const example: CaseCard | undefined = real.find(card => phased ? card.ws?.files.length : card.ws?.elapsed) ?? real[0];
  const end = clock(example?.ws?.elapsed);
  const stamps = end ? ['00:00', '00:01 – ' + end, end] : copy.steps.map((_, i) => 'STEP ' + String(i + 1).padStart(2, '0'));
  const request = example?.request ?? example?.topic ?? '';
  const units = zh ? [...request] : request.split(/(\s+)/);
  const files = example?.ws?.files ?? (example?.outputs ?? []).map(name => ({ name, meta: undefined as string | undefined }));

  // Delay chain, following the reference's order and spacing.
  const typeStart = 620;
  const typeEnd = typeStart + units.length * (zh ? CHAR_MS : WORD_MS / 2);
  const before = tutorial.steps.filter(step => step.phase === 0);
  const after = tutorial.steps.filter(step => step.phase === 2);
  // Your part before the run sits under the request.
  const prepStart = typeEnd + 250;
  const prepRows = before.reduce((n, step) => n + 1 + step.points.length, 0) + (tutorial.modes ? 1 : 0);
  const logStart = phased ? prepStart + prepRows * 120 + 300 : typeEnd + 200;

  const rows: { kind: 'say' | 'tool' | 'file'; text: string; sub?: string }[] = [];
  for (const step of tutorial.steps.filter(item => (item.phase ?? 1) === 1)) {
    rows.push({ kind: 'say', text: step.title, sub: tutorial.toolLabel + (zh ? '：' : ': ') + step.tool });
    for (const point of step.points) rows.push({ kind: 'tool', text: point });
  }
  if (!phased) for (const file of files.slice(0, 2)) rows.push({ kind: 'file', text: file.name, sub: file.meta });
  const scrollStart = logStart + 900;
  const scrollMs = rows.length * ROW_MS;
  const deliverAt = scrollStart + scrollMs + 150;
  const roles = zh ? ['你', 'Agent', '你'] : ['You', 'Agent', 'You'];
  const meta = [!phased && example?.ws?.elapsed, example?.ws?.fileCount ? (zh ? example.ws.fileCount + ' 个产出文件' : example.ws.fileCount + ' output files') : null].filter(Boolean).join(' · ');

  return <section className="flow" ref={root} aria-labelledby={id('flow-title')} data-armed={armed || undefined} data-inview={inView || undefined}>
    <div className="fx-inner">
      <h2 className="ilo-item" id={id('flow-title')}>{tutorial.flowHeading ?? tutorial.heading}</h2>
      <p className="flow-sub ilo-item" style={delay(120)}>{tutorial.intro}</p>

      <div className="flow-grid">
        {/* 1 · describe the task */}
        <div className="flow-step ilo-item" style={delay(220)}>
          {phased ? <p className="flow-role">{roles[0]}</p> : <p className="flow-stamp">{stamps[0]}</p>}
          <h3>{copy.steps[0]?.title}</h3>
          <p>{copy.steps[0]?.text}</p>
        </div>
        <div className="flow-content">
          <span className="flow-line" aria-hidden="true"/>
          <span className="flow-node ilo-pop" style={delay(460)} aria-hidden="true"/>
          <div className="flow-bubble ilo-item" style={delay(480)}>
            {units.map((unit, i) => <span key={i} className="ilo-word" style={delay(typeStart + i * (zh ? CHAR_MS : WORD_MS / 2))}>{unit}</span>)}
            <span className="flow-caret ilo-out" style={delay(typeEnd + 250)} aria-hidden="true"><span className="ilo-blink"/></span>
          </div>
          {before.length > 0 && <PhaseSteps steps={before} modes={tutorial.modes} start={prepStart} zh={zh}/>}
        </div>

        {/* 2 · it works: the tutorial as a run log */}
        <div className="flow-step ilo-item" style={delay(340)}>
          {phased ? <p className="flow-role" data-agent>{roles[1]}</p> : <p className="flow-stamp">{stamps[1]}</p>}
          <h3>{copy.steps[1]?.title}</h3>
          <p>{copy.steps[1]?.text}</p>
        </div>
        <div className="flow-content">
          <span className="flow-line" aria-hidden="true"/>
          <span className="flow-node ilo-pop" style={delay(logStart)} aria-hidden="true"/>
          <p className="flow-agent ilo-item" style={delay(logStart)}><span className="flow-agent-logo" aria-hidden="true"/>{agentName}</p>
          <div className="flow-window ilo-item" style={delay(logStart)}>
            <ol className="flow-log ilo-scroll" role="list" style={{ animationDelay: scrollStart + 'ms', animationDuration: scrollMs + 'ms' }}>
              {rows.map((row, i) => <li key={i} className={'flow-row flow-row-' + row.kind + ' ilo-item'} style={delay(logStart + 200 + i * ROW_MS)}>
                {row.kind === 'say' ? <><b data-tutorial={phased ? "step" : undefined}>{row.text}</b><span>{row.sub}</span></>
                  : <><span className="flow-row-icon" aria-hidden="true">{row.kind === 'file' ? <FileText size={13}/> : <Check size={13} strokeWidth={2.6}/>}</span>
                    <span className="flow-row-text">{row.text}</span>{row.sub && <span className="flow-row-meta">{row.sub}</span>}</>}
              </li>)}
            </ol>
          </div>
        </div>

        {/* 3 · collect the deliverable */}
        <div className="flow-step ilo-item" style={delay(460)}>
          {phased ? <p className="flow-role">{roles[2]}</p> : <p className="flow-stamp">{stamps[2]}</p>}
          <h3>{copy.steps[2]?.title}</h3>
          <p>{copy.steps[2]?.text}</p>
        </div>
        <div className="flow-content flow-content-last">
          <span className="flow-line" aria-hidden="true"/>
          <span className="flow-node ilo-pop" style={delay(deliverAt)} aria-hidden="true"/>
          {example && <div className="flow-deliver">
            {meta && <p className="flow-deliver-meta ilo-item" style={delay(deliverAt)}>{meta}</p>}
            <p className="flow-deliver-title ilo-item" style={delay(deliverAt + 120)}><Sparkles size={15} aria-hidden="true"/>{example.title}</p>
            <ul role="list">{files.slice(0, 2).map((file, i) => <li key={file.name} className="flow-file ilo-item" style={delay(deliverAt + 240 + i * 120)}>
              <FileText size={18} aria-hidden="true"/>
              <span className="flow-file-name"><b>{file.name}</b>{file.meta && <span>{file.meta}</span>}</span>
              {i === 0 && example.url && <a href={example.url} target="_blank" rel="noreferrer">
                {example.replayLabel ?? (zh ? '查看回放' : 'View replay')}<ArrowUpRight size={13} aria-hidden="true"/>
              </a>}
            </li>)}</ul>
            {after.length > 0 && <PhaseSteps steps={after} start={deliverAt + 240 + files.slice(0, 2).length * 120 + 200} zh={zh}/>}
          </div>}
        </div>
      </div>
    </div>
  </section>;
}
