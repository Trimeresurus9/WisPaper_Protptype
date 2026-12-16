import React from 'react';
import type { Locale } from '../feature-seo/content';
import { svgCopy } from './content';
import { SvgWorkbench } from './SvgWorkspace';
import { useSvgWorkspace } from './useSvgWorkspace';

export function AgentSvgWorkbench({ locale, onFile }: { locale: Locale; onFile: (file: File | undefined) => void }) {
  const state = useSvgWorkspace(locale, 'agent');
  React.useEffect(() => onFile(state.task?.file), [state.task?.file, onFile]);
  return (
    <section aria-label={svgCopy[locale].name} className="svg-agent-tool">
      <SvgWorkbench state={state} locale={locale} surface="agent" />
    </section>
  );
}
