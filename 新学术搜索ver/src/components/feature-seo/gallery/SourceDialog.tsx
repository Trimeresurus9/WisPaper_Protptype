import React, { useEffect, useState } from 'react';
import { Check, Copy, FileCode2, X } from 'lucide-react';
import { Button } from '../../coss-ui/button';
import { DialogClose, DialogDescription, DialogPopup, DialogTitle } from '../../coss-ui/dialog';
import { modules, type ModuleId, type Selection } from './catalog';

const loaders = import.meta.glob<string>([
  '../{FeatureLandingLayout,FeatureSeoPage,FeatureTaskForm,featureTask,FeatureWalkthrough,CaseWorkbench,IdeaWalkthrough,LiteratureWalkthrough,ReviewWalkthrough,ProposalWalkthrough,FeatureDecisionGuide}.tsx',
  '../{feature-seo,feature-task-form,case-workbench,feature-guide}.css',
  '../{content,proposalContent,featureIcons,landingContent}.ts',
  '../../coss-ui/{button,card,field,label,separator,textarea}.tsx',
], { query: '?raw', import: 'default' });

const walkthroughFiles = {
  'idea-discovery': 'IdeaWalkthrough.tsx',
  'literature-review': 'LiteratureWalkthrough.tsx',
  'paper-review': 'ReviewWalkthrough.tsx',
  'nsfc-proposal': 'ProposalWalkthrough.tsx',
};

export default function SourceDialog({ module, feature }: { module: ModuleId; feature: Selection['feature'] }) {
  const info = modules[module];
  const [file, setFile] = useState<string>(module === 'steps' && feature !== 'all' ? walkthroughFiles[feature] : info.files[0]);
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [copyState, setCopyState] = useState<'ready' | 'done' | 'manual'>('ready');

  useEffect(() => {
    let current = true;
    setCode(''); setError(false); setCopyState('ready');
    const load = loaders['../' + file];
    if (load) load().then(source => { if (current) setCode(source); }, () => { if (current) setError(true); });
    else setError(true);
    return () => { current = false; };
  }, [file]);

  async function copy() {
    try { await navigator.clipboard.writeText(code); setCopyState('done'); }
    catch { setCopyState('manual'); }
  }

  return <DialogPopup className="fg-source" bottomStickOnMobile={false} showCloseButton={false}>
    <header className="fg-source-head">
      <div><DialogTitle>{info.name}源码</DialogTitle><DialogDescription>{info.note}</DialogDescription></div>
      <DialogClose className="fg-icon-btn" aria-label="关闭源码"><X size={18} aria-hidden="true"/></DialogClose>
    </header>
    <div className="fg-source-tools">
      <label><FileCode2 size={16} aria-hidden="true"/><select aria-label="源文件" value={file} onChange={e => setFile(e.target.value)}>
        <optgroup label="落地页组件">{info.files.map(name => <option key={name}>{name}</option>)}</optgroup>
        <optgroup label="coss ui">{info.primitives.map(name =>
          <option key={name} value={'../coss-ui/' + name + '.tsx'}>{name}.tsx</option>)}</optgroup>
      </select></label>
      <Button variant="outline" size="sm" onClick={copy} disabled={!code}>
        {copyState === 'done' ? <Check aria-hidden="true"/> : <Copy aria-hidden="true"/>}{copyState === 'done' ? '已复制' : '复制代码'}
      </Button>
    </div>
    <code className="fg-file-path">src/components/{file.startsWith('../') ? file.slice(3) : 'feature-seo/' + file}</code>
    {copyState === 'manual' && <p role="status">可以选中下方源码复制。</p>}
    {code ? <pre tabIndex={0} aria-label={file + ' 源码'}><code>{code}</code></pre>
      : <p role="status">{error ? '源文件未能加载，请重新打开或选择其他文件。' : '正在读取源文件…'}</p>}
  </DialogPopup>;
}
