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
import { getLandingCopy } from './landingContent';

export default function FeatureSeoPage(page: FeatureRoute) {
  const { feature, brand, locale } = page;
  const content = getContent(feature, brand, locale);
  const copy = getLandingCopy(feature, brand, locale);
  const composer = useRef<Composer>(null);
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
