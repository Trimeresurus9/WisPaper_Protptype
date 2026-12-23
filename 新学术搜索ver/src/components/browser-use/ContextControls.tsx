import React, { useState } from 'react';
import * as Popover from '@radix-ui/react-popover';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import * as Switch from '@radix-ui/react-switch';
import { Check, ChevronRight, Clock3, Lightbulb, RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useHostText } from '../sandbox/HostLanguage';
import { CONTEXT_CAPACITY, historyLabel } from './context';
import type { PreviewMode, ResumeChoice, TaskContext } from './useTaskContext';
import './context.css';

const format = (n: number) => n.toLocaleString('en-US');

function Broom() {
  return <svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="m14 10 7-7M6.5 13.5l3.2-4a2 2 0 0 1 3-.2l2.8 2.8a2 2 0 0 1 .4 2.3L14 19"/>
    <path d="M2 17q3.6-.4 4.5-3.5L14 19l-1 2Q6 21 2 17Zm6 0-1.7 2.3"/>
  </svg>;
}

export function ContextTools({ context }: { context: TaskContext }) {
  const t = useHostText();
  const { language } = useLanguage();
  const { history, tokens, automatic, toggle } = context;
  const usage = t('上下文用量', 'Context usage');
  const clear = t('清理上下文', 'Clear context');
  const mode = t('闲时压缩', 'Idle compression');
  const tooltip = t('缓存有效时压缩前文，失效后仅保留最近 3 轮问答。聊天记录仍可查看。',
    'Compress while cached. Once expired, keep only the last 3 Q&A turns. Chat history stays visible.');
  const ratio = Math.min(100, tokens / CONTEXT_CAPACITY * 100);
  const percent = tokens && ratio < 1 ? '<1%' : Math.round(ratio) + '%';
  return <div className="cx-tools">
    <Popover.Root>
      <Popover.Trigger asChild><button aria-label={usage + ' · ' + format(tokens) + ' Tokens'} title={usage + ' · ' + percent}>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" strokeWidth="3.5">
          <circle cx="12" cy="12" r="9" stroke="#e4e9f0"/>
          <circle cx="12" cy="12" r="9" transform="rotate(-90 12 12)" stroke={ratio > 85 ? '#c77921' : '#5284ca'} strokeLinecap={ratio ? "round" : "butt"} pathLength="100" strokeDasharray={ratio + ' 100'}/>
        </svg>
      </button></Popover.Trigger>
      <Popover.Portal><Popover.Content className="sb-popover cx-usage" lang={language} side="top" sideOffset={12} align="end" collisionPadding={12} aria-label={usage}>
        <div className="sb-popover-heading"><strong>{usage}</strong><span>{percent}</span><Popover.Close className="sb-close" aria-label={t('关闭', 'Close')}><X size={15}/></Popover.Close></div>
        <p className="cx-count"><b>{format(tokens)}</b> / {format(CONTEXT_CAPACITY)} Tokens</p>
        <div className="cx-bar"><i style={{ width: ratio + '%' }}/></div>
        <p>{t('Tokens 表示内容长度，不是消耗的 Credits。', 'Tokens measure length, not Credits spent.')}</p>
        {tokens > 0 && <details>
          <summary>{historyLabel(history, language === 'en')}</summary>
          <div>{history.summary}
            {history.turns.map(turn => <p key={turn.id}><b>{turn.id}. {turn.question}</b><br/>{turn.answer}
              {turn.tools.map((tool, i) => <small key={i}>{tool.name} · {format(tool.tokens)} Tokens</small>)}</p>)}
          </div>
        </details>}
        <div className="cx-switch-row"><strong>{mode}</strong>
          <Switch.Root className="cx-switch" aria-label={mode} checked={automatic} onCheckedChange={toggle}><Switch.Thumb/></Switch.Root>
        </div>
        <p>{t('仅限当前对话。每次压缩额外消耗 Tokens。', 'Compress long context when this chat is idle. Each compression uses extra Tokens.')}</p>
        <Popover.Close asChild><button className="cx-clear" onClick={context.clear} disabled={!tokens || context.busy}><Broom/>{clear}</button></Popover.Close>
        <p>{tooltip}</p>
      </Popover.Content></Popover.Portal>
    </Popover.Root>
    <button aria-label={clear} title={clear + ' · ' + tooltip} onClick={context.clear} disabled={!tokens || context.busy}><Broom/></button>
  </div>;
}

export function ThinkingTip({ context }: { context: TaskContext }) {
  const t = useHostText();
  const [broom, setBroom] = useState(false);
  return <aside className="cx-tip" aria-label="Thinking Tips">
    {broom ? <Broom/> : <Lightbulb size={16}/>}
    <div>{broom ? t('用小扫把清理上下文。缓存有效时压缩前文，失效后只保留最近 3 轮问答。聊天记录仍可查看。',
      'Use the broom to compress cached context. After expiry, only the last 3 Q&A turns are kept. You can still read the full chat.')
      : <>{t('空闲时压缩本对话，减少下次重读的内容。每次会额外消耗 Tokens。', 'Compress this chat while idle to reduce what needs to be reread. Each compression uses extra Tokens.')}
        {context.automatic
          ? <span role="status"><Check size={13}/>{t('已开启闲时压缩', 'Idle compression enabled')}</span>
          : <button onClick={context.toggle}>{t('开启闲时压缩', 'Enable idle compression')}</button>}</>}
    </div>
    <button onClick={() => setBroom(!broom)} title={t('下一条提示', 'Next tip')} aria-label={t('下一条提示', 'Next tip')}><ChevronRight size={16}/></button>
  </aside>;
}

export function ResumeDialog({ context, onResume, input }: {
  context: TaskContext; onResume: (choice: ResumeChoice) => void; input: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const t = useHostText();
  const [mute, setMute] = useState(false);
  return <AlertDialog.Root open={context.warning} onOpenChange={open => {
    if (!open) { setMute(false); context.cancel(); }
  }}><AlertDialog.Portal>
    <AlertDialog.Overlay className="sb-dialog-overlay"/>
    <AlertDialog.Content className="sb-dialog cx-warning" onCloseAutoFocus={event => {event.preventDefault(); input.current?.focus();}}>
      <AlertDialog.Title>{t('对话缓存已失效', 'Chat cache expired')}</AlertDialog.Title>
      <AlertDialog.Cancel className="cx-cancel" aria-label={t('取消', 'Cancel')} title={t('取消', 'Cancel')}><X size={17}/></AlertDialog.Cancel>
      <AlertDialog.Description>
        {t('继续提问需要重新读取约 ', 'To continue, the model needs to reread about ')}<strong>{format(context.tokens)} Tokens</strong>
        {t(' 的历史内容，可能消耗较多 Credits。', ' of chat history. This may use more Credits.')}<br/>
        {t('清理后，模型只参考最近 3 轮问答，聊天记录不变。', 'Clearing keeps only the last 3 Q&A turns in context. The full chat stays visible.')}
      </AlertDialog.Description>
      <label><input type="checkbox" checked={mute} onChange={event => setMute(event.target.checked)}/>{t('本对话不再提醒', 'Don’t remind me again in this chat')}</label>
      <div>{[false, true].map(clear => <AlertDialog.Action key={String(clear)} className={clear ? 'sb-confirm' : undefined}
        onClick={() => onResume({ clear, mute })}>{clear ? t('清理上下文', 'Clear context') : t('保留上下文', 'Keep context')}</AlertDialog.Action>)}</div>
    </AlertDialog.Content>
  </AlertDialog.Portal></AlertDialog.Root>;
}

const jumps: [number, string, PreviewMode, string?, string?][] = [
  [0, '0:00', 'default'], [289, '4:49', 'default'], [290, '4:50', 'default'], [299, '4:59', 'default'],
  [300, '5:00', 'default'], [580, '9:40', 'default'], [3599, '59:59', 'default'], [3600, '1:00:00', 'default'],
  [290, '4:50', 'expired', '缓存提前失效', 'Cache expired'], [290, '4:50', 'closed', '沙箱已关闭', 'Host closed'],
  [290, '4:50', 'fail', '压缩失败', 'Compression error'], [3600, '1:00:00', 'cached', '缓存仍有效', 'Cached'],
];

export function ContextPreview({ context, onReset }: { context: TaskContext; onReset: () => void }) {
  const t = useHostText();
  return <div className="cx-preview"><Clock3 size={13}/>{t('模拟空闲', 'Simulate idle')}
    <select aria-label={t('模拟空闲时长', 'Simulate idle time')} disabled={context.busy}
      value={jumps.findIndex(([seconds, , mode]) => seconds === context.seconds && mode === context.preview)}
      onChange={event => { const [seconds, , mode] = jumps[Number(event.target.value)]; context.jump(seconds, mode); }}>
      {jumps.map(([seconds, label, , zh, en], i) => <option key={i} value={i} disabled={seconds <= context.seconds}>{label}{zh && en ? ' · ' + t(zh, en) : ''}</option>)}
    </select>
    <span>{context.valid ? t('缓存有效', 'Cached') : t('缓存已失效', 'Expired')}</span>
    <button aria-label={t('重置演示', 'Reset demo')} title={t('重置演示', 'Reset demo')} onClick={onReset}><RotateCcw size={14}/></button>
  </div>;
}
