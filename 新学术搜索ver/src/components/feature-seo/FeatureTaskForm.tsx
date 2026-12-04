import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp, ChevronDown, ExternalLink, FileText, FileUp, X } from 'lucide-react';
import { Button } from '../coss-ui/button';
import { Field, FieldLabel } from '../coss-ui/field';
import { Label } from '../coss-ui/label';
import { Textarea } from '../coss-ui/textarea';
import type { FeatureContent } from './content';
import type { Chip } from './landingContent';
import { useFeatureTask } from './featureTask';
import type { ReviewMode } from './featureTaskState';
import { useFeatureScope } from './FeatureSpecimenScope';
import { featureLabels, featureOrigins, featureSlugs, type FeatureRoute } from './routes';
import { featureIcons } from './featureIcons';
import './feature-task-form.css';

export type PageProps = FeatureRoute;

export type TopicExample = { topic: string; reviewMode?: ReviewMode };
// launchWith lets a second input on the page (the closing call) reuse this form's settings and sign-in flow.
export type Composer = { useExample: (example: TopicExample) => void; launchWith: (topic: string) => void; pickFile: () => void };

const scopes = {
  // Hints restate each skill's own mode descriptions, including its time estimates.
  'nsfc-proposal': [
    { id: 'draft', zh: '起草申请书正文', en: 'Draft the proposal',
      hintZh: '先确认科学问题，再写各章。',
      hintEn: 'Confirm the question, then write each section.' },
    { id: 'chapter', zh: '修改已有章节', en: 'Revise a section',
      hintZh: '只改这一章，其余不变。', hintEn: 'Only this section changes.' },
    { id: 'abstract', zh: '撰写摘要与题目', en: 'Draft the abstract and title',
      hintZh: '中英文摘要与题目，或中译英。', hintEn: 'Chinese and English abstracts and titles.' },
    { id: 'length', zh: '调整篇幅', en: 'Adjust the length',
      hintZh: '扩写或压缩到篇幅要求之内。', hintEn: 'Expand or cut to the length limit.' },
  ],
  'paper-review': [
    { id: 'full', zh: '完整评审', en: 'Full review',
      hintZh: '4 位审稿人 + 查新 + 修改任务表，约 20 分钟。',
      hintEn: 'Four reviewers, prior-work search and a task table. About 20 min.' },
    { id: 'quick', zh: '快速评审', en: 'Quick review',
      hintZh: '只找最严重的 5 个问题，约 10 分钟。',
      hintEn: 'The five most serious problems. About 10 min.' },
    { id: 'methods', zh: '专项 · 实验与方法', en: 'Focus on experiments and methods',
      hintZh: '基线、消融、方差和数字核对，约 15 分钟。',
      hintEn: 'Baselines, ablations, variance and numbers. About 15 min.' },
    { id: 'writing', zh: '专项 · 写作与图表', en: 'Focus on writing and figures',
      hintZh: '逻辑、语法、LaTeX 和图表，约 15 分钟。',
      hintEn: 'Logic, grammar, LaTeX and figures. About 15 min.' },
    { id: 'rebuttal', zh: '审稿后 · 起草回应', en: 'Draft a rebuttal',
      hintZh: '逐条起草英文回复和修改任务表，约 15 分钟。',
      hintEn: 'Point-by-point English replies and a task table. About 15 min.' },
    { id: 'revision', zh: '审稿后 · 复查修改稿', en: 'Check a revision',
      hintZh: '逐条检查是否改到位，约 15 分钟。',
      hintEn: 'Checks each earlier finding was fixed. About 15 min.' },
  ],
};

export default function FeatureTaskForm({ page, content, composer, chips = [], chipsLabel, chipsStart = false, skillQuickStart = false }: {
  page: PageProps; content: FeatureContent; composer: React.Ref<Composer>; chips?: Chip[]; chipsLabel?: string;
  // Quick-start prompts: a click starts the task instead of only filling the box.
  chipsStart?: boolean;
  skillQuickStart?: boolean;
}) {
  const { feature, brand, locale } = page;
  const { id, preview } = useFeatureScope();
  const SkillIcon = featureIcons[feature];
  const zh = locale === 'zh';
  const review = feature === 'paper-review';
  const literature = feature === 'literature-review';
  const proposal = feature === 'nsfc-proposal';
  const choices = feature === 'nsfc-proposal' || feature === 'paper-review' ? scopes[feature] : [];
  const [scopeId, setScopeId] = useState(choices[0]?.id);
  const scope = choices.find(choice => choice.id === scopeId);
  const afterReview = review && (scopeId === 'rebuttal' || scopeId === 'revision');
  const [topic, setTopic] = useState('');
  const [reviewComments, setReviewComments] = useState('');
  const [options, setOptions] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [reviewMode, setReviewMode] = useState<ReviewMode>('quick');
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [commentsError, setCommentsError] = useState('');
  const [sampleNotice, setSampleNotice] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const filledFromExample = useRef(false);
  // Set when the closing call opens the picker, so a valid file goes straight to the settings.
  const settingsAfterPick = useRef(false);
  const { start, onEdit, onReviewModeChange, feedback, busy } = useFeatureTask(literature ? { ...page, reviewMode } : page);
  // The prototype-only privacy note stays out of the crawlable HTML.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  function pickChip(chip: Chip) {
    if (busy) return;
    if (chip.topic && chipsStart) {
      if (chip.scope) setScopeId(chip.scope);
      launchWith(chip.topic, !!chip.scope);
      return;
    }
    if (chip.topic) { fillExample({ topic: chip.topic }, skillQuickStart); return; }
    if (!chip.scope) return;
    setScopeId(chip.scope); setCommentsError(''); onEdit();
    if (review) {
      if (file) settings.current?.showModal();
      else fileInput.current?.click();
    } else {
      form.current?.querySelector('textarea')?.focus();
    }
  }

  function fillExample(example: TopicExample, replaceDraft = false) {
    if (busy || review) return;
    if (topic.length && !filledFromExample.current && !replaceDraft) {
      setSampleNotice(zh ? '已保留你填写的主题。' : 'Your existing topic has been kept.');
    } else {
      setTopic(example.topic);
      filledFromExample.current = true;
      if (literature && example.reviewMode && reviewMode !== example.reviewMode) {
        setReviewMode(example.reviewMode);
        onReviewModeChange(example.reviewMode);
      } else {
        onEdit();
      }
      setError('');
      setSampleNotice('');
    }
    form.current?.querySelector('textarea')?.focus();
  }
  function launchWith(text: string, hasScope = false) {
    if (busy || review || !text.trim()) return;
    filledFromExample.current = false;
    setTopic(text); setError(''); setSampleNotice(''); onEdit();
    if (literature || scope || hasScope) settings.current?.showModal();
    else start({ topic: text.trim(), options: options.trim(), file: null });
  }
  function pickFile() {
    if (busy || !review) return;
    settingsAfterPick.current = true;
    fileInput.current?.click();
  }
  useImperativeHandle(composer, () => ({ useExample: fillExample, launchWith, pickFile }));

  function selectFile(next?: File) {
    if (!next) return;
    if (next.type !== 'application/pdf' && !/\.pdf$/i.test(next.name)) {
      setFile(null);
      setError(zh ? '请选择 PDF 格式的稿件。' : 'Please choose a PDF manuscript.');
      return;
    }
    if (!next.size) {
      setFile(null);
      setError(zh ? '这个 PDF 是空文件，请更换稿件。' : 'This PDF is empty. Choose a different manuscript.');
      return;
    }
    setFile(next); setError(''); onEdit();
    if (settingsAfterPick.current) { settingsAfterPick.current = false; settings.current?.showModal(); }
  }

  function launch() {
    settings.current?.close();
    start({
      topic: (afterReview ? reviewComments : topic).trim(),
      options: [scope && scope[locale], options.trim()].filter(Boolean).join('\n'),
      file,
      ...(literature ? { reviewMode } : {}),
    });
  }

  function onCompose(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (review ? !file : !topic.trim()) {
      if (!review || !error) setError(review ? (zh ? '请先选择一份 PDF 稿件。' : 'Choose a PDF manuscript first.')
        : proposal ? (zh ? '请先写下研究问题或粘贴已有材料。' : 'Enter a research question or paste your existing material.')
        : (zh ? '请先写下你的研究主题。' : 'Enter your research topic first.'));
      if (review) fileInput.current?.focus();
      else form.current?.querySelector('textarea')?.focus();
      return;
    }
    setError('');
    setSampleNotice('');
    if (literature || scope) settings.current?.showModal();
    else launch();
  }

  function onSettingsSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (afterReview && !reviewComments.trim()) {
      setCommentsError(zh ? '请粘贴要回应或复查的审稿意见。' : 'Paste the comments to address or check.');
      settings.current?.querySelector('textarea')?.focus();
      return;
    }
    launch();
  }

  const label = literature ? (zh ? '综述主题' : 'Review topic') : proposal ? (zh ? '课题或已有材料' : 'Topic or proposal materials') : (zh ? '你的研究方向' : 'Your research interest');
  const nextLabel = feature === 'idea-discovery' ? content.cta : (zh ? '继续设置' : 'Continue to options');
  const settingsTitle = review ? (zh ? '论文评审设置' : 'Manuscript review options') : proposal ? (zh ? '申请书写作设置' : 'Proposal writing options') : (zh ? '文献综述设置' : 'Literature review options');
  const extraLabel = afterReview ? (zh ? '已有审稿意见' : 'Reviewer comments') : review ? (zh ? '评审重点（选填）' : 'Review focus (optional)') : proposal ? (zh ? '补充申请材料（选填）' : 'Additional materials (optional)') : (zh ? '综述范围（选填）' : 'Review scope (optional)');
  const extraHint = afterReview ? (zh ? '粘贴你要回应或希望复查的审稿意见。' : 'Paste the reviewer comments to address or check.')
    : proposal ? (zh ? '可粘贴相关论文、实验记录或已有章节。' : 'Add relevant papers, research notes or a draft section.')
    : review ? (zh ? '例如，重点检查实验对照是否公平。' : 'For example, check whether the comparisons are fair.')
    : (zh ? '例如，近五年的实证研究，约 2,000 字。' : 'For example, empirical studies from the past five years, about 2,000 words.');
  const submitLabel = scope && (afterReview || (proposal && scope.id !== 'draft')) ? scope[locale].replace(/^审稿后 · /, '') : content.cta;

  return <>
    <form className="fs-form" ref={form} id={id('fs-task')} onSubmit={onCompose}>
      <div className={'fs-input-surface' + (dragging ? ' is-dragging' : '') + (error ? ' has-error' : '')}
        onDragOver={review ? event => { event.preventDefault(); if (!busy) setDragging(true); } : undefined}
        onDragLeave={review ? () => setDragging(false) : undefined}
        onDrop={review ? event => { event.preventDefault(); setDragging(false); if (!busy) selectFile(event.dataTransfer.files[0]); } : undefined}>
        {review ? <>
          <input ref={fileInput} type="file" accept=".pdf,application/pdf" id={id('fs-manuscript')} className="fs-file-input"
            disabled={busy} aria-required="true" aria-invalid={!!error || undefined} aria-describedby={error ? id('fs-input-error') : undefined}
            onChange={event => { selectFile(event.target.files?.[0]); event.target.value = ''; }}/>
          <Label htmlFor={id('fs-manuscript')} className="fs-pick-file" title={file ? (zh ? '更换稿件' : 'Replace manuscript') : undefined}>
            {file ? <FileText size={22} aria-hidden="true"/> : <FileUp size={22} aria-hidden="true"/>}
            <span>{file?.name || (zh ? '选择 PDF 稿件，或拖放到这里' : 'Choose a PDF manuscript or drop it here')}</span>
          </Label>
        </> : <Field className="fs-text-field" disabled={busy}>
          <FieldLabel htmlFor={id('fs-topic')} className="fs-visually-hidden">{label}</FieldLabel>
          <Textarea unstyled className="fs-topic-input" id={id('fs-topic')} rows={2} value={topic} disabled={busy}
            aria-required="true" aria-invalid={!!error || undefined} aria-describedby={error ? id('fs-input-error') : undefined}
            placeholder={content.placeholder} onChange={event => { filledFromExample.current = false; setTopic(event.target.value); setError(''); setSampleNotice(''); onEdit(); }}
            onKeyDown={event => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}/>
        </Field>}
        {skillQuickStart && <label className="fs-skill-picker">
          <SkillIcon size={15} aria-hidden="true"/>
          <select name="skill" aria-label={zh ? '任务 Skill' : 'Task skill'} value={feature} disabled={busy}
            onChange={event => window.location.assign('./' + event.target.value)}>
            {featureSlugs.map(skill => <option key={skill} value={skill}>{featureLabels[skill][locale]}</option>)}
          </select>
          <ChevronDown size={12} aria-hidden="true"/>
        </label>}
        <Button className="fs-submit" size="icon" type="submit" loading={busy}
          aria-label={nextLabel} title={nextLabel} aria-haspopup={feature === 'idea-discovery' ? undefined : 'dialog'}>
          <ArrowUp size={21} strokeWidth={2} aria-hidden="true"/>
        </Button>
      </div>
      {!!chips.length && <div className="fs-chips" role="group" aria-label={chipsLabel}>
        {chipsLabel && <span className="fs-chips-label" aria-hidden="true">{chipsLabel}</span>}
        {chips.map(chip => <button key={chip.label} type="button" className="fs-chip" disabled={busy}
          aria-pressed={chip.scope ? chip.scope === scopeId : undefined} onClick={() => pickChip(chip)}>{chip.label}</button>)}
      </div>}
      {sampleNotice && <p className="fs-mode-help" role="status">{sampleNotice}</p>}
      {error && <p className="fs-error" role="alert" id={id('fs-input-error')}>{error}</p>}
    </form>

    {(literature || scope) && <dialog className="fs-task-settings fs-case-dialog" ref={settings} id={id('fs-task-settings')}
      aria-labelledby={id('fs-settings-title')} onClose={() => setCommentsError('')}
      onClick={event => { if (event.target === settings.current) settings.current?.close(); }}>
      <form className="fs-settings-form" onSubmit={onSettingsSubmit}>
        <header className="fs-settings-heading"><div className="fs-settings-title" id={id('fs-settings-title')}>{settingsTitle}</div>
          <Button variant="ghost" size="icon-sm" type="button" onClick={() => settings.current?.close()}
            aria-label={zh ? '返回输入框' : 'Back to input'}><X size={18} aria-hidden="true"/></Button>
        </header>
        {review && file && <div className="fs-selected-file"><FileText size={17} aria-hidden="true"/><span>{file.name}</span>
          <Button type="button" variant="ghost" size="icon-sm" className="fs-remove" aria-label={zh ? '移除稿件' : 'Remove manuscript'}
            onClick={() => { settings.current?.close(); setFile(null); setError(''); onEdit(); fileInput.current?.focus(); }}><X size={15} aria-hidden="true"/></Button>
        </div>}
        {scope && <div className="fs-settings-field">
          <Label htmlFor={id('fs-scope')}>{proposal ? (zh ? '写作范围' : 'Writing task') : (zh ? '评审方式' : 'Review type')}</Label>
          <div className="fs-select-wrap"><select id={id('fs-scope')} value={scope.id} onChange={event => { setScopeId(event.target.value); setCommentsError(''); onEdit(); }}>
            {choices.map(choice => <option key={choice.id} value={choice.id}>{choice[locale]}</option>)}
          </select><ChevronDown size={15} aria-hidden="true"/></div>
          <p className="fs-mode-help" aria-live="polite">{zh ? scope.hintZh : scope.hintEn}</p>
        </div>}
        {literature && <fieldset className="fs-settings-mode">
          <legend>{zh ? '综述模式' : 'Review mode'}</legend>
          <div className="fs-settings-radios">{(['quick','deep'] as const).map(mode =>
            <Label key={mode}><input type="radio" name={id('reviewMode')} value={mode} checked={mode === reviewMode}
              onChange={() => { setReviewMode(mode); onReviewModeChange(mode); }}/>
              <span>{mode === 'quick' ? (zh ? '快速综述' : 'Quick review') : (zh ? '深度综述' : 'Deep review')}</span>
            </Label>)}</div>
          <p className="fs-mode-help" id={id('fs-mode-help')} aria-live="polite">{reviewMode === 'quick'
            ? (zh ? 'AI Survey：只读摘要，几分钟出稿，附分类图。' : 'AI Survey: abstracts only, ready in minutes, with a taxonomy figure.')
            : (zh ? '按子问题检索，可读全文，耗时更长。' : 'Per sub-question, can read full texts. Takes longer.')}</p>
        </fieldset>}
        <Field className="fs-settings-field">
          <FieldLabel htmlFor={id('fs-options')}>{extraLabel}</FieldLabel>
          <Textarea unstyled className="fs-extra" id={id('fs-options')} rows={3} placeholder={extraHint}
            aria-required={afterReview || undefined} aria-invalid={!!commentsError || undefined} aria-describedby={commentsError ? id('fs-comments-error') : undefined}
            value={afterReview ? reviewComments : review ? topic : options}
            onChange={event => { (afterReview ? setReviewComments : review ? setTopic : setOptions)(event.target.value); onEdit(); setCommentsError(''); }}/>
        </Field>
        {commentsError && <p className="fs-error" role="alert" id={id('fs-comments-error')}>{commentsError}</p>}
        {review && mounted && <details className="fs-file-privacy"><summary>{zh ? '稿件隐私' : 'Manuscript privacy'}</summary>
          <p>{preview ? (zh ? '此演示只在当前页面检查你选择的 PDF。关闭页面即可清除本次选择。' : 'This preview checks your PDF in this page. Closing the page clears the selection.')
            : (zh ? '在这个本地原型里，稿件和评审要求保存在当前浏览器，供你登录后继续任务。清除本站浏览器数据可以删除副本。' : 'This local prototype keeps the manuscript and review instructions in this browser so you can continue after sign-in. Clear site data to delete the saved copy.')}</p>
          <a href={featureOrigins[brand] + '/privacy-policy'} target="_blank" rel="noreferrer">{zh ? '官网隐私政策' : 'Site privacy policy'} <ExternalLink size={12} aria-hidden="true"/></a>
        </details>}
        <Button className="fs-settings-submit" type="submit" loading={busy}>{submitLabel}</Button>
      </form>
    </dialog>}
    {(!preview || !error) && feedback}
  </>;
}
