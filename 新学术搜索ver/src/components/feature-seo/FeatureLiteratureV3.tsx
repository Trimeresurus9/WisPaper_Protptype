import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, CircleAlert, FileText, Play, RotateCw, X } from 'lucide-react';
import type { Locale } from './content';
import { useFeatureScope } from './FeatureSpecimenScope';
import { resolveFeatureHref } from './FeatureLandingLayout';
import type { CaseCard, LandingCopy, LitV3 } from './landingContent';
import { rv, useReveal } from './reveal';
import './feature-literature-v3.css';

// Literature review page, third round. Each section enters with the shared scroll reveal
// (reveal.ts); the HTML always holds the full content, shown at once without JavaScript.

// 1 · Real references: one real citation, field by field, plus how a missing field is handled.
export function LitProof({ proof }: { proof: LitV3['proof'] }) {
  const { id } = useFeatureScope();
  const reveal = useReveal<HTMLElement>();
  const { citation, pending } = proof;
  return <section className="lv lv-proof" {...reveal} aria-labelledby={id('lv-proof-title')}><div className="fx-inner lv-proof-inner">
    <div className="lv-proof-copy rv">
      <span className="lv-kicker">{proof.kicker}</span>
      <h2 id={id('lv-proof-title')}>{proof.heading}</h2>
      <p className="lv-lead">{proof.lead}</p>
      <p className="lv-contrast"><X size={15} strokeWidth={2.4} aria-hidden="true"/>{proof.contrast}</p>
    </div>
    <figure className="lv-cite rv" style={rv(140)}>
      <div className="lv-cite-head">
        <span className="lv-cite-no">{citation.cite}</span>
        <b>{citation.title}</b>
      </div>
      <dl className="lv-cite-fields">{citation.fields.map(([label, value]) => <div key={label}>
        <dt>{label}</dt><dd>{value}</dd>
        <span className="lv-cite-ok"><Check size={12} strokeWidth={2.8} aria-hidden="true"/>{proof.fieldNote}</span>
      </div>)}</dl>
      <a className="lv-cite-open" href={citation.url} target="_blank" rel="noreferrer">{proof.open}<ArrowUpRight size={14} aria-hidden="true"/></a>
      <div className="lv-cite-pending">
        <span className="lv-pending-tag"><CircleAlert size={12} aria-hidden="true"/>{pending.label}</span>
        <p><b>{pending.field}</b>{pending.text}</p>
      </div>
      <figcaption>{proof.caption}</figcaption>
    </figure>
  </div></section>;
}

// 2 · The case as a screen recording, with the same case as text beside it.
export function LitVideo({ video, cases, locale }: { video: LitV3['video']; cases: CaseCard[]; locale: Locale }) {
  const { id } = useFeatureScope();
  const reveal = useReveal<HTMLElement>();
  const zh = locale === 'zh';
  const real = cases.filter(card => !card.soon);
  const first = real[0];
  const files = first?.ws?.files ?? [];
  return <section className="lv lv-video" {...reveal} id={id('fs-cases')} aria-labelledby={id('lv-video-title')}><div className="fx-inner">
    <header className="lv-head rv">
      <h2 id={id('lv-video-title')}>{video.heading}</h2>
      <p className="lv-lead">{video.lead}</p>
    </header>
    <div className="lv-video-grid rv" style={rv(120)}>
      <div className="lv-player">
        {video.src
          ? <video controls preload="none" poster={video.poster} aria-label={video.title}><source src={video.src}/></video>
          : <div className="lv-player-empty" role="img" aria-label={video.title + ' · ' + video.placeholder}>
            <span className="lv-play" aria-hidden="true"><Play size={22} fill="currentColor"/></span>
            <b>{first?.title ?? video.title}</b>
            <span>{video.placeholder}</span>
          </div>}
      </div>
      {first && <div className="lv-case-text">
        <p className="lv-case-label">{video.labels.ask}</p>
        <p className="lv-case-ask">{first.request ?? first.topic ?? first.summary}</p>
        {!!first.steps?.length && <>
          <p className="lv-case-label">{video.labels.work}</p>
          <ol className="lv-case-steps">{first.steps.map(step => <li key={step}><Check size={13} strokeWidth={2.6} aria-hidden="true"/>{step}</li>)}</ol>
        </>}
        <p className="lv-case-label">{video.labels.result}</p>
        {first.excerpt && <p className="lv-case-result">{first.excerpt}</p>}
        {!!files.length && <ul className="lv-case-files">{files.slice(0, 3).map(file => <li key={file.name}><FileText size={13} aria-hidden="true"/>{file.name}</li>)}</ul>}
        {first.url && <a className="lv-link" href={first.url} target="_blank" rel="noreferrer">{zh ? '查看回放' : 'View replay'}<ArrowUpRight size={13} aria-hidden="true"/></a>}
      </div>}
    </div>
    {real.length > 1 && <div className="lv-more rv" style={rv(240)}>
      <p className="lv-case-label">{video.labels.more}</p>
      <ul className="lv-more-list">{real.slice(1).map(card => <li key={card.title}>
        <span className="lv-more-tag">{card.discipline}</span>
        <b>{card.title}</b><span className="lv-more-sum">{card.summary}</span>
        {card.url && <a className="lv-link" href={card.url} target="_blank" rel="noreferrer">{zh ? '查看回放' : 'View replay'}<ArrowUpRight size={13} aria-hidden="true"/></a>}
      </li>)}</ul>
    </div>}
  </div></section>;
}

// 3 · Search wider, dig further, read deeper: three static cards with small illustrations.
export function LitPoints({ points }: { points: LitV3['points'] }) {
  const { id } = useFeatureScope();
  const reveal = useReveal<HTMLElement>();
  return <section className="lv lv-points" {...reveal} aria-labelledby={id('lv-points-title')}><div className="fx-inner">
    <header className="lv-head rv">
      <h2 id={id('lv-points-title')}>{points.heading}</h2>
      <p className="lv-lead">{points.lead}</p>
    </header>
    <ul className="lv-cards" role="list">{points.cards.map((card, i) => <li key={card.title} className="lv-card rv" style={rv(100 + i * 110)}>
      <h3>{card.title}</h3>
      <p>{card.text}</p>
      <figure className="lv-illo">
        {card.kind === 'split' && <div className="lv-split">
          <span className="lv-split-root">{points.split.root}</span>
          <ul role="list">{points.split.branches.map(b => <li key={b}>{b}</li>)}
            {points.split.more > 0 && <li className="lv-split-more">+{points.split.more}</li>}</ul>
        </div>}
        {card.kind === 'retry' && <ol className="lv-retry" role="list">{points.retry.map(row => <li key={row.text} data-state={row.state}>
          {row.state === 'fail' ? <X size={13} strokeWidth={2.6} aria-hidden="true"/> : row.state === 'turn' ? <RotateCw size={13} aria-hidden="true"/> : <Check size={13} strokeWidth={2.6} aria-hidden="true"/>}
          {row.text}
        </li>)}</ol>}
        {card.kind === 'read' && <div className="lv-read">
          <div className="lv-note" data-full><span><FileText size={12} aria-hidden="true"/>{points.read.full}</span><em>{points.read.fullWhere}</em><i/><i/></div>
          <div className="lv-note"><span><FileText size={12} aria-hidden="true"/>{points.read.abstract}</span><i/></div>
        </div>}
        <figcaption>{card.caption}</figcaption>
      </figure>
    </li>)}</ul>
  </div></section>;
}

// 4 · Three real scenarios: the problem, then how the agent handles it.
export function LitScenarios({ scenarios }: { scenarios: LitV3['scenarios'] }) {
  const { id } = useFeatureScope();
  const reveal = useReveal<HTMLElement>();
  return <section className="lv lv-scenarios" {...reveal} aria-labelledby={id('lv-sc-title')}><div className="fx-inner">
    <h2 id={id('lv-sc-title')} className="rv">{scenarios.heading}</h2>
    <ol className="lv-sc-list" role="list">{scenarios.items.map((item, i) => <li key={item.title} className="rv" style={rv(100 + i * 120)}>
      <span className="lv-sc-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      <h3>{item.title}</h3>
      <div className="lv-sc-cols">
        <div className="lv-sc-problem"><p className="lv-case-label">{scenarios.problemLabel}</p><p>{item.problem}</p></div>
        <div className="lv-sc-solution"><p className="lv-case-label">{scenarios.solutionLabel}</p><p>{item.solution}</p>
          {item.link && <a className="lv-link" href={item.link.url} target="_blank" rel="noreferrer">{item.link.label}<ArrowUpRight size={13} aria-hidden="true"/></a>}</div>
      </div>
    </li>)}</ol>
  </div></section>;
}

// 5 · After the review: projects keep the context for the next task.
export function LitAfter({ after }: { after: LitV3['after'] }) {
  const { id, preview, basePath } = useFeatureScope();
  const reveal = useReveal<HTMLElement>();
  return <section className="lv lv-after" {...reveal} aria-labelledby={id('lv-after-title')}><div className="fx-inner">
    <header className="lv-head rv">
      <h2 id={id('lv-after-title')}>{after.heading}</h2>
      <p className="lv-lead">{after.lead}</p>
    </header>
    <ul className="lv-after-list" role="list">{after.items.map((item, i) => <li key={item.title} className="rv" style={rv(100 + i * 110)}>
      <h3>{item.title}</h3><p>{item.text}</p>
      {item.example && <p className="lv-after-example">{item.example}</p>}
    </li>)}</ul>
    <a className="lv-link lv-after-link" href={resolveFeatureHref('./idea-discovery', preview ? basePath : undefined)}>{after.link}<ArrowRight size={13} aria-hidden="true"/></a>
  </div></section>;
}

// 6 · "How to write a literature review": the tutorial as a plain list, for search.
export function LitHowTo({ copy }: { copy: LandingCopy }) {
  const { id } = useFeatureScope();
  const reveal = useReveal<HTMLElement>();
  const tutorial = copy.tutorial;
  if (!tutorial) return null;
  return <section className="lv lv-howto" {...reveal} aria-labelledby={id('lv-howto-title')}><div className="fx-inner">
    <header className="lv-head rv">
      <h2 id={id('lv-howto-title')}>{tutorial.heading}</h2>
      <p className="lv-lead">{tutorial.intro}</p>
    </header>
    <ol className="lv-howto-list">{tutorial.steps.map((step, i) => <li key={step.title}>
      <span className="lv-sc-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
      <div><h3>{step.title}</h3>
        <ul>{step.points.map(point => <li key={point}>{point}</li>)}</ul>
        <p className="lv-howto-tool"><b>{tutorial.toolLabel}</b>{step.tool}</p></div>
    </li>)}</ol>
  </div></section>;
}


// Hero recordings, framed as a product window. The case switcher lives in the window's bottom
// bar, away from the prompt chips: the current case title on the left, one slim progress segment
// per case on the right (click to switch), then the replay link. The selected recording plays
// muted and hands over to the next case when it ends. Reduced motion shows controls instead of
// autoplay. Without recordings (切问), a placeholder holds the space.
export function LitHeroVideo({ video, locale }: { video: LitV3['video']; locale: Locale }) {
  const { id } = useFeatureScope();
  const zh = locale === 'zh';
  const items = video.recordings ?? [];
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [still, setStill] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => { setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  useEffect(() => {
    const node = player.current;
    setProgress(0);
    if (!node || still) return;
    node.play().catch(() => {});
  }, [active, still]);
  if (!items.length) return <div className="lv-hero-video" id={id('fs-cases')}>
    <div className="lv-player"><div className="lv-player-empty" role="img" aria-label={video.title + ' · ' + video.placeholder}>
      <span className="lv-play" aria-hidden="true"><Play size={22} fill="currentColor"/></span>
      <b>{video.title}</b><span>{video.placeholder}</span>
    </div></div>
  </div>;
  const current = items[active];
  return <div className="lv-hero-video" id={id('fs-cases')}>
    <div className="lv-hv-frame">
      <div className="lv-player" role="tabpanel" id={id('lv-hv-panel')} aria-labelledby={id('lv-hv-tab-' + active)}>
        <video ref={player} key={current.src} muted playsInline preload="metadata" controls={still}
          autoPlay={!still} aria-label={current.title}
          onTimeUpdate={event => { const v = event.currentTarget; if (v.duration) setProgress(v.currentTime / v.duration); }}
          onEnded={() => setActive((active + 1) % items.length)}>
          <source src={current.src} type="video/mp4"/>
        </video>
      </div>
      <div className="lv-hv-bar">
        <p className="lv-hv-now"><span className="lv-hv-count">{active + 1}/{items.length}</span>{current.title}</p>
        <div className="lv-hv-segs" role="tablist" aria-label={zh ? '切换案例' : 'Switch case'}>
          {items.map((item, i) => <button key={item.src} type="button" role="tab" id={id('lv-hv-tab-' + i)} aria-selected={active === i}
            aria-controls={id('lv-hv-panel')} tabIndex={active === i ? 0 : -1} title={item.title} onClick={() => setActive(i)}
            onKeyDown={event => {
              const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
              if (!step) return;
              event.preventDefault();
              const next = (i + step + items.length) % items.length;
              setActive(next);
              (event.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
            }}>
            <span className="fs-visually-hidden">{item.title}</span>
            <i style={{ transform: 'scaleX(' + (i < active ? 1 : i === active ? (still ? 1 : progress) : 0) + ')' }}/>
          </button>)}
        </div>
        {current.url && <a className="lv-hv-replay" href={current.url} target="_blank" rel="noreferrer">
          {zh ? '查看回放' : 'View replay'}<ArrowUpRight size={13} aria-hidden="true"/>
        </a>}
      </div>
    </div>
  </div>;
}
