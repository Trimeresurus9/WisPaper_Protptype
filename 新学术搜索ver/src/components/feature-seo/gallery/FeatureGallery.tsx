import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Code2, Columns4, Globe2 } from 'lucide-react';
import { Dialog, DialogTrigger } from '../../coss-ui/dialog';
import { Select, SelectItem, SelectPopup, SelectTrigger } from '../../coss-ui/select';
import { ToggleGroup, ToggleGroupItem } from '../../coss-ui/toggle-group';
import '../feature-seo.css';
import { getContent } from '../content';
import { brandName, getLandingCopy } from '../landingContent';
import { featureLabels, featurePath, type FeatureRoute } from '../routes';
import { FeaturePageFrame, FeatureHero } from '../FeatureLandingLayout';
import { FeatureSpecimenScope } from '../FeatureSpecimenScope';
import FeatureTaskForm, { type Composer, type TopicExample } from '../FeatureTaskForm';
import FeatureDecisionGuide from '../FeatureDecisionGuide';
import FeatureCaseStudio from '../FeatureCaseStudio';
import FeatureCapabilities from '../FeatureCapabilities';
import SourceDialog from './SourceDialog';
import { editions, features, featureIcons, modules, readSelection, selectionHref, type Edition, type ModuleId, type Selection } from './catalog';
import './gallery.css';

const moduleOrder: ModuleId[] = ['frame', 'hero', 'form', 'steps', 'capabilities', 'guide'];

function Specimen({ module, page, composer, onExample }: {
  module: ModuleId; page: FeatureRoute; composer?: React.Ref<Composer>; onExample: (example: TopicExample) => void;
}) {
  const content = getContent(page.feature, page.brand, page.locale);
  const copy = getLandingCopy(page.feature, page.brand, page.locale);
  const form = <FeatureTaskForm page={page} content={content} composer={composer ?? null}/>;
  switch (module) {
    case 'frame': return <FeaturePageFrame page={page}>{null}</FeaturePageFrame>;
    case 'hero': return <FeatureHero eyebrow={copy.eyebrow} title={content.title} subtitle={content.description} form={form}/>;
    case 'form': return form;
    case 'steps': return copy.studio && copy.cases
      ? <FeatureCaseStudio heading={copy.casesHeading ?? ''} cases={copy.cases} studio={copy.studio} locale={page.locale} agentName={brandName(page.brand)}/> : null;
    case 'capabilities': return <FeatureCapabilities copy={copy} locale={page.locale}/>;
    case 'guide': return <FeatureDecisionGuide page={page} content={content} faqOnly items={copy.litV4?.faq}/>;
  }
}

export default function FeatureGallery() {
  const [selection, setSelection] = useState(readSelection);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [example, setExample] = useState<TopicExample | null>(null);
  const literatureForm = useRef<Composer>(null);
  const { module, feature, edition } = selection;
  const market = editions[edition];
  const current = modules[module];

  useEffect(() => {
    const restore = () => { setSelection(readSelection()); setSourceOpen(false); setExample(null); };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  useEffect(() => {
    if (example && module === 'form') {
      literatureForm.current?.useExample(example);
      setExample(null);
    }
  }, [example, module]);

  function select(next: Selection) {
    const href = selectionHref(next);
    if (location.pathname + location.search + location.hash !== href) window.history.pushState(null, '', href);
    setSelection(next);
    window.scrollTo(0, 0);
  }
  function showExample(sample: TopicExample) {
    setExample(sample);
    select({ ...selection, feature: 'literature-review', module: 'form' });
  }

  function grid(which: ModuleId) {
    return <div key={edition + '-' + which} className="fg-grid" data-view={feature === 'all' ? 'compare' : 'single'}
      role="region" aria-label={modules[which].name + '变体'} hidden={which !== module}>
      {features.map(id => {
        const visible = feature === 'all' || feature === id;
        const page = { feature: id, brand: market.brand, locale: market.locale };
        const path = featurePath(page, true);
        const Icon = featureIcons[id];
        const prefix = ['fg', edition, which, id].join('-');
        return <section key={id} hidden={!visible} className={'fg-specimen fg-specimen-' + which} aria-labelledby={prefix + '-name'}>
          <header className="fg-specimen-head">
            <h2 id={prefix + '-name'}><span className="fg-feature-icon"><Icon size={18} strokeWidth={1.7} aria-hidden="true"/></span>{featureLabels[id].zh}</h2>
            <a href={path} target="_blank" rel="noreferrer" aria-label={'打开' + market.label + featureLabels[id].zh + '落地页'}>
              落地页<ArrowUpRight size={14} aria-hidden="true"/>
            </a>
          </header>
          <div className={'fg-canvas fs-page fs-' + id} lang={market.locale === 'zh' ? 'zh-CN' : 'en'}>
            <FeatureSpecimenScope prefix={prefix} basePath={path}>
              <Specimen module={which} page={page} onExample={showExample}
                composer={which === 'form' && id === 'literature-review' ? literatureForm : undefined}/>
            </FeatureSpecimenScope>
          </div>
        </section>;
      })}
    </div>;
  }

  return <div className="fg-app">
    <a className="fg-skip" href="#fg-main">跳到组件预览</a>
    <header className="fg-header"><div className="fg-header-inner">
      <div className="fg-wordmark"><img src="/feature-seo/wispaper.webp" alt=""/><strong>WisPaper</strong></div>
      <span className="fg-header-divider" aria-hidden="true"/><span className="fg-product-title">落地页组件库</span>
      <Select value={edition} onValueChange={value => {
        if (value) select({ ...selection, edition: value as Edition });
      }}>
        <SelectTrigger className="fg-edition" aria-label={'预览品牌与语言：' + market.label}>
          <Globe2 size={15} aria-hidden="true"/><span>{market.label}</span>
        </SelectTrigger>
        <SelectPopup align="end" alignItemWithTrigger={false}>
          {Object.entries(editions).map(([value, item]) => <SelectItem key={value} value={value}>{item.label}</SelectItem>)}
        </SelectPopup>
      </Select>
    </div></header>
    <nav className="fg-modules" aria-label="组件目录"><div className="fg-module-list">
      {moduleOrder.map(id => {
        const { icon: Icon, name } = modules[id];
        const next = { ...selection, module: id };
        return <a key={id} href={selectionHref(next)} aria-current={module === id ? 'page' : undefined}
          onClick={event => {
            if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault(); select(next);
          }}>
          <Icon size={16} strokeWidth={1.7} aria-hidden="true"/><span>{name}</span>
        </a>;
      })}
    </div></nav>
    <main className="fg-main" id="fg-main" tabIndex={-1}>
      <div className="fg-main-head">
        <div><h1>{current.name}</h1><code className="fg-symbol">{current.component}</code></div>
        <Dialog open={sourceOpen} onOpenChange={setSourceOpen}>
          <DialogTrigger className="fg-source-trigger" render={<button type="button"/>}>
            <Code2 size={16} aria-hidden="true"/>查看源码
          </DialogTrigger>
          {sourceOpen && <SourceDialog module={module} feature={feature}/>}
        </Dialog>
      </div>
      <ToggleGroup className="fg-filters" aria-label="筛选功能变体" value={[feature]}
        onValueChange={values => {
          const next = values[0] as Selection['feature'] | undefined;
          if (next) select({ ...selection, feature: next });
        }}>
        <ToggleGroupItem value="all"><Columns4 size={15} aria-hidden="true"/>
          <span className="fg-compare-wide">并排对照</span><span className="fg-compare-narrow">全部变体</span>
        </ToggleGroupItem>
        {features.map(id => <ToggleGroupItem key={id} value={id}>{featureLabels[id].zh}</ToggleGroupItem>)}
      </ToggleGroup>
      {grid('form')}
      {module !== 'form' && grid(module)}
    </main>
  </div>;
}
