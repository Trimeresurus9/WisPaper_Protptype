import { useEffect, useRef, useState } from 'react';
import { api, isLocal } from '../image-share/api';
import type { Format } from '../image-share/types';

export type TaskState = 'draft' | 'working' | 'failed' | 'ready';
export interface LocalTask {
  id: string;
  file: File;
  status?: TaskState;
  updatedAt?: number;
  createdAt?: number;
  submittedAt?: number;
  readyAt?: number;
  prompt?: string;
  sample?: boolean;
  page?: number;
}
export interface TaskRow {
  id: string;
  name: string;
  status: TaskState;
  time?: number;
  submittedAt?: number;
  readyAt?: number;
  page?: number;
}

const newestFirst = (a: TaskRow, b: TaskRow) => (b.time ?? 0) - (a.time ?? 0);

// Keep the original SVG store and identifiers: the landing page and Agent both
// hand off images here. PDF selections never share storage with PNG → PPTX jobs.
interface TaskStorage<T, Stored> {
  name: string;
  table: string;
  fragment: string;
  read: (value: Stored) => T;
  write: (task: T) => Stored;
}

export function localTasks<T extends LocalTask, Stored = T>(format: Format, storage?: TaskStorage<T, Stored>) {
  const name = storage?.name ?? (format === 'svg' ? 'wispaper-local-svg' : 'wispaper-figure-pptx');
  const table = storage?.table ?? 'tasks';
  const fragment = storage?.fragment ?? (format === 'svg' ? 'image' : 'figure');
  const running = new Set<string>();
  // Subscribers follow jobs that outlive a tool panel during in-app navigation.
  const listeners = new Set<(task: T) => void>();

  // Reuse the open database so rapid text edits enqueue writes in input order,
  // including the last keystroke just before navigating away or reloading.
  let connection: Promise<IDBDatabase> | undefined;
  function connect() {
    return (connection ??= new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open(name, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(table, { keyPath: 'id' });
      open.onsuccess = () => {
        const db = open.result;
        db.onversionchange = () => {
          db.close();
          connection = undefined;
        };
        db.onclose = () => {
          connection = undefined;
        };
        resolve(db);
      };
      open.onerror = () => {
        connection = undefined;
        reject(open.error);
      };
    }));
  }
  async function access<R>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<R>) {
    const db = await connect();
    return new Promise<R>((resolve, reject) => {
      const tx = db.transaction(table, mode);
      const request = action(tx.objectStore(table));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  }

  function restore(value: Stored): T {
    const task = storage ? storage.read(value) : (value as unknown as T);
    // Pre-history SVG records only had a file and an optional completed drawing.
    const status = task.status ?? ('drawing' in task && task.drawing ? 'ready' : 'draft');
    return { ...task, status: status === 'working' && !running.has(task.id) && !task.submittedAt ? 'failed' : status };
  }
  function row(task: T): TaskRow {
    return {
      id: task.id,
      name: task.file.name,
      time: task.createdAt ?? task.updatedAt,
      submittedAt: task.submittedAt,
      readyAt: task.readyAt,
      page: task.page,
      status: task.status!,
    };
  }

  return {
    format,
    fragment,
    running,
    row,
    listeners,
    save: (task: T) => access('readwrite', (s) => s.put(storage ? storage.write(task) : task)),
    get: async (id: string): Promise<T | undefined> => {
      const task = await access<Stored | undefined>('readonly', (s) => s.get(id));
      return task === undefined ? undefined : restore(task);
    },
    remove: (id: string) => access('readwrite', (s) => s.delete(id)),
    list: async () => {
      const rows: TaskRow[] = [];
      await access('readonly', (store) => {
        const request = store.openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) return;
          const saved = cursor.value;
          // Filter temporary PNG → PPTX imports before old SVG records get a default status.
          if (format !== 'svg' || saved.status || saved.id.startsWith('svg-') || 'drawing' in saved)
            rows.push(row(restore(saved)));
          cursor.continue();
        };
        return request;
      });
      return rows.sort(newestFirst);
    },
  };
}

export function useLocalTasks<T extends LocalTask>(store: ReturnType<typeof localTasks<T>>, enabled = true) {
  const [rows, setRows] = useState<TaskRow[]>([]);
  const [task, setTask] = useState<T>();
  const [error, setError] = useState<'storage' | 'restore' | 'remove'>();
  const [opening, setOpening] = useState(false);
  const current = useRef<string | undefined>(undefined);
  const latest = useRef(0);

  function select(next?: T) {
    latest.current++;
    current.current = next?.id;
    setOpening(false);
    setTask(next);
    const hash = next ? '#' + store.fragment + '=' + encodeURIComponent(next.id) : '';
    history.replaceState(history.state, '', location.pathname + location.search + hash);
  }

  async function open(id: string) {
    const token = ++latest.current;
    setOpening(true);
    setError(undefined);
    try {
      const item = await store.get(id);
      if (latest.current !== token) return;
      select(item);
      if (!item) setError('restore');
    } catch {
      if (latest.current === token) {
        setOpening(false);
        setError('storage');
      }
    }
  }

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let pending: Set<string> | undefined;
    const refresh = async () => {
      // A reader handoff may create a draft while prior tasks are still loading.
      const changed = new Set<string>();
      pending = changed;
      try {
        const data = await store.list();
        if (!active || changed !== pending) return;
        setRows((list) =>
          changed.size
            ? [...list.filter((r) => changed.has(r.id)), ...data.filter((r) => !changed.has(r.id))].sort(newestFirst)
            : data
        );
      } catch {
        if (active) setError('storage');
      } finally {
        if (changed === pending) pending = undefined;
      }
    };
    function update(next: T) {
      pending?.add(next.id);
      setRows((list) => [store.row(next), ...list.filter((r) => r.id !== next.id)].sort(newestFirst));
      if (current.current === next.id) setTask(next);
    }
    store.listeners.add(update);
    void refresh();
    const id = new URLSearchParams(location.hash.slice(1)).get(store.fragment);
    if (id) void open(id);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      latest.current++;
      store.listeners.delete(update);
      window.removeEventListener('focus', refresh);
    };
  }, [enabled, store]);

  function save(next: T) {
    setError(undefined);
    store.listeners.forEach((update) => update(next));
    return store.save(next).catch(() => setError('storage'));
  }
  function begin(next: T) {
    select(next);
    void save(next);
  }

  // A submitted conversion can finish after the user returns to the launcher.
  // Never replace a different active draft with that background result.
  async function submit(source: T, convert: (job: T) => Promise<Partial<T>>, activate = false) {
    if (store.running.has(source.id)) return;
    const job = { ...source, status: 'working' as const, prompt: source.prompt?.trim() || '', updatedAt: Date.now() };
    if (activate) select(job);
    store.running.add(job.id);
    void save(job);
    let result: T;
    try {
      result = { ...job, ...(await convert(job)), status: 'ready' };
    } catch {
      result = { ...job, status: 'failed' };
    }
    store.running.delete(job.id);
    await save(result);
  }
  async function remove(id: string) {
    if (store.running.has(id)) return;
    try {
      if (isLocal()) await api('remove-work', { work: id });
      await store.remove(id);
      setRows((list) => list.filter((r) => r.id !== id));
      if (current.current === id) select();
    } catch {
      setError('remove');
    }
  }
  return { task, rows, error, opening, begin, open, save, submit, remove, close: () => select() };
}
