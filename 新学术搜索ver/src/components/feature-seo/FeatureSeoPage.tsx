import React, { useRef } from 'react';
import '../../feature-index.css';
import './feature-seo.css';
import { getContent } from './content';
import { type FeatureRoute } from './routes';
import { FeaturePageFrame, FeatureHero } from './FeatureLandingLayout';
import FeatureDecisionGuide from './FeatureDecisionGuide';
import FeatureTaskForm, { type Composer } from './FeatureTaskForm';
import FeatureWalkthrough from './FeatureWalkthrough';
import { FeatureAudience, FeatureClosingCta, FeatureHowItWorks, FeatureMoreTools, FeatureOutputPreview } from './FeatureSections';
import { FeatureAdvantages, FeatureAudienceCards, FeatureClosingInput } from './FeatureLandingV2';
import FeatureFlow from './FeatureFlow';
import FeatureCapabilities from './FeatureCapabilities';
import FeatureCaseStudio from './FeatureCaseStudio';
import { brandName, getLandingCopy } from './landingContent';

export default function FeatureSeoPage(page: FeatureRoute) {
  const { feature, brand, locale } = page;
  const content = getContent(feature, brand, locale);
  const copy = getLandingCopy(feature, brand, locale);
  const composer = useRef<Composer>(null);

  // Conversion-first template: the upper half invites a first task, the lower half answers search intent.
  if (copy.cases) {
    return <FeaturePageFrame page={page}>
      <FeatureHero eyebrow={copy.eyebrow} title={content.title} subtitle={content.description}
        form={<FeatureTaskForm page={page} content={content} composer={composer}/>}/>
      {copy.studio && <FeatureCaseStudio heading={copy.casesHeading ?? ''} cases={copy.cases} studio={copy.studio} locale={locale} agentName={brandName(brand)}/>}
      <FeatureCapabilities copy={copy} locale={locale}/>
      <FeatureFlow copy={copy} locale={locale} agentName={brandName(brand)}/>
      <FeatureAdvantages copy={copy} content={content} locale={locale}/>
      <FeatureAudienceCards copy={copy}/>
      {/* The FAQ and the final input close the page. */}
      <FeatureDecisionGuide page={page} content={content} faqOnly/>
      <FeatureClosingInput copy={copy} composer={composer} placeholder={content.placeholder} locale={locale} upload={feature === 'paper-review'}/>
    </FeaturePageFrame>;
  }

  return <FeaturePageFrame page={page}>
    <FeatureHero
      eyebrow={copy.eyebrow}
      title={content.title}
      subtitle={content.description}
      trust={copy.trust}
      form={<FeatureTaskForm page={page} content={content} composer={composer} chips={copy.chips} chipsLabel={copy.examplesLabel}/>}
    />
    <FeatureOutputPreview copy={copy}/>
    <FeatureHowItWorks copy={copy}/>
    <FeatureWalkthrough page={page} onUseExample={example => composer.current?.useExample(example)}/>
    <FeatureAudience copy={copy} locale={locale}/>
    <FeatureDecisionGuide page={page} content={content}/>
    <FeatureMoreTools page={page}/>
    <FeatureClosingCta copy={copy} page={page}/>
  </FeaturePageFrame>;
}
