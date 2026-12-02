import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check, ChevronRight, FileText, LoaderCircle } from 'lucide-react';
import type { Locale } from './content';
import { useFeatureScope } from './FeatureSpecimenScope';
import type { CaseCard, Studio, Workspace } from './landingContent';
import './feature-case-studio.css';

// Case window modelled on the real Agent replay workspace: case titles on the left, a chat pane in
// the middle and the replay's side panel (search results or the research plan) on the right.
// Three stages build the chat the way a replay does — the request, the agent working through its
// tool steps, then the answer with the delivered files — and the side panel fills in alongside.
// Motion: on screen, the cases play through once and stop; hovering or focusing the window holds
// it; choosing a case plays that case once. Reduced motion and the static HTML show the finished
// state. The window has a fixed height in every state.
const STAGE_MS = 3400;
const HOLD_MS = 3800;

const at = (i: number): CSSProperties => ({ ['--i' as string]: i });

function labels(locale: Locale) {
  const zh = locale === 'zh';
  return {
    working: zh ? '处理中' : 'Working', processed: zh ? '已处理' : 'Processed', completed: zh ? '已完成' : 'Completed',
    preview: zh ? '预览' : 'Preview', allFiles: (n: number) => zh ? '查看全部产出文件 · ' + n : 'View all output files · ' + n,
    cited: (n: number) => zh ? '被引用: ' + n : 'Cited by ' + n, cases: zh ? '案例' : 'Cases',
    replay: zh ? '查看回放' : 'View replay', soon: zh ? '即将上线' : 'Coming soon',
  };
}

function SidePanel({ ws, l }: { ws?: Workspace; l: ReturnType<typeof labels> }) {
  if (!ws) return null;
  const { panel } = ws;
  return <aside className="v2-ws-panel" aria-label={panel.title}>
    <p className="v2-ws-panel-title">{panel.title}</p>
    {/* Placeholder while the agent has not started */}
    <div className="v2-ws-placeholder" aria-hidden="true">{[0, 1].map(i => <div key={i} className="v2-paper v2-paper-sk">
      <span className="v2-sk" style={{ width: '86%' }}/><span className="v2-sk" style={{ width: '58%' }}/><span className="v2-sk" style={{ width: '72%' }}/>
    </div>)}</div>
    {panel.kind === 'papers'
      ? <ol className="v2-ws-papers" role="list">{panel.papers.map((paper, i) => <li key={paper.title} className="v2-paper" style={at(i)}>
        <div className="v2-paper-head"><b>{paper.title}</b><span className="v2-paper-status">{paper.status}</span></div>
        <p className="v2-paper-info">{paper.info}</p>
        <div className="v2-paper-tags">{paper.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
        <span className="v2-sk" style={{ width: '94%' }} aria-hidden="true"/><span className="v2-sk" style={{ width: '66%' }} aria-hidden="true"/>
        <p className="v2-paper-cited">{l.cited(paper.cited)}</p>
      </li>)}</ol>
      : <div className="v2-ws-doc">
        {(panel.sections ?? [null, null, null, null]).map((section, i) => <div key={i} className="v2-ws-doc-section" style={at(i)}>
          {section ? <b>{section}</b> : <span className="v2-sk v2-sk-head" style={{ width: [42, 34, 48, 38][i % 4] + '%' }} aria-hidden="true"/>}
          <span className="v2-sk" style={{ width: '92%' }} aria-hidden="true"/><span className="v2-sk" style={{ width: [64, 78, 56, 70][i % 4] + '%' }} aria-hidden="true"/>
        </div>)}
      </div>}
  </aside>;
}

export default function FeatureCaseStudio({ heading, cases, studio, locale, agentName }: {
  heading: string; cases: CaseCard[]; studio: Studio; locale: Locale; agentName: string;
}) {
  const { id } = useFeatureScope();
  const l = labels(locale);
  const playable = cases.map((card, index) => card.soon ? -1 : index).filter(index => index >= 0);
  const [active, setActive] = useState(playable[0] ?? 0);
  const [stage, setStage] = useState(2);
  const [motion, setMotion] = useState(false);
  // 'all' plays every case once; 'one' plays the chosen case once; null stays put.
  const [mode, setMode] = useState<'all' | 'one' | null>(null);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    setMotion(true); setMode('all'); setStage(0);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mode || !visible || held) return;
    const last = playable.indexOf(active) === playable.length - 1;
    if (stage === 2 && (mode === 'one' || last)) { setMode(null); return; }
    const timer = window.setTimeout(() => {
      if (stage < 2) { setStage(stage + 1); return; }
      setActive(playable[playable.indexOf(active) + 1]); setStage(0);
    }, stage === 2 ? HOLD_MS : STAGE_MS);
    return () => window.clearTimeout(timer);
  }, [mode, visible, held, stage, active]);

  function choose(index: number) {
    setActive(index);
    if (motion) { setStage(0); setMode('one'); } else setStage(2);
  }
  function moveTab(from: number, delta: number) {
    const position = playable.indexOf(from);
    const next = playable[(position + delta + playable.length) % playable.length];
    choose(next); tabs.current[next]?.focus();
  }

  return <section className="v2-cases" id={id('fs-cases')} aria-labelledby={id('v2-cases-title')}><div className="fx-inner">
    <h2 id={id('v2-cases-title')}>{heading}</h2>
    <div className="v2-studio" ref={root} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false); }}>
      <div className="v2-window-bar">
        <span className="v2-window-dots" aria-hidden="true"><i/><i/><i/></span>
        {/* One link per case so every replay stays in the static HTML; only the selected one shows. */}
        {cases.map((card, index) => card.url && <a key={card.title} className="v2-case-replay" href={card.url} target="_blank" rel="noreferrer"
          hidden={active !== index} aria-label={(card.replayLabel ?? l.replay) + (locale === 'zh' ? '：' : ': ') + card.title}>
          {card.replayLabel ?? l.replay}<ArrowUpRight size={14} aria-hidden="true"/>
        </a>)}
      </div>
      <div className="v2-studio-body">
        <div className="v2-studio-side">
          <ul className="v2-case-list" role="tablist" aria-orientation="vertical" aria-label={l.cases}>
            {cases.map((card, index) => <li key={card.title} className="v2-case" role="presentation" data-soon={card.soon || undefined}>
              <button type="button" role="tab" id={id('v2-case-tab-' + index)} ref={node => { tabs.current[index] = node; }}
                aria-selected={active === index} aria-controls={card.soon ? undefined : id('v2-case-panel-' + index)}
                aria-disabled={card.soon || undefined} tabIndex={active === index ? 0 : -1} title={card.soon ? l.soon : undefined}
                onClick={() => !card.soon && choose(index)}
                onKeyDown={event => {
                  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { event.preventDefault(); moveTab(index, 1); }
                  if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { event.preventDefault(); moveTab(index, -1); }
                }}>
                {card.title}
              </button>
            </li>)}
          </ul>
        </div>
        {cases.map((card, index) => {
          if (card.soon) return null;
          const files = card.ws?.files ?? (card.outputs ?? []).map(name => ({ name, meta: undefined }));
          const shown = files.slice(0, 3);
          const total = Math.max(card.ws?.fileCount ?? 0, files.length);
          const current = active === index ? stage : 2;
          return <div key={card.title} className="v2-case-panel" role="tabpanel" id={id('v2-case-panel-' + index)}
            aria-labelledby={id('v2-case-tab-' + index)} hidden={active !== index} data-stage={current} data-panel={card.ws ? 'on' : undefined}>
            <div className="v2-ws-chat">
              <div className="v2-ws-scroll">
                {/* 1 · request */}
                <div className="v2-msg v2-msg-user">
                  <div className="v2-bubble">{card.request ?? card.topic ?? card.summary}</div>
                </div>
                {/* 2 · agent at work: tool steps while working, collapsed once done */}
                <div className="v2-msg v2-msg-agent" data-from="1">
                  <p className="v2-agent-name"><span className="v2-agent-logo" aria-hidden="true"/>{agentName}</p>
                  <p className="v2-process">
                    <span className="v2-process-working"><LoaderCircle size={14} aria-hidden="true"/>{l.working} · {studio.working}</span>
                    <span className="v2-process-done">{l.processed}{card.ws?.elapsed && <span className="v2-process-time">{card.ws.elapsed}</span>}<ChevronRight size={14} aria-hidden="true"/></span>
                  </p>
                  <div className="v2-agent-work">
                    <span className="v2-sk" style={{ width: '88%' }} aria-hidden="true"/><span className="v2-sk" style={{ width: '54%' }} aria-hidden="true"/>
                    <ol className="v2-tools" role="list">{studio.steps.map((step, i) => <li key={step} style={at(i)}>
                      <span className="v2-tool-name"><Check size={13} strokeWidth={2.6} aria-hidden="true"/>{step}</span>
                      <span className="v2-tool-meta">{l.completed}</span>
                    </li>)}</ol>
                  </div>
                </div>
                {/* 3 · answer with the delivered files */}
                <div className="v2-msg v2-msg-answer" data-from="2">
                  <p className="v2-done"><Check size={15} strokeWidth={2.6} aria-hidden="true"/>{studio.done}</p>
                  {card.excerpt && <p className="v2-excerpt">{card.excerpt}</p>}
                  {!!shown.length && <ul className="v2-files" role="list">{shown.map((file, i) => <li key={file.name + i} style={at(i)}>
                    <FileText size={20} aria-hidden="true"/>
                    <span className="v2-file-info"><b>{file.name}</b>{file.meta && <span>{file.meta}</span>}</span>
                    <span className="v2-file-preview" aria-hidden="true">{l.preview}</span>
                  </li>)}</ul>}
                  {total > shown.length && <span className="v2-files-all" aria-hidden="true">{l.allFiles(total)}</span>}
                </div>
              </div>
            </div>
            <SidePanel ws={card.ws} l={l}/>
          </div>;
        })}
      </div>
    </div>
  </div></section>;
}
