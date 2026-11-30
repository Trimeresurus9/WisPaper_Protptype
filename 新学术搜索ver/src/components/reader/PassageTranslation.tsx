import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Passage } from './readerAnnotations';
import { browserTranslation, findPassageTranslation, sourceLanguageFor, type TargetLanguage } from './passageTranslations';
import './passage-translation.css';

interface Props { passage: Passage; zh: boolean; onClose: () => void }
type Pair = { sourceLanguage: string; targetLanguage: TargetLanguage };
type Status = 'checking' | 'working' | 'download' | 'unsupported' | 'unknown' | 'failed' | 'done';

export function PassageTranslation({ passage, zh, onClose }: Props) {
  const stored = useMemo(() => findPassageTranslation(passage, id =>
    document.querySelector<HTMLElement>(`.wp-paper-scroll [data-element-id="${CSS.escape(id)}"]`)?.textContent ?? null), [passage]);
  const [status, setStatus] = useState<Status>('checking');
  const [result, setResult] = useState('');
  const [pair, setPair] = useState<Pair | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const operation = useRef<AbortController | null>(null);

  const translate = useCallback(async (direction: Pair, signal: AbortSignal) => {
    const api = browserTranslation().Translator;
    if (!api || signal.aborted) return;
    setStatus('working');
    setProgress(null);
    try {
      const translator = await api.create({ ...direction, signal, monitor: monitor => {
        monitor.addEventListener('downloadprogress', event => { if (!signal.aborted) setProgress(Math.round(event.loaded * 100)); });
      } });
      try {
        if (signal.aborted) return;
        const translated = (await translator.translate(passage.text, { signal })).trim();
        if (signal.aborted) return;
        if (!translated) throw new Error('Empty translation');
        setResult(translated);
        setStatus('done');
      } finally { translator.destroy(); }
    } catch { if (!signal.aborted) setStatus('failed'); }
  }, [passage.text]);

  useEffect(() => {
    const controller = new AbortController();
    operation.current = controller;
    const { signal } = controller;
    setResult('');
    setPair(null);
    setProgress(null);
    setStatus('checking');
    async function prepare() {
      if (stored && !stored.contextual) { setStatus('done'); return; }
      const api = browserTranslation().Translator;
      if (!api) { setStatus('unsupported'); return; }
      const source = stored ? 'en' : await sourceLanguageFor(passage.text, signal);
      if (signal.aborted) return;
      if (!source) { setStatus('unknown'); return; }
      const sourceFamily = source.split('-')[0];
      const targetLanguage = sourceFamily === 'zh' ? 'en' : sourceFamily === 'en' || zh ? 'zh' : 'en';
      const direction = { sourceLanguage: source, targetLanguage } as Pair;
      const availability = await api.availability(direction);
      if (signal.aborted) return;
      setPair(direction);
      if (availability === 'available') await translate(direction, signal);
      else setStatus(availability === 'unavailable' ? 'unsupported' : 'download');
    }
    prepare().catch(() => { if (!signal.aborted) setStatus('failed'); });
    return () => controller.abort();
  }, [passage.text, stored, translate, zh]);

  const target = pair?.targetLanguage ?? stored?.target ?? (/\p{Script=Han}/u.test(passage.text) ? 'en' : 'zh');
  const storedContext = stored?.contextual && !result;
  const displayed = result || stored?.text;
  const working = status === 'checking' || status === 'working';
  const downloadLabel = zh ? '下载语言包' : 'Download language pack';
  const progressText = progress !== null && progress < 100
    ? (zh ? `正在下载语言包 ${progress}%…` : `Downloading language pack ${progress}%…`)
    : (zh ? '正在翻译…' : 'Translating…');
  const message = working ? progressText
    : status === 'unknown' ? (zh ? '请选择更长的原文，以便识别语种。' : 'Select a longer passage to identify its language.')
    : status === 'download' ? (zh ? '首次翻译需下载本地语言包。' : 'Download the local language pack to translate this passage.')
    : status === 'failed' ? (zh ? '暂时无法翻译这段文字。' : 'This passage could not be translated.')
    : (zh ? '当前浏览器无法在本机翻译这段文字。' : 'Local translation is unavailable for this passage in this browser.');

  return <section className="wp-passage-translation" aria-label={zh ? '划词翻译' : 'Passage translation'}>
    <header>
      <span>{target === 'zh' ? (zh ? '简体中文' : 'Simplified Chinese') : (zh ? '英语' : 'English')}</span>
      {storedContext && <small>{zh ? '所在句译文' : 'Full sentence translation'}</small>}
      <button type="button" aria-label={zh ? '关闭翻译' : 'Close translation'} title={zh ? '关闭翻译' : 'Close translation'} onClick={onClose}><X size={14} /></button>
    </header>
    <div className="wp-passage-translation-body" aria-live="polite">
      {displayed ? <p lang={target === 'zh' ? 'zh-Hans' : target}>{displayed}</p> : <p className="wp-translation-status">{message}</p>}
      {storedContext && status === 'working' && <p className="wp-translation-status">{progressText}</p>}
      {pair && operation.current && (status === 'failed' || status === 'download') &&
        <button type="button" className="wp-translation-retry" onClick={() => { if (operation.current) void translate(pair, operation.current.signal); }}>
          {status === 'download' ? downloadLabel : (zh ? '重试' : 'Try again')}
        </button>}
    </div>
  </section>;
}
