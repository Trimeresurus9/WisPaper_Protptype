import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const source = await readFile(new URL('./context.ts', import.meta.url), 'utf8');
const { code } = await transform(source, { loader: 'ts', format: 'esm' });
const { modelHistory, compress, historyTokens, manualAction, shouldCompress, shouldWarn, recall } =
  await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

const turns = [1, 2, 3, 4, 5].map(id => ({
  id, question: id === 1 ? '项目代号是「云杉」。' : '问题' + id,
  answer: '回复' + id + '。更多细节。',
  tools: [{ name: '搜索', result: '搜索记录', tokens: 7300 }, { name: '读取', result: '全文', tokens: 3000 }],
}));

test('manual cleanup needs both a valid cache and less than 5 minutes of idle time', () => {
  assert.equal(manualAction(299999, true), 'compress');
  assert.equal(manualAction(299999, false), 'trim');
  assert.equal(manualAction(300000, false), 'trim');
  assert.equal(manualAction(300000, true), 'trim');
});

test('only retained questions and replies enter the next request; the transcript and new tools stay intact', () => {
  const kept = modelHistory(turns, { through: 5 });
  assert.deepEqual(kept.turns, turns.slice(2).map(turn => ({ ...turn, tools: [] })));
  assert.equal(historyTokens(kept), 3 * ('问题3'.length + '回复3。更多细节。'.length));
  assert.equal(turns.length, 5);
  assert.equal(turns[4].tools.length, 2);
  assert.equal(modelHistory(turns.slice(0, 2), { through: 2 }).turns.length, 2);
  const sixth = { ...turns[4], id: 6 };
  assert.deepEqual(modelHistory([...turns, sixth], { through: 5 }).turns, [...kept.turns, sixth]);
});

test('compression preserves earlier key points but never recovers details from a trimmed transcript', () => {
  const full = modelHistory(turns);
  const summary = compress(full);
  const reduced = modelHistory(turns, { through: 5, summary });
  assert.ok(historyTokens(reduced) > 0 && historyTokens(reduced) < historyTokens(full));
  assert.deepEqual(reduced.turns, []);
  assert.match(recall('项目代号？', reduced, false), /云杉/);
  const trimmed = modelHistory(turns, { through: 5 });
  assert.doesNotMatch(recall('项目代号？', trimmed, false), /云杉/);
  assert.doesNotMatch(compress(trimmed), /云杉|搜索记录|全文/);
  assert.match(recall('第一轮？', { summary: compress(trimmed), turns: [] }, false), /没有第一轮/);
});

test('4:50 idle compression is opt-in and runs at most once per idle period before host or cache expiry', () => {
  const eligible = (at, tokens = 40000, valid = true, open = true, on = true, attempted = false) =>
    shouldCompress(at, tokens, valid, open, on, attempted);
  assert.equal(eligible(289999), false);
  assert.equal(eligible(290000), true);
  assert.equal(eligible(290000, 39999), false);
  assert.equal(eligible(290000, 40000, false), false);
  assert.equal(eligible(290000, 40000, true, false), false);
  assert.equal(eligible(290000, 40000, true, true, false), false);
  assert.equal(eligible(290001, 40000, true, true, true, true), false);
  assert.equal(eligible(300000), false);
  assert.equal(eligible(580000), false);
});

test('a reminder requires an expired cache, 1h inactivity and at least 40k retained history Tokens', () => {
  assert.equal(shouldWarn(3599999, 40000, false, false), false);
  assert.equal(shouldWarn(3600000, 40000, false, false), true);
  assert.equal(shouldWarn(3600000, 40000, true, false), false);
  assert.equal(shouldWarn(3600000, 40000, false, true), false);
  assert.equal(shouldWarn(3600000, 39999, false, false), false);
  const history = modelHistory(turns, { through: 5, summary: compress(modelHistory(turns)) });
  assert.equal(shouldWarn(3600000, historyTokens(history), false, false), false);
});
