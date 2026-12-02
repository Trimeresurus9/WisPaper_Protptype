import React from 'react';
import './feature-guide.css';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Button } from '../coss-ui/button';
import { Card } from '../coss-ui/card';
import type { Feature, FeatureContent, Locale } from './content';
import { trackFeatureInteraction } from './featureTask';
import type { FeatureRoute } from './routes';
import { sourceSlugs } from './sourceRoutes';
import { resolveFeatureHref } from './FeatureLandingLayout';
import { useFeatureScope } from './FeatureSpecimenScope';
import { getLandingCopy } from './landingContent';

type Resource = { path: string; label: Record<Locale, string> };
const resources: Record<Feature, Resource[]> = {
  'idea-discovery': [
    { path: sourceSlugs.guide, label: { zh: '阅读科研选题教程', en: 'Read the research topic guide' } },
    { path: 'nsfc-proposal', label: { zh: '用选题准备国自然申请', en: 'Develop a question into an NSFC proposal' } },
  ],
  'literature-review': [
    { path: sourceSlugs.survey, label: { zh: '阅读公开综述样例', en: 'Read a published review example' } },
    { path: sourceSlugs.search, label: { zh: '检索主题相关论文', en: 'Find papers on your topic' } },
  ],
  'paper-review': [
    { path: sourceSlugs.search, label: { zh: '查找可供对照的论文', en: 'Find papers for comparison' } },
  ],
  'nsfc-proposal': [
    { path: 'idea-discovery', label: { zh: '用灵感发现讨论科学问题', en: 'Refine a question with Idea Discovery' } },
  ],
};

export default function FeatureDecisionGuide({ page, content, faqOnly = false }: { page: FeatureRoute; content: FeatureContent; faqOnly?: boolean }) {
  const { locale, feature, brand } = page;
  const { id, preview, basePath } = useFeatureScope();
  const questions = [...content.questions, ...getLandingCopy(feature, brand, locale).questions];
  const links = <div className="fs-guide-links">{resources[feature].map(({ path, label }) =>
    <Button key={path} variant="link" size="sm" render={<a href={resolveFeatureHref('./' + path, preview ? basePath : undefined)}/>}>
      {label[locale]}<ArrowUpRight size={14} aria-hidden="true"/>
    </Button>,
  )}</div>;
  return <div className="fs-guide"><div className="fs-guide-inner">
    {!faqOnly && <section className="fs-guide-method" aria-labelledby={id('fs-method-heading')}>
      <h2 id={id('fs-method-heading')}>{content.methodHeading}</h2>
      <dl className="fs-guide-points">
        {content.benefits.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
      </dl>
      {links}
    </section>}
    <section className="fs-guide-faq" id={id('fs-faq')} aria-labelledby={id('fs-faq-heading')}>
      <h2 id={id('fs-faq-heading')}>{locale === 'zh' ? '常见问题' : 'Frequently asked questions'}</h2>
      <Card className="fs-questions">{questions.map(({ question, answer }) =>
        <details key={question} onToggle={event => {
          if (!preview && event.currentTarget.open) trackFeatureInteraction(page, 'faq_open');
        }}>
          <summary>{question}<Plus size={16} strokeWidth={1.65} aria-hidden="true"/></summary>
          <p>{answer}</p>
        </details>,
      )}</Card>
      {faqOnly && <div className="fs-faq-links">{links}</div>}
    </section>
  </div></div>;
}
