import type { Brand, Feature, Locale } from './content';
import { featureLabels } from './routes';
import type { SvgSurface } from '../image-to-svg/tasks';

export type ReviewMode = 'quick' | 'deep';
export type FeatureContext = { feature: Feature; brand: Brand; locale: Locale; reviewMode?: ReviewMode };
export type FeatureDraft = { topic: string; options: string; file: File | null; reviewMode?: ReviewMode };
type EventName = 'page_view' | 'input_start' | 'review_mode_selected' | 'submit' | 'login_required' | 'login_completed' | 'task_started' | 'case_open' | 'faq_open';
type SessionAcquisition = {
  channel: string; source: string; session_id: string; visitor_status: 'new' | 'returning' | 'unknown';
};
type Acquisition = SessionAcquisition & { visit_id: string };
export type LocalFeatureTask = FeatureContext & FeatureDraft & {
  id: string;
  acquisition: Acquisition;
  sourcePath: string;
  createdAt: number;
  started: boolean;
};

type InteractionContext = FeatureContext | { feature:'image-to-svg'; brand:'wispaper'; locale:Locale; surface:SvgSurface; reviewMode?: never };
function reviewModeFor({ feature, reviewMode }: InteractionContext) {
  return feature === 'literature-review' ? (reviewMode === 'deep' ? 'deep' : 'quick') : undefined;
}

const reviewCopy = {
  quick: {
    zh: { name: '快速综述 · AI Survey', instruction: '围绕我的主题生成快速综述，梳理研究分支、代表性文献和参考来源。' },
    en: { name: 'Quick Review · AI Survey', instruction: 'Prepare a quick overview of the topic, its main research areas, representative papers, and sources.' },
  },
  deep: {
    zh: { name: '深度综述', instruction: '围绕我的问题比较相关论文的方法和结论。说明哪些发现一致、哪些仍有分歧，并列出相应的论文。' },
    en: { name: 'Deep Review', instruction: 'Compare the methods and findings of papers on my question. Explain where the studies agree or differ and cite the papers behind each finding.' },
  }
};

export function featureName(context: FeatureContext) {
  const mode = reviewModeFor(context);
  return mode ? reviewCopy[mode][context.locale].name : featureLabels[context.feature][context.locale];
}

export function featurePrompt(task: LocalFeatureTask) {
  const zh = task.locale === 'zh';
  const details = task.options.trim();
  const mode = reviewModeFor(task);
  const proposalInstruction = task.feature === 'nsfc-proposal' && (zh
    ? '按指定的写作范围和已有材料起草或修订国自然申请书。需要申请人补充的实验结果或前期基础请标明。'
    : 'Draft or revise the NSFC proposal within the requested scope, using the supplied material. Flag missing results or preliminary work for the applicant to provide.');
  return [
    featureName(task),
    task.topic.trim(),
    mode && reviewCopy[mode][task.locale].instruction,
    proposalInstruction,
    details && (zh ? '补充要求：' : 'Additional instructions: ') + details,
  ].filter(Boolean).join('\n\n');
}

// Keep raw URLs, UTM values, research text, filenames and login data out of events.
function getSource(hostOrTag: string) {
  if (/(^|\.)google\.[a-z.]+$/.test(hostOrTag) || hostOrTag === 'google') return 'google';
  if (/(^|\.)baidu\.com$/.test(hostOrTag) || hostOrTag === 'baidu') return 'baidu';
  if (/(^|\.)(bing\.com|duckduckgo\.com|sogou\.com|so\.com)$/.test(hostOrTag)) return hostOrTag.split('.').slice(-2, -1)[0];
  if (['bing', 'duckduckgo', 'sogou', 'so'].includes(hostOrTag)) return hostOrTag;
  return 'other';
}

const sessions = new Map<Brand, SessionAcquisition>();
export function observeSiteEntry(brand: Brand): SessionAcquisition {
  const previouslyRead = sessions.get(brand);
  if (previouslyRead) return previouslyRead;
  const key = 'feature-acquisition-' + brand;
  try {
    const stored: SessionAcquisition | null = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (stored?.session_id && stored.visitor_status) {
      sessions.set(brand, stored);
      return stored;
    }
  } catch { /* Storage can be unavailable in private browsers. */ }
  const params = new URLSearchParams(location.search);
  const taggedSource = params.get('utm_source')?.toLowerCase();
  const medium = params.get('utm_medium')?.toLowerCase();
  let host = '';
  try { host = new URL(document.referrer).hostname.toLowerCase(); } catch { /* Direct entry. */ }
  const source = getSource(taggedSource || host);
  const channel = medium === 'organic' ? 'organic_search'
    : ['cpc', 'ppc', 'paidsearch'].includes(medium || '') ? 'paid_search'
    : taggedSource || medium ? 'campaign'
    : !host ? 'direct' : host === location.hostname ? 'internal' : source === 'other' ? 'referral' : 'organic_search';
  let visitor_status: SessionAcquisition['visitor_status'] = 'unknown';
  try {
    const seenKey = 'feature-visited-' + brand;
    visitor_status = localStorage.getItem(seenKey) === '1' ? 'returning' : 'new';
    localStorage.setItem(seenKey, '1');
  } catch { /* Leave visitor status unknown when local persistence is disabled. */ }
  const session = { channel, source, session_id: crypto.randomUUID(), visitor_status };
  sessions.set(brand, session);
  try { sessionStorage.setItem(key, JSON.stringify(session)); } catch { /* In-memory session. */ }
  return session;
}

let visit: Acquisition | undefined;
let visitPath = '';
function acquisition(brand: Brand): Acquisition {
  const page = brand + location.pathname;
  if (visit && visitPath === page) return visit;
  visitPath = page;
  visit = { ...observeSiteEntry(brand), visit_id: crypto.randomUUID() };
  return visit;
}

export function trackFeatureInteraction(context: InteractionContext, name: EventName | 'upload_accepted' | 'preview_ready' | 'download_confirmed' | 'download_started', attribution = acquisition(context.brand)) {
  const sharedContent = name === 'page_view' || name === 'case_open' || name === 'faq_open';
  const mode = sharedContent && !context.reviewMode ? undefined : reviewModeFor(context);
  const event = {
    event: 'feature_' + name, timestamp: new Date().toISOString(),
    feature: context.feature, brand: context.brand, locale: context.locale,
    ...(mode ? { review_mode: mode } : {}), ...('surface' in context ? { surface: context.surface } : {}),
    ...attribution,
  };
  const browser = window as Window & { dataLayer?: unknown[] };
  (browser.dataLayer ??= []).push(event);
  // Persist a small local event stream so the prototype funnel spans page navigation.
  try {
    const previous = JSON.parse(sessionStorage.getItem('wispaper-feature-events') || '[]');
    sessionStorage.setItem('wispaper-feature-events', JSON.stringify([...(Array.isArray(previous) ? previous.slice(-99) : []), event]));
  } catch { /* Analytics never blocks the task. */ }
}

async function taskStore<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('wispaper-local-feature-tasks', 1);
    open.onupgradeneeded = () => {
      const store = open.result.createObjectStore('tasks', { keyPath: 'id' });
      store.createIndex('createdAt', 'createdAt');
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('tasks', mode);
      const request = action(tx.objectStore('tasks'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error ?? request.error);
    });
  } finally { db.close(); }
}

export async function saveFeatureTask(context: FeatureContext, draft: FeatureDraft) {
  const mode = reviewModeFor({ ...context, reviewMode: draft.reviewMode ?? context.reviewMode });
  const task: LocalFeatureTask = {
    feature: context.feature, brand: context.brand, locale: context.locale,
    topic: draft.topic, options: draft.options, file: draft.file, ...(mode ? { reviewMode: mode } : {}),
    id: crypto.randomUUID(), acquisition: acquisition(context.brand), sourcePath: location.pathname,
    createdAt: Date.now(), started: false,
  };
  await taskStore('readwrite', store => {
    // Remove older local handoffs, including their binary attachments.
    const old = store.index('createdAt').openKeyCursor(IDBKeyRange.upperBound(task.createdAt - 24 * 60 * 60 * 1000));
    old.onsuccess = () => {
      if (old.result) { store.delete(old.result.primaryKey); old.result.continue(); }
    };
    return store.add(task);
  });
  return task.id;
}

export function loadFeatureTask(id: string): Promise<LocalFeatureTask | undefined> {
  return taskStore('readonly', store => store.get(id));
}

export async function markFeatureTaskStarted(task: LocalFeatureTask) {
  let firstStart = false;
  await taskStore('readwrite', store => {
    const read = store.get(task.id);
    read.onsuccess = () => {
      if (read.result && !read.result.started) {
        store.put({ ...read.result, started: true });
        firstStart = true;
      }
    };
    return read;
  });
  if (firstStart) trackFeatureInteraction(task, 'task_started', task.acquisition);
}
