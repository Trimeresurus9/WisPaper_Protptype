import React from 'react';
import './feature-guide.css';
import './feature-tail.css';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Button } from '../coss-ui/button';
import { Card } from '../coss-ui/card';
import type { Feature, FeatureContent, Locale } from './content';
import { trackFeatureInteraction } from './featureTask';
import type { FeatureRoute } from './routes';
import { sourceSlugs } from './sourceRoutes';
import { resolveFeatureHref } from './FeatureLandingLayout';
import { useFeatureScope } from './FeatureSpecimenScope';
import { getLandingCopy, reviewFaqResources, type FaqItem } from './landingContent';
import { rv, useReveal } from './reveal';

type Resource = { path: string; label: Record<Locale, string> };
const resources: Record<Feature, Resource[]> = {
  'idea-discovery': [
    { path: sourceSlugs.guide, label: { zh: '阅读科研选题教程', en: 'Read the research topic guide' } },
    { path: 'nsfc-proposal', label: { zh: '用选题准备国自然申请', en: 'Develop a question into an NSFC proposal' } },
  ],
  'literature-review': [reviewFaqResources.survey, reviewFaqResources.search],
  'paper-review': [
    { path: sourceSlugs.search, label: { zh: '查找可供对照的论文', en: 'Find papers for comparison' } },
  ],
  'nsfc-proposal': [
    { path: 'idea-discovery', label: { zh: '用灵感发现讨论科学问题', en: 'Refine a question with Idea Discovery' } },
  ],
};

export default function FeatureDecisionGuide({ page, content, faqOnly = false, items }: {
  page: FeatureRoute; content: FeatureContent; faqOnly?: boolean;
  // A page-specific list that replaces the shared questions (literature review, fourth round).
  items?: FaqItem[];
}) {
  const { locale, feature, brand } = page;
  const { id, preview, basePath } = useFeatureScope();
  const questions: FaqItem[] = items ?? [...content.questions, ...getLandingCopy(feature, brand, locale).questions];
  const literature = feature === 'literature-review';
  const reveal = useReveal<HTMLDivElement>();
  const resourceLink = ({ path, label }: Resource) =>
    <Button key={path} variant="link" size="sm" render={<a href={resolveFeatureHref('./' + path, preview ? basePath : undefined)}/>}>
      {label[locale]}<ArrowUpRight size={14} aria-hidden="true"/>
    </Button>;
  const remaining = resources[feature].filter(({ path }) => !questions.some(({ resource }) => resource?.path === path));
  const links = remaining.length > 0 && <div className="fs-guide-links">{remaining.map(resourceLink)}</div>;
  return <div className="fs-guide" data-faq-only={literature && faqOnly || undefined} {...(literature && faqOnly ? reveal : {})}><div className="fs-guide-inner">
    {!faqOnly && <section className="fs-guide-method" aria-labelledby={id('fs-method-heading')}>
      <h2 id={id('fs-method-heading')}>{content.methodHeading}</h2>
      <dl className="fs-guide-points">
        {content.benefits.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
      </dl>
      {links}
    </section>}
    <section className="fs-guide-faq" id={id('fs-faq')} aria-labelledby={id('fs-faq-heading')}>
      <h2 id={id('fs-faq-heading')} className={literature ? "rv" : undefined}>{locale === 'zh' ? '常见问题' : 'Frequently asked questions'}</h2>
      <Card className="fs-questions">{questions.map(({ question, answer, example, resource }, i) =>
        <details key={question} className={literature ? "rv" : undefined} style={literature ? rv(100 + i * 70) : undefined} onToggle={event => {
          if (!preview && event.currentTarget.open) trackFeatureInteraction(page, 'faq_open');
        }}>
          <summary>{question}<Plus size={16} strokeWidth={1.65} aria-hidden="true"/></summary>
          <p>{answer}</p>
          {example && <p>{example}</p>}
          {resource && <div className="fs-guide-links">{resourceLink(resource)}</div>}
        </details>,
      )}</Card>
      {faqOnly && links && <div className={literature ? "fs-faq-links rv" : "fs-faq-links"} style={literature ? rv(100 + questions.length * 70) : undefined}>{links}</div>}
    </section>
  </div></div>;
}
