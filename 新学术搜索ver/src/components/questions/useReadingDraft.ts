import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AgentTierId } from '../AcademicAgent';
import { questionDraft, saveQuestionDraft, unsentKey, type ComposerDraft } from './draft';

type Material = { name: string; file: File };

// Full document navigation drops React state. Only files need structured storage;
// the opaque key is held by this tab, not the article URL or a task record.
function materialsStore(id: string, items?: Material[]) {
  return new Promise<Material[]>((resolve, reject) => {
    const open = indexedDB.open('wispaper-unsent-materials', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('files', items ? 'readwrite' : 'readonly');
      const store = tx.objectStore('files');
      // Drop abandoned handoffs on the next write, including their original files.
      if (items) store.delete(IDBKeyRange.upperBound(String(Date.now() - 86400000)));
      const request = items ? (items.length ? store.put(items, id) : store.delete(id)) : store.get(id);
      tx.oncomplete = () => {
        if (!items && !request.result) reject(new Error('Missing materials'));
        else resolve(items ?? request.result);
      };
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

export function useReadingDraft(prompt: string, skill: string | null, started: boolean, autoLaunch: boolean) {
  const [entry] = useState(questionDraft);
  const [mode, setMode] = useState<AgentTierId>(entry?.composer?.mode ?? 'balanced');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [error, setError] = useState('');
  const materialKey = useRef(entry?.composer?.materials);
  const [restoring, setRestoring] = useState(!!materialKey.current);

  useLayoutEffect(() => {
    const saved = entry?.composer;
    if (saved?.materials) {
      materialsStore(saved.materials).then(setMaterials).catch(() => {
        materialKey.current = undefined;
        setError(entry.locale === 'en' ? 'Could not restore attachments. Please add them again.' : '无法恢复附件，请重新添加。');
      }).finally(() => setRestoring(false));
    }
  }, [entry]);

  useEffect(() => {
    if (autoLaunch || restoring || (!materials.length && !materialKey.current)) return;
    const id = materialKey.current ?? Date.now() + ':' + crypto.randomUUID();
    materialKey.current = materials.length ? id : undefined;
    materialsStore(id, materials).catch(() =>
      setError(entry?.locale === 'en' ? 'Attachments could not be saved.' : '附件无法暂存。'));
  }, [materials, restoring, autoLaunch]);

  useEffect(() => {
    if (autoLaunch || restoring || location.pathname !== '/app/agent') return;
    const settings: ComposerDraft | undefined = !started && (materials.length || mode !== 'balanced' || skill)
      ? { mode, materials: materialKey.current, skill: skill ?? undefined }
      : undefined;
    if (entry) saveQuestionDraft(prompt, settings);
    if (started) return;
    // Snapshot unsent work only when leaving the document. A page's automatic
    // reference belongs to its own history entry, never the next article.
    function remember() {
      const text = entry?.seed ? prompt.replace(entry.seed, '') : prompt;
      if (text.trim() || settings) sessionStorage.setItem(unsentKey, JSON.stringify({ text, composer: settings }));
    }
    window.addEventListener('pagehide', remember);
    return () => window.removeEventListener('pagehide', remember);
  }, [entry, prompt, mode, materials, skill, started, restoring, autoLaunch]);

  return { entry, mode, setMode, restoring, materials, setMaterials, error };
}
