import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, ArrowUpRight, BookOpen, Check, Copy, Languages, Pencil, Trash2, X } from 'lucide-react';
import { NOTE_COLORS, type NoteColor, type Passage, type ReaderNote } from './readerAnnotations';
import { PassageTranslation } from './PassageTranslation';
import { samplePassageExplanation } from './samplePassageExplanation';
import './passage-composer.css';

interface Props {
  passage: Passage;
  savedNote?: ReaderNote;
  savedView?: 'preview' | 'edit';
  anchor: DOMRect;
  bounds: DOMRect;
  zh: boolean;
  onAsk: (prompt: string) => void;
  onSave: (body: string, color: NoteColor) => void;
  onHighlight: (color: NoteColor) => void;
  onDelete: () => void;
  onDismiss: () => void;
}

const colorLabels: Record<NoteColor, [string, string]> = {
  yellow: ['黄色', 'Yellow'], green: ['绿色', 'Green'], blue: ['蓝色', 'Blue'], pink: ['粉色', 'Pink'],
};

async function copyPassage(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const previous = document.activeElement;
    const buffer = document.createElement('textarea');
    buffer.value = text;
    buffer.style.cssText = 'position:fixed;inset:0 auto auto -10000px;';
    document.body.append(buffer);
    try {
      buffer.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      buffer.remove();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
  }
}

export function PassageComposer({ passage, savedNote, savedView, anchor, bounds, zh, onAsk, onSave, onHighlight, onDelete, onDismiss }: Props) {
  const [mode, setMode] = useState<'ask' | 'note'>(savedNote ? 'note' : 'ask');
  const [editing, setEditing] = useState(savedView !== 'preview');
  const [question, setQuestion] = useState('');
  const [note, setNote] = useState(savedNote?.body ?? '');
  const [color, setColor] = useState<NoteColor>(savedNote?.color ?? 'blue');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [result, setResult] = useState<'translate' | 'explain' | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [height, setHeight] = useState(72);
  const box = useRef<HTMLDivElement>(null);
  const keyboardAnchor = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const paletteButton = useRef<HTMLButtonElement>(null);
  const translateButton = useRef<HTMLButtonElement>(null);
  const explainButton = useRef<HTMLButtonElement>(null);
  const isAsk = mode === 'ask';
  const preview = !isAsk && !editing && !!savedNote;
  const value = isAsk ? question : note;
  const focusInput = useRef(savedView === 'edit');
  useLayoutEffect(() => {
    const origin = document.activeElement;
    if (!savedView || !(origin instanceof HTMLElement) || !origin.matches('.wp-passage-mark-focus')) return;
    keyboardAnchor.current = origin;
    if (savedView === 'preview') box.current?.querySelector<HTMLElement>('.wp-passage-saved > :first-child')?.focus({ preventScroll: true });
  }, [savedView]);
  useLayoutEffect(() => {
    const field = input.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = Math.min(field.scrollHeight, 108) + 'px';
    if (focusInput.current) {
      field.focus({ preventScroll: true });
      focusInput.current = false;
    }
  }, [value, mode, preview]);
  const explainPrompt = zh ? '解释这段话' : 'Explain this passage';
  const submitLabel = isAsk ? (zh ? '发送问题' : 'Send question') : (zh ? '保存笔记' : 'Save note');
  const copyLabel = copyState === 'copied' ? (zh ? '已复制' : 'Copied') : copyState === 'failed'
    ? (zh ? '复制失败' : 'Copy failed') : (zh ? '复制' : 'Copy');
  const colorLabel = zh ? '高亮颜色' : 'Highlight color';
  const editLabel = zh ? '编辑笔记' : 'Edit note';
  const deleteLabel = zh ? '删除标注' : 'Delete annotation';
  const translateLabel = zh ? '翻译' : 'Translate';
  const explainLabel = zh ? '解释' : 'Explain';

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setHeight(el.offsetHeight);
    const resize = new ResizeObserver(() => setHeight(el.offsetHeight));
    resize.observe(el);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (copyState === 'idle') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 1800);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const gap = 9;
  const minX = Math.max(bounds.left, 0) + gap;
  const maxX = Math.min(bounds.right, window.innerWidth) - gap;
  const width = Math.min(316, Math.max(0, maxX - minX));
  const left = Math.max(minX, Math.min(anchor.left + (anchor.width - width) / 2, maxX - width));
  const minY = Math.max(0, bounds.top) + gap;
  const maxY = Math.min(bounds.bottom, window.innerHeight) - gap;
  const below = anchor.bottom + gap;
  const top = below + height <= maxY ? below : Math.max(minY, Math.min(anchor.top - gap - height, maxY - height));
  const submit = () => {
    if (isAsk) {
      if (question.trim()) onAsk(question.trim());
    } else {
      keyboardAnchor.current?.focus({ preventScroll: true });
      onSave(note.trim(), color);
    }
  };

  const closeResult = () => {
    (result === 'translate' ? translateButton : explainButton).current?.focus();
    setResult(null);
  };
  const toggleResult = (kind: 'translate' | 'explain') => {
    setPaletteOpen(false);
    setResult(current => current === kind ? null : kind);
  };
  const applyColor = (tone: NoteColor) => {
    setColor(tone);
    setPaletteOpen(false);
    onHighlight(tone);
  };

  const beginEdit = () => {
    setNote(savedNote?.body ?? '');
    focusInput.current = true;
    setEditing(true);
  };
  const changeMode = (next: 'ask' | 'note') => {
    setPaletteOpen(false);
    if (next === mode) { input.current?.focus(); return; }
    focusInput.current = next === 'ask' || editing;
    setMode(next);
  };

  return createPortal(
    <div ref={box} data-passage-composer className="wp-passage-composer"
      role="dialog" aria-label={zh ? '划词操作' : 'Selected passage'}
      style={{ left, top, width, maxHeight: maxY - minY, visibility: anchor.bottom < minY || anchor.top > maxY ? 'hidden' : 'visible' }}
      onKeyDown={event => {
        if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
        event.stopPropagation();
        if (paletteOpen) { setPaletteOpen(false); paletteButton.current?.focus(); }
        else if (result) closeResult();
        else {
          keyboardAnchor.current?.focus({ preventScroll: true });
          onDismiss();
        }
      }}>
      <div className="wp-passage-entry">
        {preview ? (
          <div className="wp-passage-saved" style={{ borderColor: NOTE_COLORS[savedNote.color] }}>
            {savedNote.body ? <p tabIndex={0}>{savedNote.body}</p> :
              <button type="button" className="wp-passage-add" onClick={beginEdit}>{zh ? '添加笔记…' : 'Add a note…'}</button>}
          </div>
        ) : (
          <textarea ref={input} rows={1} value={value} spellCheck={false}
            aria-label={isAsk ? (zh ? '关于选段的问题' : 'Question about selection') : (zh ? '笔记内容' : 'Note text')}
            placeholder={isAsk ? (zh ? '针对这段原文提问…' : 'Ask about this passage…') : (zh ? '写下你的想法…' : 'Add a note…')}
            onFocus={() => setPaletteOpen(false)}
            onChange={event => (isAsk ? setQuestion : setNote)(event.target.value)}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
              if (event.key === 'Enter' && !event.shiftKey && (isAsk || event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                submit();
              }
            }} />
        )}
        {preview && savedNote.body && <button type="button" className="wp-passage-icon wp-passage-edit"
          aria-label={editLabel} title={editLabel} onClick={beginEdit}><Pencil size={14} /></button>}
        {!isAsk && savedNote && <button type="button" className="wp-passage-icon wp-passage-trash"
          aria-label={deleteLabel} title={deleteLabel} onClick={onDelete}><Trash2 size={14} /></button>}
        {!preview && (!isAsk || question.trim()) && <button type="button" className="wp-passage-submit"
          aria-label={submitLabel} title={submitLabel} onClick={submit}>{isAsk ? <ArrowUp size={15}/> : <Check size={15}/>}</button>}
      </div>
      {result === 'translate' && <PassageTranslation passage={passage} zh={zh} onClose={closeResult} />}
      {result === 'explain' && <div className="wp-passage-explanation" role="region" aria-label={zh ? '选段解释' : 'Passage explanation'}>
        <div className="wp-passage-result-heading">
          <span><BookOpen size={13} />{zh ? '示例解释' : 'Example explanation'}</span>
          <button type="button" title={zh ? '在 Ask AI 中继续' : 'Continue in Ask AI'} aria-label={zh ? '在 Ask AI 中继续' : 'Continue in Ask AI'}
            onClick={() => onAsk(explainPrompt)}><ArrowUpRight size={15} /></button>
          <button type="button" title={zh ? '收起解释' : 'Close explanation'} aria-label={zh ? '收起解释' : 'Close explanation'}
            onClick={closeResult}><X size={14} /></button>
        </div>
        <p>{samplePassageExplanation(passage, zh)}</p>
      </div>}
      <div className="wp-passage-footer">
        <div className="wp-passage-modes" role="group" aria-label={zh ? '划词操作模式' : 'Selection mode'}>
          <button type="button" aria-pressed={isAsk} onClick={() => changeMode('ask')}>Ask AI</button>
          <button type="button" aria-pressed={!isAsk} onClick={() => changeMode('note')}>{zh ? '笔记' : 'Note'}</button>
        </div>
        {!isAsk && <div className="wp-passage-highlight">
          <button type="button" ref={paletteButton} className="wp-passage-color" aria-label={colorLabel}
            title={colorLabel} aria-expanded={paletteOpen} onClick={() => setPaletteOpen(open => !open)}>
            <i style={{ backgroundColor: NOTE_COLORS[color] }} />
          </button>
          {paletteOpen && <div className="wp-passage-colors" role="group" aria-label={colorLabel}>
            {(Object.keys(NOTE_COLORS) as NoteColor[]).map(tone => (
              <button type="button" key={tone} aria-label={colorLabels[tone][zh ? 0 : 1]}
                title={colorLabels[tone][zh ? 0 : 1]} aria-pressed={tone === color}
                style={{ backgroundColor: NOTE_COLORS[tone] }} onClick={() => { applyColor(tone); paletteButton.current?.focus(); }}>
                {tone === color && <Check size={11} strokeWidth={2.6} />}
              </button>
            ))}
          </div>}
        </div>}
        <div className="wp-passage-tools" role="group" aria-label={zh ? '选段工具' : 'Passage tools'}>
          <button type="button" className="wp-passage-icon wp-passage-tool" aria-label={copyLabel}
            data-feedback={copyState !== 'idle' || undefined}
            onClick={async () => {
              setPaletteOpen(false);
              setCopyState(await copyPassage(passage.text) ? 'copied' : 'failed');
            }}>
            {copyState === 'copied' ? <Check size={15} /> : <Copy size={15} />}
            <span role="tooltip" className="wp-passage-tip">{copyLabel}</span>
          </button>
          <button type="button" ref={translateButton} className="wp-passage-icon wp-passage-tool" aria-label={translateLabel}
            aria-expanded={result === 'translate'} onClick={() => toggleResult('translate')}><Languages size={15} />
            <span role="tooltip" className="wp-passage-tip">{translateLabel}</span>
          </button>
          <button type="button" ref={explainButton} className="wp-passage-icon wp-passage-tool" aria-label={explainLabel}
            aria-expanded={result === 'explain'} onClick={() => toggleResult('explain')}><BookOpen size={15} />
            <span role="tooltip" className="wp-passage-tip">{explainLabel}</span>
          </button>
        </div>
      </div>
    </div>, document.body);
}
