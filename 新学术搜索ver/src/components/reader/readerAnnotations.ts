import { useCallback, useMemo, useSyncExternalStore } from 'react';

export interface Passage {
  text: string;
  page: number;
  segments: { elementId: string; start: number; end: number }[];
}

export const NOTE_COLORS = {
  yellow: '#ffe394',
  green: '#b7e5c6',
  blue: '#bddbff',
  pink: '#f6c4d6',
} as const;
export type NoteColor = keyof typeof NOTE_COLORS;

export interface ReaderNote {
  id: string;
  passage: Passage;
  body: string;
  color: NoteColor;
  createdAt: number;
}

function decodeNotes(value: string | null): ReaderNote[] {
  try {
    const records: unknown = JSON.parse(value ?? '[]');
    if (!Array.isArray(records)) return [];
    return records.filter(note => typeof note?.id === 'string'
      && typeof note.body === 'string' && Object.prototype.hasOwnProperty.call(NOTE_COLORS, note.color)
      && Number.isFinite(note.createdAt) && typeof note.passage?.text === 'string'
      && Number.isInteger(note.passage.page) && Array.isArray(note.passage.segments)
      && note.passage.segments.every((s: Passage['segments'][number]) =>
        s && typeof s.elementId === 'string' && Number.isInteger(s.start) && Number.isInteger(s.end)));
  } catch {
    return [];
  }
}

export function useReaderNotes(paperId: string) {
  const key = 'wispaper.reader.notes.v1.' + paperId;
  const subscribe = useCallback((notify: () => void) => {
    const onChange = (event: StorageEvent) => {
      if (!event.key || event.key === key) notify();
    };
    window.addEventListener('storage', onChange);
    return () => window.removeEventListener('storage', onChange);
  }, [key]);
  const read = useCallback(() => {
    try { return localStorage.getItem(key); } catch { return null; }
  }, [key]);
  const stored = useSyncExternalStore(subscribe, read);
  const notes = useMemo(() => decodeNotes(stored), [stored]);
  const changeNotes = (change: (current: ReaderNote[]) => ReaderNote[]) => {
    const next = change(decodeNotes(localStorage.getItem(key)));
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new StorageEvent('storage', { key }));
  };
  return { notes, changeNotes };
}
