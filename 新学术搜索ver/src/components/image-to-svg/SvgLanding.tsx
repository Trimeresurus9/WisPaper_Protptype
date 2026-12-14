import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FeaturePageFrame } from '../feature-seo/FeatureLandingLayout';
import { FeatureFaq } from '../feature-seo/FeatureFaq';
import type { SvgRoute } from '../feature-seo/routes';
import { figureToolPath, modelName, pptxToolPath, svgCopy } from './content';
import { SvgWorkbench } from './SvgWorkspace';
import { useSvgWorkspace } from './useSvgWorkspace';
import { SvgGuide } from './SvgGuide';
import { SvgExamples } from './SvgExamples';
import { svgAgentPath } from './tasks';
import './svg-landing.css';

// The public page explains the tool and hands an upload to /app/tools/png-to-svg.
// It never converts or charges by itself, so every element is stable in the prerendered HTML.
export function SvgLanding({page}: {page:SvgRoute}) {
  const {locale} = page;
  const copy = svgCopy[locale];
  // Keep the model name on one line. In Chinese it also keeps its lead-in 用, and the rest of the
  // title starts a new line as a unit: 用 Nano Banana 3 / 把图片转成 SVG 矢量图.
  const [beforeModel, afterModel] = copy.title.split(modelName);
  const cut = locale === 'zh' ? beforeModel.trimEnd().lastIndexOf(' ') + 1 : beforeModel.length;
  const rest = afterModel.trim();
  const state = useSvgWorkspace(locale,'landing');
  return <FeaturePageFrame page={page} still>
    <section className="svg-conversion" id="compare" aria-labelledby="fs-page-title">
      <div className="svg-hero-layout">
        <div className="svg-intro">
          <h1 id="fs-page-title">{beforeModel.slice(0, cut)}<span className="svg-model-name">{beforeModel.slice(cut) + modelName}</span>
            {rest && <>{' '}<span className="svg-title-rest">{rest}</span></>}</h1>
          <p>{copy.landingSubtitle.split(modelName).map((part, i) => <React.Fragment key={i}>
            {i > 0 && <span className="svg-model-name">{modelName}</span>}{part}</React.Fragment>)}</p>
          <a className="svg-hero-agent" href={svgAgentPath(locale)}>{copy.intake.agent}<ArrowUpRight size={15} aria-hidden="true"/></a>
        </div>
        <div className="svg-input-panel" id="svg-upload" tabIndex={-1}>
          <SvgWorkbench state={state} locale={locale} surface="landing"/>
        </div>
      </div>
    </section>
    <SvgExamples locale={locale}/>
    <SvgGuide locale={locale}>
      <div className="fs-guide svg-guide-faq" data-faq-only>
        <FeatureFaq locale={locale} heading={locale === 'zh' ? '图片转 SVG 常见问题' : 'Image to SVG FAQ'} rows={[...copy.faq]} onOpen={()=>state.track('faq_open')}/>
      </div>
      <section className="svg-guide-section svg-related-section" aria-labelledby="svg-related-heading">
        <h2 id="svg-related-heading">{copy.related.label}</h2>
        <nav className="svg-related" aria-labelledby="svg-related-heading">
          <a href={pptxToolPath}>{copy.related.pptx}<ArrowUpRight size={14}/></a>
          <a href={figureToolPath}>{copy.related.figure}<ArrowUpRight size={14}/></a>
          <a href="/app/tools">{copy.related.all}<ArrowUpRight size={14}/></a>
        </nav>
        <p className="svg-trademark">{copy.trademark}</p>
      </section>
    </SvgGuide>
  </FeaturePageFrame>;
}
