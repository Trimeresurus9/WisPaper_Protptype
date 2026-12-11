import type { VectorDrawing } from './vectorize';

export interface SvgTask {
  id: string;
  file: File;
  drawing?: VectorDrawing;
}
export type SvgSurface = 'landing' | 'tools' | 'agent';

// The fragment identifies a draft on this browser only. No image or private task
// ID is included in a request to the public page, canonical URL, or sitemap.
export function taskIdFromHash() {
  return new URLSearchParams(location.hash.slice(1)).get('image');
}
export function taskLink(href: string, id?: string) {
  return href + (id ? '#image=' + encodeURIComponent(id) : '');
}
async function taskStore<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve,reject) => {
    const open = indexedDB.open('wispaper-local-svg',1);
    open.onupgradeneeded = () => open.result.createObjectStore('tasks',{keyPath:'id'});
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  try {
    return await new Promise<T>((resolve,reject) => {
      const tx = db.transaction('tasks',mode);
      const req = action(tx.objectStore('tasks'));
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}
export const saveSvgTask = (task: SvgTask) => taskStore('readwrite', s => s.put(task));
export const loadSvgTask = (id: string): Promise<SvgTask | undefined> => taskStore('readonly', s => s.get(id));
export const svgAgentPath = (locale: string) => '/app/agent?tool=image-to-svg&lang=' + locale;
export { pptxToolPath as pptxPath, svgToolPath } from './content';
