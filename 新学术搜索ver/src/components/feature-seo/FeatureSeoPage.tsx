import React, { useRef } from 'react';
import '../../feature-index.css';
import './feature-seo.css';
import { getContent } from './content';
import { type FeatureRoute, type PublicFeatureRoute } from './routes';
import { SvgLanding } from '../image-to-svg/SvgLanding';
import { FeaturePageFrame, FeatureHero } from './FeatureLandingLayout';
import FeatureDecisionGuide from './FeatureDecisionGuide';
import FeatureTaskForm, { type Composer } from './FeatureTaskForm';
import FeatureWalkthrough from './FeatureWalkthrough';
import { FeatureAudience, FeatureClosingCta, FeatureHowItWorks, FeatureMoreTools, FeatureOutputPreview } from './FeatureSections';
import { FeatureAdvantages, FeatureAudienceCards, FeatureClosingInput } from './FeatureLandingV2';
import FeatureFlow from './FeatureFlow';
import { LitAfter, LitHeroVideo, LitPoints, LitProof, LitScenarios, LitVideo } from './FeatureLiteratureV3';
import { Lit4After, Lit4Caps, Lit4HowTo, Lit4Proof } from './FeatureLiteratureV4';
import LiteratureHeroCases from './LiteratureHeroCases';
import LiteratureCaseStudio from './LiteratureCaseStudio';
import FeatureCapabilities from './FeatureCapabilities';
import FeatureCaseStudio from './FeatureCaseStudio';
import { brandName, getLandingCopy } from './landingContent';

export default function FeatureSeoPage(page: PublicFeatureRoute) {
  return page.feature === 'image-to-svg' ? <SvgLanding page={page}/> : <ResearchFeaturePage {...page}/>;
}

function ResearchFeaturePage(page: FeatureRoute) {
  const { feature, brand, locale } = page;
  const content = getContent(feature, brand, locale);
  const copy = getLandingCopy(feature, brand, locale, page.variant);
  const composer = useRef<Composer>(null);

  // Literature review, third round: real references first, then the real case (a recording once
  // one exists, the animated case window until then), what the search does differently, scenarios
  // and what comes after. Motion is kept, as on the other pages.
  const lit = copy.litV3;
  // The current WisPaper hero shows the cases directly below the task composer.
  if (lit && copy.cases && !page.variant) {
    return <FeaturePageFrame page={page} still>
      <FeatureHero eyebrow={copy.eyebrow} title={content.title} subtitle={content.description}
        form={<FeatureTaskForm page={page} content={content} composer={composer} chips={copy.chips} chipsLabel={copy.examplesLabel} skillQuickStart/>}
        media={brand === 'wispaper' ? <LiteratureHeroCases locale={locale}/> : <LitHeroVideo video={lit.video} locale={locale}/>}/>
      {copy.litV4 && <>
        <Lit4Proof proof={copy.litV4.proof}/>
        <Lit4Caps caps={copy.litV4.caps}/>
        <FeatureAdvantages copy={copy} content={content} locale={locale} tableOnly/>
        <Lit4After after={copy.litV4.after}/>
        <Lit4HowTo howto={copy.litV4.howto}/>
        <FeatureDecisionGuide page={page} content={content} faqOnly items={copy.litV4.faq}/>
      </>}
      <FeatureClosingInput copy={copy} composer={composer} placeholder={content.placeholder} locale={locale}/>
    </FeaturePageFrame>;
  }
  // Third round, archived at ?v=3 for comparison.
  if (lit && copy.cases) {
    return <FeaturePageFrame page={page}>
      <FeatureHero eyebrow={copy.eyebrow} title={content.title} subtitle={content.description}
        form={<FeatureTaskForm page={page} content={content} composer={composer} chips={copy.chips} chipsLabel={copy.examplesLabel} chipsStart/>}/>
      <LitProof proof={lit.proof}/>
      {lit.video.src || !copy.studio ? <LitVideo video={lit.video} cases={copy.cases} locale={locale}/>
        : <LiteratureCaseStudio heading={copy.casesHeading ?? ''} cases={copy.cases} studio={copy.studio} locale={locale} agentName={brandName(brand)}
          onStart={card => card.topic && composer.current?.useExample({ topic: card.topic })}/>}
      <LitPoints points={lit.points}/>
      <LitScenarios scenarios={lit.scenarios}/>
      <FeatureAdvantages copy={copy} content={content} locale={locale} tableOnly/>
      <LitAfter after={lit.after}/>
      <FeatureFlow copy={copy} locale={locale} agentName={brandName(brand)}/>
      <FeatureDecisionGuide page={page} content={content} faqOnly/>
      <FeatureClosingInput copy={copy} composer={composer} placeholder={content.placeholder} locale={locale}/>
    </FeaturePageFrame>;
  }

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
