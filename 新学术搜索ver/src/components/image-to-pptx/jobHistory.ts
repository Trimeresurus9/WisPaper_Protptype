import { localTasks, type LocalTask } from '../conversion/localTasks';
import type { SlideObject } from './slideModel';

export interface SlideTask extends LocalTask {
  presentation?: Blob;
  edits?: SlideObject[];
}

// Preserve the existing image job store, IDs and paid-result references.
// A draft has no presentation yet; old jobs already contain a generated file.
type StoredSlide = Omit<SlideTask, 'file' | 'createdAt'> & { image: File; startedAt: number };

export const slideTasks = localTasks<SlideTask, StoredSlide>('pptx', {
  name: 'wispaper-image-to-pptx',
  table: 'jobs',
  fragment: 'slide',
  read({ image, startedAt, ...saved }: StoredSlide) {
    return {
      ...saved,
      file: image,
      createdAt: startedAt,
      submittedAt: saved.submittedAt ?? (saved.presentation ? startedAt : undefined),
      status: saved.status ?? (saved.presentation ? 'ready' : 'draft'),
    };
  },
  write({ file, createdAt, ...task }) {
    return { ...task, image: file, startedAt: createdAt ?? task.updatedAt ?? Date.now() };
  },
});
