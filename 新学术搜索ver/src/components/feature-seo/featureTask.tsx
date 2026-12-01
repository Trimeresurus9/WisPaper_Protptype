import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AgentLoginCard } from '../AgentLoginCard';
import { HOME_SESSION_KEY, readHomeSession } from '../home-task-config';
import { featureName, saveFeatureTask, trackFeatureInteraction, type FeatureContext, type FeatureDraft, type ReviewMode } from './featureTaskState';
import { useFeatureScope } from './FeatureSpecimenScope';
import './feature-task.css';

export { trackFeatureInteraction } from './featureTaskState';
export type { ReviewMode } from './featureTaskState';

export function signInToFeatureTask() {
  sessionStorage.setItem(HOME_SESSION_KEY, JSON.stringify({ ...readHomeSession(), signedIn: true }));
}

export function FeatureLogin({ context, draft, onComplete, onClose }: {
  context: FeatureContext; draft: FeatureDraft; onComplete: () => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<Element | null>(null);
  useEffect(() => {
    const element = dialog.current!;
    trigger.current = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (trigger.current instanceof HTMLElement) trigger.current.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(
    <dialog ref={dialog} className="feature-task-dialog" aria-label={context.locale === 'en' ? 'Sign in to continue' : '登录并继续任务'}
      onCancel={event => { event.preventDefault(); onClose(); }} onSubmit={event => event.stopPropagation()}>
      <button type="button" className="feature-task-close" aria-label={context.locale === 'en' ? 'Close sign-in dialog' : '关闭登录窗口'} onClick={onClose}><X size={17}/></button>
      <AgentLoginCard locale={context.locale} brandName={context.brand === 'qiewen' ? '切问' : 'WisPaper'} onComplete={onComplete} onEdit={onClose}
        taskContext={<div className="feature-task-context"><strong>{featureName({ ...context, reviewMode: draft.reviewMode ?? context.reviewMode })}</strong>
          {draft.topic.trim() && <p>{draft.topic}</p>}{draft.options.trim() && <p>{draft.options}</p>}
          {draft.file && <p>{draft.file.name}</p>}</div>} />
    </dialog>, document.body);
}

export function useFeatureTask(context: FeatureContext) {
  const { feature, brand, locale } = context;
  const { preview } = useFeatureScope();
  const [pending, setPending] = useState<FeatureDraft | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [previewSubmitted, setPreviewSubmitted] = useState(false);
  const submitting = useRef(false);
  const edited = useRef(false);
  const viewed = useRef('');
  const en = locale === 'en';
  useEffect(() => {
    if (preview) return;
    const key = [feature, brand, locale].join('/');
    if (viewed.current !== key) {
      viewed.current = key;
      edited.current = false;
      trackFeatureInteraction({ feature, brand, locale }, 'page_view');
    }
    // A browser Back action may restore this page from the back/forward cache.
    const restore = () => { submitting.current = false; setBusy(false); setPending(null); };
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, [feature, brand, locale, preview]);

  function onEdit(mode = context.reviewMode) {
    setError('');
    if (preview) {
      setPreviewSubmitted(false);
      return;
    }
    if (!edited.current) {
      edited.current = true;
      trackFeatureInteraction({ ...context, reviewMode: mode }, 'input_start');
    }
  }

  function onReviewModeChange(mode: ReviewMode) {
    if (feature !== 'literature-review') return;
    onEdit(mode);
    if (!preview) trackFeatureInteraction({ ...context, reviewMode: mode }, 'review_mode_selected');
  }

  async function launch(draft: FeatureDraft) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    try {
      const id = await saveFeatureTask(context, draft);
      window.location.assign('/app/agent?featureTask=' + encodeURIComponent(id));
    } catch {
      submitting.current = false;
      setBusy(false);
      setError(en ? 'Your task is still here. Check browser storage or available space, then try again.' : '任务内容已保留。请检查浏览器存储权限或剩余空间后重试。');
    }
  }

  function start(draft: FeatureDraft) {
    if (submitting.current || pending) return;
    if (feature === 'paper-review') {
      if (!draft.file || (!/\.pdf$/i.test(draft.file.name) && draft.file.type !== 'application/pdf') || draft.file.size === 0) {
        setError(en ? 'Choose a non-empty PDF manuscript to review.' : '请选择一份非空的 PDF 稿件后开始评审。');
        return;
      }
    } else if (!draft.topic.trim()) {
      setError(en ? 'Enter a research topic or question first.' : '请先填写研究主题或问题。');
      return;
    }
    setError('');
    if (preview) {
      setPreviewSubmitted(true);
      return;
    }
    const selected = { ...draft, reviewMode: draft.reviewMode ?? context.reviewMode };
    const selection = { ...context, reviewMode: selected.reviewMode };
    trackFeatureInteraction(selection, 'submit');
    if (readHomeSession().signedIn) void launch(selected);
    else {
      setPending(selected);
      trackFeatureInteraction(selection, 'login_required');
    }
  }

  function completeLogin() {
    if (!pending || submitting.current) return;
    const draft = pending;
    setPending(null);
    try { signInToFeatureTask(); }
    catch {
      setError(en ? 'Allow session storage in this browser and try again. Your task is still here.' : '请允许浏览器使用会话存储后重试，任务内容已保留。');
      return;
    }
    trackFeatureInteraction({ ...context, reviewMode: draft.reviewMode }, 'login_completed');
    void launch(draft);
  }

  const feedback = <>
    {error && <p className="feature-task-error" role="alert">{error}</p>}
    {preview && previewSubmitted && <p className="fs-mode-help" role="status">
      {en ? 'Demo submitted. Your input stays in this preview.' : '演示提交成功。本次输入仅保留在当前预览中。'}
    </p>}
    {!preview && pending && <FeatureLogin context={context} draft={pending} onComplete={completeLogin} onClose={() => setPending(null)} />}
  </>;
  return { start, onEdit, onReviewModeChange, busy, feedback };
}
