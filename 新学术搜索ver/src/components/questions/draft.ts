import type { Locale } from '../feature-seo/content';
import type { AgentTierId } from '../AcademicAgent';

export type ComposerDraft = {
  mode: AgentTierId;
  materials?: string;
  skill?: string;
};
type QuestionDraft = { locale: Locale; text: string; seed?: string; composer?: ComposerDraft };
export const unsentKey = 'wispaper-unsent-agent';

// Use a normal document navigation for Back. Only a one-time lookup key
// crosses the URL; ?prompt= would also start the task immediately.
export function openQuestionDraft(locale: Locale, text: string, source?: 'reading') {
  // The reader must never append a reference to someone's unfinished work.
  const saved = source === 'reading' && sessionStorage.getItem(unsentKey);
  const draft: QuestionDraft = saved ? { ...JSON.parse(saved), locale } : { locale, text, seed: text };
  const key = 'wispaper-question-' + crypto.randomUUID();
  sessionStorage.setItem(key, JSON.stringify(draft));
  location.assign('/app/agent#' + key);
}

export function receiveQuestionTransfer() {
  const key = location.hash.slice(1);
  if (!/^wispaper-question-[a-f0-9-]{36}$/.test(key)) return;
  const data = sessionStorage.getItem(key);
  if (!data) return;
  const draft: QuestionDraft = JSON.parse(data);
  history.replaceState({ ...history.state, questionDraft: draft }, '', location.pathname + location.search);
  if (!draft.seed) sessionStorage.removeItem(unsentKey);
  sessionStorage.removeItem(key);
}

export function questionDraft(): QuestionDraft | undefined {
  const draft = history.state?.questionDraft;
  if (location.pathname === '/app/agent' && typeof draft?.text === 'string' &&
    (draft.locale === 'en' || draft.locale === 'zh')) return draft;
}

export function saveQuestionDraft(text: string, composer?: ComposerDraft) {
  const draft = questionDraft();
  if (draft && (draft.text !== text || draft.composer || composer)) {
    history.replaceState({ ...history.state, questionDraft: { ...draft, text, composer } }, '');
  }
}
