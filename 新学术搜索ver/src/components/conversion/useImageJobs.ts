import { useEffect, useRef, useState } from 'react';
import { createImagePptx, getImagePptxFilename } from '../../utils/imageToPptx';
import { pipelineSample, pipelineImage } from '../image-share/pipeline';
import { opticsImage } from '../image-to-svg/useSvgWorkspace';
import { strings } from '../image-share/api';
import type { Format, Locale } from '../image-share/types';
import type { Brand } from '../feature-seo/content';
import { slideTasks, type SlideTask } from '../image-to-pptx/jobHistory';
import { loadSvgTask, svgStore, taskIdFromHash, type SvgTask } from '../image-to-svg/tasks';
import { checkInput, ImageError, traceImage } from '../image-to-svg/vectorize';
import { problems } from '../image-to-svg/SvgWorkspace';
import { useLocalTasks, type TaskRow } from './localTasks';

export type Job = SlideTask & SvgTask;
export type ImageProps = { format: Format; locale: Locale; pre: boolean; brand?: Brand };
export type Phase = 'draft' | 'uploading' | 'queued' | 'converting' | 'ready' | 'failed';
const uploadMs = 650;
const queueMs = 1900;
export function phaseOf(job: Pick<Job, 'status' | 'readyAt' | 'submittedAt'>, now: number): Phase {
  if (job.status === 'draft') return 'draft';
  if (job.status === 'working' || (job.readyAt ?? 0) > now) {
    const elapsed = now - (job.submittedAt ?? 0);
    return elapsed < uploadMs ? 'uploading' : elapsed < queueMs ? 'queued' : 'converting';
  }
  return job.status ?? 'draft';
}
export function canDelete(row: TaskRow, now: number) {
  return row.status !== 'working' && (row.readyAt ?? 0) <= now;
}
export function percent(job: Job, now: number) {
  const start = (job.submittedAt ?? now) + queueMs;
  return Math.min(99, Math.max(1, Math.round((100 * (now - start)) / Math.max(1, (job.readyAt ?? now) - start))));
}
export const jobName = (format: Format, name: string) => (format === 'pptx' ? getImagePptxFilename(name) : name);

async function convert(job: Job, format: Format, locale: Locale): Promise<Partial<Job>> {
  if (format === 'svg') return { drawing: await traceImage(job.file) };
  if (job.sample) return pipelineSample(locale, job.file);
  // A fully transparent PNG contains nothing to put on the slide.
  if (job.file.type === 'image/png') {
    const bitmap = await createImageBitmap(job.file);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let visible = false;
    for (let i = 3; i < data.length; i += 4)
      if (data[i]) {
        visible = true;
        break;
      }
    if (!visible) throw new ImageError('empty');
  }
  return { presentation: await createImagePptx(job.file) };
}

export function useImageJobs({ locale, format, pre, brand = 'wispaper' }: ImageProps) {
  const t = strings(locale);
  const store = format === 'pptx' ? slideTasks : svgStore(brand);
  const local = useLocalTasks<Job>(store);
  const { task, rows } = local;
  const [problem, setProblem] = useState('');
  const [reading, setReading] = useState(false);
  const [now, setNow] = useState(Date.now);
  const serial = useRef(0);
  const clock = rows.some((r) => !canDelete(r, now)) || (!!task && !!task.readyAt && task.readyAt > now);
  useEffect(() => {
    if (!clock) return;
    const timer = setInterval(() => setNow(Date.now()), 160);
    return () => clearInterval(timer);
  }, [clock]);

  // A hard reload can interrupt image decoding before the artifact is written.
  // Resume only unfinished conversions; never submit an optional prompt draft.
  useEffect(() => {
    for (const row of rows) {
      if (row.status !== 'working' || store.running.has(row.id) || !row.submittedAt) continue;
      void store
        .get(row.id)
        .then((job) => {
          if (job?.status === 'working' && !store.running.has(row.id))
            void local.submit(job, (current) => convert(current, format, locale));
        })
        .catch(() => setProblem(problems.storage[locale === 'zh' ? 0 : 1]));
    }
  }, [rows, store, locale, format]);

  // Persist the local artifact as soon as it is built. A timestamp drives the
  // abbreviated queue so navigation and refresh do not restart conversion.
  function submit(source: Job) {
    setProblem('');
    const time = Date.now();
    setNow(time);
    const job = { ...source, submittedAt: time, readyAt: time + (format === 'pptx' ? 10500 : 6800) };
    void local.submit(job, (current) => convert(current, format, locale), true);
  }

  async function accept(files: FileList | File[], id = format + '-' + crypto.randomUUID(), sample = false) {
    if (!files.length) return;
    if (files.length !== 1) {
      setProblem(problems.single[locale === 'zh' ? 0 : 1]);
      return;
    }
    const request = ++serial.current;
    setReading(true);
    setProblem('');
    const file = files[0];
    try {
      await checkInput(file);
      if (request !== serial.current) return;
      const job: Job = { id, file, createdAt: Date.now(), sample, status: 'draft' };
      if (pre) submit(job);
      else local.begin(job);
    } catch (error) {
      if (request === serial.current)
        setProblem(problems[error instanceof ImageError ? error.reason : 'decode'][locale === 'zh' ? 0 : 1]);
    } finally {
      if (request === serial.current) setReading(false);
    }
  }

  async function trySample() {
    const request = ++serial.current;
    setReading(true);
    setProblem('');
    try {
      const file = await (format === 'pptx' ? pipelineImage(locale) : opticsImage());
      if (request === serial.current) await accept([file], undefined, true);
    } catch {
      if (request === serial.current) setProblem(t('无法加载示例，请重试。', 'Could not load the sample. Try again.'));
    } finally {
      if (request === serial.current) setReading(false);
    }
  }

  useEffect(() => {
    // The public pages store a file locally and pass its opaque ID in a fragment.
    const incoming = taskIdFromHash();
    if (incoming && (format === 'pptx' || pre)) {
      const request = ++serial.current;
      const restore = async () => {
        if (format === 'pptx') {
          const id = 'pptx-' + incoming;
          const old = await slideTasks.get(id);
          if (request !== serial.current) return;
          if (old) {
            await local.open(id);
            return;
          }
          const source = await loadSvgTask(incoming);
          if (!source) throw Error();
          if (request === serial.current) await accept([source.file], id);
        } else {
          const job = await store.get(incoming);
          if (request === serial.current && job?.status === 'draft') submit(job);
        }
      };
      void restore().catch(() => {
        if (request === serial.current)
          setProblem(t('无法读取原图，请重新上传。', 'Image not found. Please upload it again.'));
      });
    }
    return () => {
      serial.current++;
    };
  }, []);
  function open(id?: string) {
    serial.current++;
    setReading(false);
    setProblem('');
    setNow(Date.now());
    if (id) void local.open(id);
    else local.close();
    window.scrollTo(0, 0);
  }
  const message = problem || (local.error && problems[local.error][locale === 'zh' ? 0 : 1]);
  return {
    task,
    rows,
    now,
    accept,
    trySample,
    submit,
    open,
    reading,
    phase: task ? phaseOf(task, now) : undefined,
    error: message,
    save: local.save,
    remove: local.remove,
    opening: local.opening,
  };
}
export type ImageState = ReturnType<typeof useImageJobs>;
