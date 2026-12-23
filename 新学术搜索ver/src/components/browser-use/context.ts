// Local prototype: counts are estimates of the retained payload, not credit prices.
export const LONG_CONTEXT_TOKENS = 40_000;
export const CONTEXT_CAPACITY = 128_000;
export const IDLE_COMPRESS_MS = 290_000;
export const CACHE_MS = 300_000;
export const REMINDER_MS = 3_600_000;

export type ContextTurn = {
  id: number;
  question: string;
  answer: string;
  tools: { name: string; result: string; tokens: number }[];
};
export type History = { summary?: string; turns: ContextTurn[] };
export type Cleanup = { through: number; summary?: string };

export function estimateTokens(text: string) {
  const ascii = text.match(/[\x00-\x7f]/g)?.length ?? 0;
  return Math.ceil(text.length - ascii + ascii / 4);
}

export function historyTokens(history: History) {
  return history.turns.reduce((total, turn) =>
    total + estimateTokens(turn.question) + estimateTokens(turn.answer)
      + turn.tools.reduce((sum, tool) => sum + tool.tokens, 0), estimateTokens(history.summary ?? ''));
}

// Keep the transcript independent of what is sent. A cleanup applies to the
// completed prefix only; later turns keep their own tools until the next cleanup.
export function modelHistory(turns: ContextTurn[], cleanup?: Cleanup): History {
  if (!cleanup) return { turns };
  const recent = turns.filter(turn => turn.id > cleanup.through);
  if (cleanup.summary) return { summary: cleanup.summary, turns: recent };
  const kept = turns.filter(turn => turn.id <= cleanup.through).slice(-3)
    .map(({ id, question, answer }) => ({ id, question, answer, tools: [] }));
  return { turns: [...kept, ...recent] };
}

function excerpt(text: string) {
  const first = text.trim().split(/(?<=[。！？])|\n|(?<=\.)\s/)[0];
  return first.length > 100 ? first.slice(0, 99) + '…' : first;
}

export function compress(history: History) {
  return [history.summary, ...history.turns.map(turn =>
    turn.id + '. ' + [excerpt(turn.question), excerpt(turn.answer)].join(' '))].filter(Boolean).join('\n');
}

export function manualAction(idle: number, cacheValid: boolean) {
  return idle < CACHE_MS && cacheValid ? 'compress' : 'trim';
}

export function shouldCompress(idle: number, tokens: number, cacheValid: boolean, hostOpen: boolean,
  optedIn: boolean, attempted: boolean) {
  return optedIn && !attempted && tokens >= LONG_CONTEXT_TOKENS && idle >= IDLE_COMPRESS_MS
    && idle < CACHE_MS && cacheValid && hostOpen;
}

export function shouldWarn(idle: number, tokens: number, cacheValid: boolean, muted: boolean) {
  return !muted && idle >= REMINDER_MS && tokens >= LONG_CONTEXT_TOKENS && !cacheValid;
}

export function historyLabel(history: History, en: boolean) {
  const { turns, summary } = history;
  const first = turns[0]?.id;
  const last = turns[turns.length - 1]?.id;
  const range = first === last ? first : first + '–' + last;
  const tools = turns.reduce((count, turn) => count + turn.tools.length, 0);
  return [
    summary && (en ? 'Key points' : '前文要点'),
    turns.length && (en ? (first === last ? 'Turn ' : 'Turns ') + range : '第 ' + range + ' 轮问答'),
    tools && (en ? tools + (tools === 1 ? ' tool call' : ' tool calls') : tools + ' 次工具调用'),
  ].filter(Boolean).join(' · ');
}

// The simulated reply only receives the same history measured by the ring.
// Asking about the first turn makes the loss of that detail observable.
export function recall(query: string, history: History, en: boolean) {
  const first = history.turns.find(turn => turn.id === 1);
  const original = history.summary?.match(/^1\. (.+)/)?.[1] || first?.question;
  if (/代号|code\s*name/i.test(query)) {
    const code = original?.match(/「([^」]+)」|“([^”]+)”/);
    if (code) return en ? 'The project codename is “' + (code[1] || code[2]) + '”.' : '最初约定的项目代号是「' + (code[1] || code[2]) + '」。';
  } else if (!/第一轮|首轮|最初|first (turn|question|message)/i.test(query)) return;
  if (original) return en ? 'The first request was: ' + excerpt(original) : '最初的要求是：' + excerpt(original);
  return en ? 'The first turn is no longer in context. Could you share that detail again?' : '当前上下文里没有第一轮的内容，请再补充一下。';
}
