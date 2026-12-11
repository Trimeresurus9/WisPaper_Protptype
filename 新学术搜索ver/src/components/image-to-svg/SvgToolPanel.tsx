import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Locale } from '../feature-seo/content';
import { svgCopy } from './content';
import { SvgWorkbench, TaskLink } from './SvgWorkspace';
import { useSvgWorkspace } from './useSvgWorkspace';

export function AgentSvgWorkbench({locale,onFile}: {locale:Locale;onFile:(file:File | undefined)=>void}) {
  const state = useSvgWorkspace(locale,'agent');
  React.useEffect(()=>onFile(state.task?.file),[state.task?.file,onFile]);
  return <section aria-label={svgCopy[locale].name} className="svg-agent-tool">
    <SvgWorkbench state={state} locale={locale} surface="agent"/>
  </section>;
}

export function SvgToolPanel({locale}: {locale:Locale}) {
  const surface = 'tools';
  const state = useSvgWorkspace(locale,surface);
  const zh=locale==='zh';
  return <main className="svg-tool-panel">
    <span className="svg-back"><TaskLink href="/app/tools" state={state}><ArrowLeft size={16}/>{zh?'科研工具':'Research tools'}</TaskLink></span>
    <div><h1>{svgCopy[locale].name}</h1><p>{svgCopy[locale].subtitle}</p>
    <SvgWorkbench state={state} locale={locale} surface={surface}/></div>
  </main>;
}
