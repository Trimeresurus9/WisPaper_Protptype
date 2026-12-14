import React from 'react';
import { Plus } from 'lucide-react';
import { Card } from '../coss-ui/card';
import { useFeatureScope } from './FeatureSpecimenScope';
import { rv } from './reveal';
import type { Locale } from './content';

export function FeatureFaq({locale, rows, heading, children, onOpen}: {
  locale:Locale; rows:{question:string;answer:string;example?:string;link?:React.ReactNode}[];
  heading?:string; children?:React.ReactNode; onOpen?:()=>void;
}) {
  const {id} = useFeatureScope();
  return <section className="fs-guide-faq" id={id('fs-faq')} aria-labelledby={id('fs-faq-heading')}>
    <h2 id={id('fs-faq-heading')} className="rv">{heading ?? (locale === 'zh' ? '常见问题' : 'Frequently asked questions')}</h2>
    <Card className="fs-questions">{rows.map(({question,answer,example,link}, i) =>
      <details key={question} className="rv" style={rv(100 + i * 70)} onToggle={event => { if (event.currentTarget.open) onOpen?.(); }}>
        <summary>{question}<Plus size={16} strokeWidth={1.65} aria-hidden="true"/></summary>
        <p>{answer}</p>
        {example && <p>{example}</p>}
        {link && <div className="fs-guide-links">{link}</div>}
      </details>
    )}</Card>
    {children}
  </section>;
}
