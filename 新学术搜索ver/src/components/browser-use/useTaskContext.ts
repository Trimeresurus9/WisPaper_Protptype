import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSandboxEnvironment } from '../sandbox/useSandboxEnvironment';
import { advanceEnvironment } from '../sandbox/environment';
import { useHostText } from '../sandbox/HostLanguage';
import {
  CACHE_MS, IDLE_COMPRESS_MS, LONG_CONTEXT_TOKENS, compress, historyTokens, manualAction,
  modelHistory, shouldCompress, shouldWarn, type Cleanup, type ContextTurn,
} from './context';

export type PreviewMode = 'default' | 'expired' | 'cached' | 'closed' | 'fail';
export type ResumeChoice = { clear: boolean; mute: boolean };

export function useTaskContext(turns: ContextTurn[], executing: boolean, paused: boolean,
  enabled: boolean, demo: boolean, notify: (message: string) => void) {
  const t = useHostText();
  const [previewAt, setPreviewAt] = useState(() => demo ? Date.now() : undefined);
  const now = () => previewAt ?? Date.now();
  const [{ mode: preview, seconds }, setPreview] = useState<{ mode: PreviewMode; seconds: number }>({ mode: 'default', seconds: 0 });
  const idleSince = useRef(now());
  const [optedAt, setOptedAt] = useState<number>();
  const [muted, setMuted] = useState(false);
  const [warning, setWarning] = useState(false);
  const [cleanup, setCleanup] = useState<Cleanup>();
  const attemptedAt = useRef(-1);
  const history = useMemo(() => modelHistory(turns, cleanup), [turns, cleanup]);
  const tokens = useMemo(() => historyTokens(history), [history]);
  const automatic = optedAt !== undefined;
  const long = tokens >= LONG_CONTEXT_TOKENS;
  // The host normally sleeps after 60s. Reserve the cache window only for an
  // opted-in long conversation, never wake a sleeping host for compression.
  const reserve = automatic && (long || attemptedAt.current >= idleSince.current);
  const sandbox = useSandboxEnvironment(executing, enabled, reserve ? CACHE_MS : undefined, previewAt);
  const busy = executing || paused || sandbox.preparing;
  const idle = (at: number) => at - idleSince.current;
  const cached = (at: number) => preview === 'cached' || (preview !== 'expired' && idle(at) < CACHE_MS);

  // A new completed turn starts an idle period. Editing a draft, inspecting
  // usage and compressing history must not move that timestamp.
  useLayoutEffect(() => {
    if (busy) return;
    idleSince.current = now();
    attemptedAt.current = -1;
    if (demo) setPreview({ mode: 'default', seconds: 0 });
  }, [busy, turns.length]);

  function clean(auto = false, at = now()) {
    const action = manualAction(idle(at), cached(at));
    const through = turns[turns.length - 1]?.id;
    if (!through) return history;
    if (action === 'compress') {
      if (long) attemptedAt.current = at;
      if (preview === 'fail') {
        notify(t('压缩失败，已保留原上下文', 'Compression failed. Your context is unchanged.'));
        return history;
      }
    }
    const next = { through, summary: action === 'compress' ? compress(history) : undefined };
    const payload = modelHistory(turns, next);
    setCleanup(next);
    notify(action === 'trim'
      ? t('已保留最近 ' + payload.turns.length + ' 轮问答，聊天记录不变', 'Kept the last ' + payload.turns.length + (payload.turns.length === 1 ? ' Q&A turn.' : ' Q&A turns.') + ' Chat history is unchanged.')
      : auto ? t('已在闲时将前文压缩为要点', 'Idle compression saved the key points.')
      : t('前文已压缩为要点，聊天记录不变', 'Saved the key points. Chat history is unchanged.'));
    return payload;
  }

  useEffect(() => {
    const since = idleSince.current;
    if (!enabled || busy || !long || optedAt === undefined || optedAt >= since + IDLE_COMPRESS_MS) return;
    const run = () => {
      if (since !== idleSince.current) return;
      const at = now();
      const open = advanceEnvironment(sandbox.environment, at).status === 'running';
      if (shouldCompress(idle(at), tokens, cached(at), open, automatic, attemptedAt.current >= since)) clean(true, at);
      else if (idle(at) >= IDLE_COMPRESS_MS) attemptedAt.current = at;
    };
    const delay = since + IDLE_COMPRESS_MS - now();
    if (delay <= 0) { run(); return; }
    if (demo) return;
    const timer = window.setTimeout(run, delay);
    return () => window.clearTimeout(timer);
  }, [enabled, busy, long, optedAt, turns.length, previewAt, preview, sandbox.environment, history]);

  function beforeSend(choice?: ResumeChoice) {
    const at = now();
    if (!choice && (warning || shouldWarn(idle(at), tokens, cached(at), muted))) {
      setWarning(true);
      return;
    }
    if (choice?.mute) setMuted(true);
    setWarning(false);
    return choice?.clear ? clean() : history;
  }

  function jump(seconds: number, mode: PreviewMode) {
    if (!demo || busy || seconds * 1000 < idle(now())) return;
    if (mode === 'closed') sandbox.demo('recycled');
    setPreview({ mode, seconds });
    setPreviewAt(idleSince.current + seconds * 1000);
  }

  return {
    history, tokens, automatic, busy, sandbox, warning, beforeSend, cancel: () => setWarning(false),
    toggle: () => setOptedAt(automatic ? undefined : now()), clear: () => clean(),
    previewAt, preview, jump, seconds, valid: cached(now()),
  };
}

export type TaskContext = ReturnType<typeof useTaskContext>;
