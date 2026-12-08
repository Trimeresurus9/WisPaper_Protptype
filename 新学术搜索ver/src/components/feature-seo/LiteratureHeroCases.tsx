import React, { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, FlaskConical, FolderOpen, ListChecks, Scan, Search } from 'lucide-react';
import type { Locale } from './content';
import { useFeatureScope } from './FeatureSpecimenScope';
import ReviewDocument from './ReviewDocument';
import { TaskFileHeader, TaskFileRow } from './TaskFile';
import { literatureHeroCases, reviewDocumentPath, type LiteratureHeroCase } from './literatureCaseSources';
import './literature-hero-cases.css';

const TaskAuxiliary = lazy(() => import('./TaskAuxiliary'));
const tools = ['files', 'search', 'plan', 'preview'] as const;
type Tool = typeof tools[number];
type FileChoice = 'report' | 'auxiliary';

function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number, count: number, select: (index: number) => void) {
  let next: number;
  switch (event.key) {
    case 'ArrowRight': case 'ArrowDown': next = (index + 1) % count; break;
    case 'ArrowLeft': case 'ArrowUp': next = (index - 1 + count) % count; break;
    case 'Home': next = 0; break;
    case 'End': next = count - 1; break;
    default: return;
  }
  event.preventDefault();
  select(next);
  event.currentTarget.closest('[role=tablist]')?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
}

function CaseRoom({ item, locale, narrow }: { item: LiteratureHeroCase; locale: Locale; narrow: boolean }) {
  const { id } = useFeatureScope();
  const [tool, setTool] = useState<Tool>('preview');
  const [file, setFile] = useState<FileChoice>('report');
  const [returnTo, setReturnTo] = useState<Exclude<Tool, 'preview'>>('files');
  const [loadedAuxiliary, setLoadedAuxiliary] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const zh = locale === 'zh';
  const copy = item.copy[locale];
  const research = item.auxiliary.kind === 'dialogue';
  const labels = {
    files: zh ? '近期文件' : 'Recent files', search: zh ? '检索结果' : 'Search results',
    plan: research ? (zh ? '研究计划' : 'Research plan') : (zh ? '执行计划' : 'Execution plan'),
    preview: zh ? '文件预览' : 'File preview',
  };
  const short = zh ? ['文件', '检索', '计划', '预览'] : ['Files', 'Search', 'Plan', 'Preview'];
  const icons = { files: FolderOpen, search: Search, plan: research ? FlaskConical : ListChecks, preview: Scan };
  const toolId = (key: Tool) => id('lh-' + item.id + '-' + key);
  const viewerId = id('lh-workspace-' + item.id);
  const aux = item.auxiliary;
  const auxVisible = tool === 'preview' && file === 'auxiliary' || tool === 'plan' && research;

  function selectTool(next: Tool) {
    if (next !== 'preview') setReturnTo(next);
    if (next === 'plan' && research) setLoadedAuxiliary(true);
    setTool(next);
  }
  function focusPanel() {
    requestAnimationFrame(() => {
      body.current?.focus({ preventScroll: true });
      if (narrow) workspace.current?.scrollIntoView({ block: 'start' });
    });
  }
  function openFile(choice: FileChoice) {
    if (choice === 'auxiliary') setLoadedAuxiliary(true);
    setFile(choice);
    selectTool('preview');
    focusPanel();
  }
  function goBack() {
    selectTool(returnTo);
    rail.current?.querySelector<HTMLButtonElement>('[data-tool="' + returnTo + '"]')?.focus({ preventScroll: true });
  }
  const backLabel = (zh ? '返回' : 'Back to ') + labels[returnTo];
  const reportRow = (compact = false) => <TaskFileRow name={item.file} bytes={item.bytes} locale={locale} compact={compact}
    current={tool === 'preview' && file === 'report'} onOpen={() => openFile('report')}/>;
  const auxRow = (compact = false) => <TaskFileRow name={aux.file} bytes={aux.bytes} locale={locale} compact={compact}
    current={tool === 'preview' && file === 'auxiliary'} onOpen={() => openFile('auxiliary')}/>;

  return <>
    <div className="lh-conversation">
      <header className="lh-task-head"><h3 tabIndex={0} title={copy.title}><span>{copy.title}</span></h3>
        <a className="lh-replay" href={item.url} target="_blank" rel="noreferrer">{zh ? '查看完整回放' : 'Open full replay'}<ArrowUpRight size={14} aria-hidden="true"/></a>
      </header>
      <div className="lh-chat-body">
        <dl className="lh-exchange">
          <dt className="fs-visually-hidden">{zh ? '提问' : 'Question'}</dt>
          <dd className="lh-question">{copy.ask}</dd>
          <dt className="lh-assistant"><img src="/feature-seo/wispaper.webp" alt="" width="21" height="21"/>WisPaper</dt>
          <dd className="lh-answer">{copy.reply}</dd>
        </dl>
        <div className="lh-deliveries">
          {reportRow()}
          {aux.kind === 'table' && auxRow()}
        </div>
        <button type="button" className="lh-more-files" onClick={() => { selectTool('files'); focusPanel(); }}>
          {zh ? '查看近期文件' : 'View recent files'}<ChevronRight size={14} aria-hidden="true"/>
        </button>
      </div>
    </div>
    <div className="lh-workspace" ref={workspace}>
      <div className="lh-tools" role="tablist" ref={rail} aria-label={zh ? '任务工具' : 'Task tools'} aria-orientation={narrow ? 'horizontal' : 'vertical'}>
        {tools.map((key, i) => {
          const Icon = icons[key];
          return <button type="button" role="tab" data-tool={key} key={key} id={toolId(key)} aria-label={labels[key]}
            aria-controls={viewerId} aria-selected={tool === key} tabIndex={tool === key ? 0 : -1}
            onClick={() => selectTool(key)} onKeyDown={event => navigateTabs(event, i, tools.length, n => selectTool(tools[n]))}>
            <Icon size={19} strokeWidth={1.65} aria-hidden="true"/><span className="lh-tool-short" aria-hidden="true">{short[i]}</span>
            <span className="lh-tool-tip" aria-hidden="true">{labels[key]}</span>
          </button>;
        })}
      </div>
      <div className="lh-tool-panel" ref={body} id={viewerId} role="tabpanel" aria-labelledby={toolId(tool)} tabIndex={0}>
        <header className="lh-pane-head">
          <h4 className="lh-panel-title">{labels[tool]}</h4>
          {tool === 'preview' && <button type="button" onClick={goBack} title={backLabel} aria-label={backLabel}><ChevronLeft size={17} aria-hidden="true"/></button>}
        </header>
        <div className="lh-view" hidden={tool !== 'preview' || file !== 'report'}>
          <ReviewDocument item={item} locale={locale}/>
        </div>
        {loadedAuxiliary && <div className="lh-view lh-secondary" hidden={!auxVisible}>
          <TaskFileHeader name={aux.file} url={reviewDocumentPath(item, aux.file)} locale={locale}/>
          <Suspense fallback={<p className="lh-wait" role="status">{zh ? '正在打开文件…' : 'Opening file…'}</p>}>
            <TaskAuxiliary item={item} locale={locale}/>
          </Suspense>
        </div>}
        {tool === 'files' && <div className="lh-view">
          <div className="lh-recent">{auxRow(true)}{reportRow(true)}</div>
        </div>}
        {tool === 'search' && <div className="lh-view">
          <div className="lh-side-scroll">
            <p className="lh-query" lang="en"><Search size={16} aria-hidden="true"/>{item.query}</p>
            <ol className="lh-hits" lang="en">{item.hits.map(hit => <li key={hit.url}>
              <a href={hit.url} target="_blank" rel="noreferrer">{hit.title}<ArrowUpRight size={14} aria-hidden="true"/></a>
              <p>{hit.authors}</p><p>{hit.venue} · {hit.year}</p>
            </li>)}</ol>
          </div>
        </div>}
        {tool === 'plan' && item.plan && <div className="lh-view">
          <div className="lh-side-scroll"><h5 className="lh-plan-name">{item.plan.title[locale]}</h5>
            <ol className="lh-plan">{item.plan.steps[locale].map(step => <li key={step}>
              <span className="lh-step-icon"><Check size={13} strokeWidth={2.2} aria-hidden="true"/></span><span>{step}</span>
              <small>{zh ? '已完成' : 'Completed'}</small>
            </li>)}</ol>
          </div>
        </div>}
      </div>
    </div>
  </>;
}

export default function LiteratureHeroCases({ locale }: { locale: Locale }) {
  const { id } = useFeatureScope();
  const [active, setActive] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const zh = locale === 'zh';
  useEffect(() => {
    const media = window.matchMedia('(max-width: 800px)');
    const update = () => setNarrow(media.matches);
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return <div className="lh-cases" id={id('fs-cases')} role="region" aria-labelledby={id('lh-title')}>
    <h2 className="fs-visually-hidden" id={id('lh-title')}>{zh ? '综述案例' : 'Review cases'}</h2>
    <div className="lh-panel">
      <div className="lh-case-list" role="tablist" aria-labelledby={id('lh-title')} aria-orientation="vertical">
        {literatureHeroCases.map((item, index) =>
          <button key={item.id} type="button" role="tab" id={id('lh-tab-' + item.id)} aria-controls={id('lh-panel-' + item.id)}
            aria-selected={active === index} tabIndex={active === index ? 0 : -1}
            onKeyDown={event => navigateTabs(event, index, literatureHeroCases.length, setActive)} onClick={() => setActive(index)}>
            {item.copy[locale].name}
          </button>)}
      </div>
      <div className="lh-case-picker">
        <select aria-labelledby={id('lh-title')} aria-controls={id('lh-panel-' + literatureHeroCases[active].id)}
          value={active} onChange={event => setActive(Number(event.target.value))}>
          {literatureHeroCases.map((item, index) => <option key={item.id} value={index}>{item.copy[locale].name}</option>)}
        </select>
      </div>
      {literatureHeroCases.map((item, index) =>
        <div key={item.id} className="lh-room" role="tabpanel" id={id('lh-panel-' + item.id)} aria-labelledby={id('lh-tab-' + item.id)} hidden={active !== index} tabIndex={0}>
          <CaseRoom item={item} locale={locale} narrow={narrow}/>
        </div>)}
    </div>
  </div>;
}
