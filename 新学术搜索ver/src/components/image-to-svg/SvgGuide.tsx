import React from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { pptxToolPath, type getSvgCopy } from './content';
import './svg-guide.css';

function SourceSwatch({kind}: {kind: 'diagram' | 'chart' | 'gradient'}) {
  // These are drawn notation samples, not conversions or user work.
  return <svg className={'svg-source-swatch svg-source-'+kind} viewBox="0 0 100 62" aria-hidden="true">
    {kind === 'diagram' && <>
      <path d="M24 31H43V17H62 M43 31V45H62" fill="none" stroke="#748b9e" strokeWidth="1.6"/>
      <rect x="10" y="23" width="24" height="16" rx="4" fill="#347fb4"/>
      <rect x="61" y="10" width="27" height="14" rx="3" fill="#69aaa6"/>
      <rect x="61" y="38" width="27" height="14" rx="3" fill="#9cc0d3"/>
    </>}
    {kind === 'chart' && <>
      <g fill="none" stroke="#c1cbd5" strokeWidth="1"><path d="M20 16H88M20 31H88" strokeDasharray="2 3"/>
        <path d="M20 10V46H89M37 46V49M57 46V49M77 46V49"/></g>
      <path d="M24 39L40 29 54 33 71 18 84 14" fill="none" stroke="#337eaa" strokeWidth="2.2" strokeLinejoin="round"/>
      <g fill="#337eaa"><circle cx="40" cy="29" r="2.5"/><circle cx="54" cy="33" r="2.5"/><circle cx="71" cy="18" r="2.5"/></g>
      <g fill="#47596a" fontSize="6" fontFamily="sans-serif"><text x="8" y="18">10</text><text x="11" y="45">0</text><text x="54" y="57">10</text><text x="75" y="57">20</text></g>
    </>}
    {kind === 'gradient' && <>
      <defs><linearGradient id="svg-guide-gradient" x2="1" y2=".75" gradientUnits="objectBoundingBox">
        <stop stopColor="#446885"/><stop offset=".38" stopColor="#6fa4aa"/><stop offset=".7" stopColor="#bfd0b9"/><stop offset="1" stopColor="#f0d8b9"/>
      </linearGradient></defs>
      <rect width="100" height="62" fill="url(#svg-guide-gradient)"/>
      <g fill="none" stroke="#fff" opacity=".42" strokeWidth=".85"><path d="M-8 51C24 62 33 -3 109 10"/><path d="M-8 56C24 67 38 4 109 15"/><path d="M-8 61C24 72 43 11 109 20"/></g>
    </>}
  </svg>;
}

export function SvgGuide({content: all, children}: {content: ReturnType<typeof getSvgCopy>; children:React.ReactNode}) {
  const copy = all.guide;
  return <div className="svg-guide-body">
    <section className="svg-guide-section svg-steps" id="how-it-works" aria-labelledby="steps-heading">
      <h2 id="steps-heading">{all.steps.title}</h2>
      <ol>{all.steps.items.map((step, i) => <li key={step.name} id={'svg-step-' + (i+1)}><h3>{step.name}</h3><p>{step.text}</p></li>)}</ol>
    </section>
    {'answer' in all && <section className="svg-guide-section svg-answer" id="nano-banana-svg" aria-labelledby="answer-heading">
      <h2 id="answer-heading">{all.answer.title}</h2>
      {all.answer.paragraphs.map(text => <p key={text}>{text}</p>)}
    </section>}
    {'versus' in all && <section className="svg-guide-section svg-versus" id="vector-redraw-vs-diffusion" aria-labelledby="versus-heading">
      <span className="svg-legacy-anchor" id="vs-tracing" aria-hidden="true"/>
      <h2 id="versus-heading">{all.versus.title}</h2>
      <div className="svg-versus-table"><table>
        <thead><tr>{all.versus.head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{all.versus.rows.map(([label, redraw, diffusion]) => <tr key={label}><th scope="row">{label}</th><td>{redraw}</td><td>{diffusion}</td></tr>)}</tbody>
      </table></div>
      <p className="svg-versus-note">{all.versus.note}</p>
    </section>}
    <section className="svg-guide-section svg-source-section" id="image-guide" aria-labelledby="source-heading">
      <h2 id="source-heading">{copy.sourceTitle}</h2>
      <dl className="svg-source-list">
        {copy.sources.map(source => <div key={source.kind}>
          <dt><SourceSwatch kind={source.kind}/><span>{source.name}</span></dt>
          <dd>{source.advice}</dd>
        </div>)}
      </dl>
    </section>
    {'uses' in copy && <section className="svg-guide-section svg-uses" id="after-download" aria-labelledby="use-heading">
      <h2 id="use-heading">{copy.useTitle}</h2>
      <dl>{copy.uses.map(({name,text}) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      <p className="svg-uses-note">{copy.usesNote}</p>
    </section>}
    {'formats' in copy && <section className="svg-guide-section svg-formats" id="format-guide" aria-labelledby="format-heading">
      <h2 id="format-heading">{copy.formatTitle}</h2>
      <dl>{copy.formats.map(({goal,advice},i) => <div key={goal}><dt>{goal}</dt><dd>{advice}
        {i===0 && <a href="#svg-upload">{copy.upload}<ArrowUp size={15}/></a>}
        {i===1 && <a href={pptxToolPath}>{copy.pptx}<ArrowUpRight size={15}/></a>}
      </dd></div>)}</dl>
    </section>}
    {children}
  </div>;
}
