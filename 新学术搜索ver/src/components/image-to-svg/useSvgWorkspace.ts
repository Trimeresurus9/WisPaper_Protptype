import { useEffect, useRef, useState } from 'react';
import type { Brand, Locale } from '../feature-seo/content';
import { trackFeatureInteraction } from '../feature-seo/featureTaskState';
import { svgStore, svgToolPath, taskIdFromHash, taskLink, type SvgSurface, type SvgTask } from './tasks';
import { checkInput, ImageError, traceImage, type ImageProblem } from './vectorize';
import { useLocalTasks } from '../conversion/localTasks';

type Problem = ImageProblem | 'single' | 'restore' | 'storage' | 'remove' | 'sample';
export function svgToolHref(locale: Locale, brand: Brand = 'wispaper') {
  const preview = brand === 'qiewen' && location.pathname.startsWith('/qiewen/');
  return (preview ? '/qiewen' : '') + svgToolPath + '?lang=' + locale;
}
export async function opticsImage(){
  const response=await fetch('/tool-figures/optics.png');
  if(!response.ok)throw Error();
  return new File([await response.blob()], 'Beam_splitter.png', { type: 'image/png' });
}

export function useSvgWorkspace(locale: Locale, surface: SvgSurface, brand: Brand = 'wispaper') {
  const store = svgStore(brand);
  const local = useLocalTasks(store, surface !== 'landing');
  const { task } = local;
  const [opening, setOpening] = useState(false);
  const [problem, setProblem] = useState<Problem>();
  const serial = useRef(0);
  const context = { feature: 'image-to-svg', brand, locale, surface } as const;
  const track = (name: Parameters<typeof trackFeatureInteraction>[1]) => trackFeatureInteraction(context, name);

  useEffect(() => {
    const id = taskIdFromHash();
    track('page_view');
    if (id && surface === 'landing') location.replace(taskLink(svgToolHref(locale, brand), id));
    const reopen = (event: PageTransitionEvent) => {
      if (event.persisted && surface === 'landing') setOpening(false);
    };
    addEventListener('pageshow', reopen);
    return () => {
      serial.current++;
      removeEventListener('pageshow', reopen);
    };
  }, []);

  async function accept(files: FileList | File[], sample = false) {
    if (!files.length) return;
    if (files.length !== 1) {
      setProblem('single');
      return;
    }
    const file = files[0];
    const generation = ++serial.current;
    try {
      await checkInput(file);
    } catch (error) {
      if (generation === serial.current) setProblem(error instanceof ImageError ? error.reason : 'decode');
      return;
    }
    if (generation !== serial.current) return;
    const next: SvgTask = { id: 'svg-' + crypto.randomUUID(), file, sample, status: 'draft', updatedAt: Date.now() };
    setProblem(undefined);
    track('upload_accepted');
    if (surface === 'landing') {
      setOpening(true);
      try {
        await store.save(next);
      } catch {
        if (generation === serial.current) {
          setOpening(false);
          setProblem('storage');
        }
        return;
      }
      if (generation === serial.current) location.assign(taskLink(svgToolHref(locale, brand), next.id));
      return;
    }
    local.begin(next);
  }

  async function trySample() {
    const generation = ++serial.current;
    try {
      const file = await opticsImage();
      if (generation === serial.current) await accept([file], true);
    } catch {
      if (generation === serial.current) setProblem('sample');
    }
  }
  function submit() {
    if (!task || task.drawing) return;
    setProblem(undefined);
    const generation = ++serial.current;
    void local.submit(task, async (job) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      try {
        const drawing = await traceImage(job.file);
        track('preview_ready');
        return { drawing };
      } catch (error) {
        if (generation === serial.current) setProblem(error instanceof ImageError ? error.reason : 'decode');
        throw error;
      }
    });
  }
  async function follow(event: React.MouseEvent<HTMLAnchorElement>, base: string) {
    if (!task || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try {
      await store.save(task);
      location.assign(taskLink(base, task.id));
    } catch {
      setProblem('storage');
    }
  }
  function close() {
    serial.current++;
    setProblem(undefined);
    local.close();
  }
  function open(id: string) {
    serial.current++;
    setProblem(undefined);
    void local.open(id);
  }
  function setPrompt(prompt: string) {
    if (task) void local.save({ ...task, prompt });
  }
  const phase = opening || local.opening ? 'opening' : (task?.status ?? 'idle');
  return {
    task,
    phase,
    problem: problem ?? local.error,
    accept,
    submit,
    trySample,
    follow,
    track,
    open,
    close,
    setPrompt,
    rows: local.rows,
    remove: local.remove,
  };
}
export type SvgWorkspace = ReturnType<typeof useSvgWorkspace>;
