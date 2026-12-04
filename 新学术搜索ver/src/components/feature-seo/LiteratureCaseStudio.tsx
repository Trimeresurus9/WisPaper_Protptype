import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronRight, FileText, LoaderCircle } from 'lucide-react';
import type { Locale } from './content';
import { useFeatureScope } from './FeatureSpecimenScope';
import type { CaseCard, Studio, Workspace } from './landingContent';
import './literature-case-studio.css';

// Case window modelled on the real Agent replay workspace: case titles on the left, a chat pane in
// the middle and the replay's side panel (search results or the research plan) on the right.
// Each case plays like a replay, one beat at a time — the request, the agent and each tool step,
// then the answer and each delivered file — while the chat scrolls smoothly to follow the newest
// line and the side panel fills in alongside. Every element keeps its space from the start and
// only fades in, so nothing jumps. Cases play in a loop and crossfade; a bar under the active case
// shows its progress. Hovering or focusing the window pauses it; choosing a case plays it and the
// loop continues from there. Reduced motion and the static HTML show the finished state.

const HOLD_MS = 3400;   // pause on the finished case before the next one
const FADE_MS = 320;    // crossfade between cases
const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function labels(locale: Locale) {
  const zh = locale === 'zh';
  return {
    working: zh ? '处理中' : 'Working', processed: zh ? '已处理' : 'Processed', completed: zh ? '已完成' : 'Completed',
    preview: zh ? '预览' : 'Preview', allFiles: (n: number) => zh ? '查看全部产出文件 · ' + n : 'View all output files · ' + n,
    cited: (n: number) => zh ? '被引用: ' + n : 'Cited by ' + n, cases: zh ? '案例' : 'Cases',
    replay: zh ? '查看回放' : 'View replay', soon: zh ? '即将上线' : 'Coming soon',
    start: (brand: string) => zh ? '用' + (/^[A-Za-z]/.test(brand) ? ' ' + brand + ' ' : brand) + '开始类似任务' : 'Start a similar task in ' + brand,
    more: (n: number) => zh ? '+' + n + ' 个文件' : '+' + n + ' files',
  };
}

// The beats of one case, in playback order, with how long each one holds.
function plan(card: CaseCard, studio: Studio) {
  const files = card.ws?.files ?? (card.outputs ?? []).map(name => ({ name, meta: undefined as string | undefined }));
  const total = Math.max(card.ws?.fileCount ?? 0, files.length);
  const steps = card.steps ?? studio.steps;
  let n = 0;
  const beat = () => ++n;
  const b = {
    bubble: beat(), agent: beat(), think: beat(),
    tools: steps.map(() => beat()),
    done: beat(), deliver: beat(), excerpt: card.excerpt ? beat() : 0,
    chips: files.length ? beat() : 0, cta: card.topic ? beat() : 0,
  };
  const ms = (k: number) => k === b.bubble ? 900 : k === b.agent ? 650 : k === b.think ? 900
    : b.tools.includes(k) ? 680 : k === b.done ? 600 : k === b.deliver ? 650 : k === b.excerpt ? 1000 : 450;
  return { b, last: n, ms, files, total, steps };
}

// Only shown when the replay's side panel holds real search results; a skeleton plan adds nothing.
function SidePanel({ ws, l, on, start, step }: { ws?: Workspace; l: ReturnType<typeof labels>; on: (k: number) => true | undefined; start: number; step: number }) {
  if (!ws || ws.panel.kind !== 'papers') return null;
  const { panel } = ws;
  // Side-panel papers arrive alongside the tool steps.
  const at = (i: number) => start + Math.min(i, step);
  return <aside className="l3s-ws-panel" aria-label={panel.title}>
    <p className="l3s-ws-panel-title">{panel.title}</p>
    <div className="l3s-ws-stack">
      {/* Placeholder until the agent's first results come in */}
      <div className="l3s-ws-placeholder" aria-hidden="true" data-off={on(start)}>{[0, 1].map(i => <div key={i} className="l3s-paper l3s-paper-sk">
        <span className="l3s-sk" style={{ width: '86%' }}/><span className="l3s-sk" style={{ width: '58%' }}/><span className="l3s-sk" style={{ width: '72%' }}/>
      </div>)}</div>
      <ol className="l3s-ws-papers" role="list">{panel.papers.map((paper, i) => <li key={paper.title} className="l3s-paper l3s-beat" data-on={on(at(i))}>
          <div className="l3s-paper-head"><b>{paper.title}</b><span className="l3s-paper-status">{paper.status}</span></div>
          <p className="l3s-paper-info">{paper.info}</p>
          <div className="l3s-paper-tags">{paper.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <span className="l3s-sk" style={{ width: '94%' }} aria-hidden="true"/><span className="l3s-sk" style={{ width: '66%' }} aria-hidden="true"/>
          <p className="l3s-paper-cited">{l.cited(paper.cited)}</p>
        </li>)}</ol>
    </div>
  </aside>;
}

export default function LiteratureCaseStudio({ heading, cases, studio, locale, agentName, onStart }: {
  heading: string; cases: CaseCard[]; studio: Studio; locale: Locale; agentName: string; onStart?: (card: CaseCard) => void;
}) {
  const { id } = useFeatureScope();
  const l = labels(locale);
  const playable = cases.map((card, index) => card.soon ? -1 : index).filter(index => index >= 0);
  const plans = cases.map(card => card.soon ? null : plan(card, studio));
  const [active, setActive] = useState(playable[0] ?? 0);
  // Start finished so the server and the first client render match; playback rewinds to 0.
  const [beat, setBeat] = useState(Infinity);
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const [fading, setFading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [instant, setInstant] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const views = useRef<(HTMLDivElement | null)[]>([]);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    setArmed(true); setInstant(true); setBeat(0);
    return () => observer.disconnect();
  }, []);

  const current = plans[active];
  // Advance one beat at a time; after the last beat, hold, then crossfade to the next case.
  useEffect(() => {
    if (!armed || !visible || held || fading || !current) return;
    if (beat >= current.last) {
      const timer = window.setTimeout(() => setFading(true), HOLD_MS);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setBeat(beat + 1), beat === 0 ? 500 : current.ms(beat));
    return () => window.clearTimeout(timer);
  }, [armed, visible, held, fading, beat, active]);

  useEffect(() => {
    if (!fading) return;
    const timer = window.setTimeout(() => {
      const next = playable[(playable.indexOf(active) + 1) % playable.length];
      setInstant(true); setActive(next); setBeat(0); setFading(false);
    }, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [fading]);

  // Follow the newest revealed line: scroll the track so its bottom sits at the bottom of the view.
  useIsoLayout(() => {
    if (!armed) return;
    const view = views.current[active], track = tracks.current[active];
    if (!view || !track) return;
    const lit = [...track.querySelectorAll<HTMLElement>('.l3s-beat[data-on]')];
    const bottom = lit.length ? Math.max(...lit.map(el => el.offsetTop + el.offsetHeight)) : 0;
    const pad = 18;
    setOffset(Math.min(0, view.clientHeight - pad - bottom));
  }, [armed, beat, active]);

  // Re-enable the scroll transition one frame after a jump.
  useEffect(() => {
    if (!instant) return;
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
    return () => cancelAnimationFrame(frame);
  }, [instant, active]);

  function choose(index: number) {
    if (index === active && armed) { setBeat(0); setInstant(true); return; }
    setInstant(true); setActive(index); setFading(false);
    setBeat(armed ? 0 : Infinity);
  }
  function moveTab(from: number, delta: number) {
    const position = playable.indexOf(from);
    const next = playable[(position + delta + playable.length) % playable.length];
    choose(next); tabs.current[next]?.focus();
  }

  return <section className="v2-cases" id={id('fs-cases')} aria-labelledby={id('v2-cases-title')}><div className="fx-inner">
    <h2 id={id('v2-cases-title')}>{heading}</h2>
    <div className="l3s-studio" ref={root} data-armed={armed || undefined} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false); }}>
      <div className="l3s-window-bar">
        <span className="l3s-window-dots" aria-hidden="true"><i/><i/><i/></span>
        {/* One link per case so every replay stays in the static HTML; only the selected one shows. */}
        {cases.map((card, index) => card.url && <a key={card.title} className="l3s-case-replay" href={card.url} target="_blank" rel="noreferrer"
          hidden={active !== index} aria-label={(card.replayLabel ?? l.replay) + (locale === 'zh' ? '：' : ': ') + card.title}>
          {card.replayLabel ?? l.replay}<ArrowUpRight size={14} aria-hidden="true"/>
        </a>)}
      </div>
      <div className="l3s-studio-body">
        <div className="l3s-studio-side">
          <ul className="l3s-case-list" role="tablist" aria-orientation="vertical" aria-label={l.cases}>
            {cases.map((card, index) => {
              const p = plans[index];
              const progress = active === index && p ? Math.min(1, beat / p.last) : 0;
              return <li key={card.title} className="l3s-case" role="presentation" data-soon={card.soon || undefined}>
                <button type="button" role="tab" id={id('l3s-case-tab-' + index)} ref={node => { tabs.current[index] = node; }}
                  aria-selected={active === index} aria-controls={card.soon ? undefined : id('l3s-case-panel-' + index)}
                  aria-disabled={card.soon || undefined} tabIndex={active === index ? 0 : -1} title={card.soon ? l.soon : undefined}
                  onClick={() => !card.soon && choose(index)}
                  onKeyDown={event => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { event.preventDefault(); moveTab(index, 1); }
                    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { event.preventDefault(); moveTab(index, -1); }
                  }}>
                  {card.title}
                  {armed && active === index && <span className="l3s-case-progress" aria-hidden="true"><i style={{ transform: 'scaleX(' + progress + ')' }}/></span>}
                </button>
              </li>;
            })}
          </ul>
        </div>
        {cases.map((card, index) => {
          const p = plans[index];
          if (card.soon || !p) return null;
          const { b, files, total, steps } = p;
          const papers = card.ws?.panel.kind === 'papers';
          const now = active === index ? beat : Infinity;
          const on = (k: number) => (k > 0 && now >= k) || undefined;
          const working = now < b.done;
          const stage = now < b.agent ? 0 : working ? 1 : 2;
          return <div key={card.title} className="l3s-case-panel" role="tabpanel" id={id('l3s-case-panel-' + index)}
            aria-labelledby={id('l3s-case-tab-' + index)} hidden={active !== index} data-stage={stage} data-panel={papers ? 'on' : undefined}
            data-fading={(active === index && fading) || undefined}>
            <div className="l3s-ws-chat" ref={node => { views.current[index] = node; }}>
              <div className="l3s-ws-scroll" ref={node => { tracks.current[index] = node; }} data-instant={instant || undefined}
                style={armed && active === index ? { transform: 'translateY(' + offset + 'px)' } : undefined}>
                {/* 1 · request */}
                <div className="l3s-msg l3s-msg-user">
                  <div className="l3s-bubble l3s-beat" data-on={on(b.bubble)}>{card.request ?? card.topic ?? card.summary}</div>
                </div>
                {/* 2 · the agent at work, one tool step at a time */}
                <div className="l3s-msg l3s-msg-agent" data-from="1">
                  <p className="l3s-agent-name l3s-beat" data-on={on(b.agent)}><span className="l3s-agent-logo" aria-hidden="true"/>{agentName}</p>
                  <p className="l3s-process l3s-beat" data-on={on(b.agent)}>
                    {working ? <span className="l3s-process-working"><LoaderCircle size={14} aria-hidden="true"/>{l.working} · {studio.working}</span>
                      : <span className="l3s-process-done">{l.processed}{card.ws?.elapsed && <span className="l3s-process-time">{card.ws.elapsed}</span>}<ChevronRight size={14} aria-hidden="true"/></span>}
                  </p>
                  <div className="l3s-agent-work">
                    <span className="l3s-sk l3s-beat" data-on={on(b.think)} style={{ width: '88%' }} aria-hidden="true"/>
                    <span className="l3s-sk l3s-beat" data-on={on(b.think)} style={{ width: '54%' }} aria-hidden="true"/>
                    <ol className="l3s-tools" role="list">{steps.map((step, i) => <li key={step} className="l3s-beat" data-on={on(b.tools[i])}
                      data-running={(now === b.tools[i] && working) || undefined}>
                      <span className="l3s-tool-name"><Check size={13} strokeWidth={2.6} aria-hidden="true"/>{step}</span>
                      <span className="l3s-tool-meta">{l.completed}</span>
                    </li>)}</ol>
                  </div>
                </div>
                {/* 3 · the answer: a preview of the deliverable, its key finding and the files */}
                <div className="l3s-msg l3s-msg-answer" data-from="2">
                  <p className="l3s-done l3s-beat" data-on={on(b.done)}><Check size={15} strokeWidth={2.6} aria-hidden="true"/>{studio.done}</p>
                  <div className="l3s-deliver l3s-beat" data-on={on(b.deliver)}>
                    <div className="l3s-deliver-page" aria-hidden="true">
                      <span className="l3s-deliver-page-bar"/>
                      <i style={{ width: '82%' }}/><i style={{ width: '64%' }}/><i className="l3s-deliver-page-gap" style={{ width: '90%' }}/><i style={{ width: '76%' }}/><i style={{ width: '52%' }}/>
                    </div>
                    <div className="l3s-deliver-body">
                      <p className="l3s-deliver-kicker">{card.mode}{files[0] ? ' · ' + files[0].name : ''}</p>
                      {card.excerpt && <p className="l3s-excerpt l3s-beat" data-on={on(b.excerpt)}>{card.excerpt}</p>}
                      {!!files.length && <ul className="l3s-chips l3s-beat" data-on={on(b.chips)} role="list">
                        {files.slice(0, 3).map((file, i) => <li key={file.name + i}><FileText size={12} aria-hidden="true"/>{file.name}</li>)}
                        {total > Math.min(3, files.length) && <li className="l3s-chips-more">{l.more(total - Math.min(3, files.length))}</li>}
                      </ul>}
                    </div>
                  </div>
                  {card.topic && onStart && <button type="button" className="l3s-start l3s-beat" data-on={on(b.cta)} onClick={() => onStart(card)}>
                    {l.start(agentName)}<ArrowRight size={14} aria-hidden="true"/>
                  </button>}
                </div>
              </div>
            </div>
            <SidePanel ws={card.ws} l={l} on={on} start={b.tools[0] ?? b.think} step={1}/>
          </div>;
        })}
      </div>
    </div>
  </div></section>;
}
