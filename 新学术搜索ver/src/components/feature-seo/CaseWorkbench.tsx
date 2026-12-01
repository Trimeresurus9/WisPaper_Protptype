import React, { type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useFeatureScope } from './FeatureSpecimenScope';
import './case-workbench.css';

export type CaseStep = { id: string; title: string; text: string; evidence: ReactNode };
type Source = { url: string; label: string };

export function EvidenceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="cwb-link" href={href} target="_blank" rel="noreferrer">
    {children}<ArrowUpRight size={14} aria-hidden="true"/>
  </a>;
}

export function StepPhoto({ name }: { name: 'hydrangea' | 'industrial' | 'marine-clouds' }) {
  return <img className="cwb-photo" src={'/feature-seo/cases/' + name + '.webp'} width="1100" height="367" alt="" loading="lazy"/>;
}

export function EvidenceRows({ rows }: { rows: { label: ReactNode; value: ReactNode }[] }) {
  return <dl className="cwb-evidence-rows">{rows.map((row, index) => <div key={index}>
    <dt>{row.label}</dt><dd>{row.value}</dd>
  </div>)}</dl>;
}

export function Excerpt({ label, children }: { label: string; children: ReactNode }) {
  return <figure className="cwb-excerpt">
    <figcaption>{label}</figcaption><p>{children}</p>
  </figure>;
}

export default function CaseWorkbench({ title, headingId, source, steps, action, kicker }: {
  title: string; headingId: string; source?: Source; steps: CaseStep[]; action?: ReactNode; kicker?: string;
}) {
  const { id } = useFeatureScope();
  return <section className="fx-section cwb" id={id('case-workbench')} aria-labelledby={id(headingId)}>
    <div className="cwb-inner">
      <header className="cwb-header">
        <div className="cwb-title">{kicker && <span className="cwb-kicker">{kicker}</span>}<h2 id={id(headingId)}>{title}</h2></div>
        {source && <EvidenceLink href={source.url}>{source.label}</EvidenceLink>}
      </header>
      <ol className="cwb-steps" role="list">{steps.map((step, index) => <li className="cwb-step" key={step.id} id={id(step.id)}>
        <div className="cwb-step-heading">
          <span className="cwb-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <div><h3>{step.title}</h3><p>{step.text}</p></div>
        </div>
        <div className="cwb-example">{step.evidence}</div>
      </li>)}</ol>
      {action && <footer className="cwb-footer">{action}</footer>}
    </div>
  </section>;
}
