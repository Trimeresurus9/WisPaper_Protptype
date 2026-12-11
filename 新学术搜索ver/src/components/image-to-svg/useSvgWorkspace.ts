import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../feature-seo/content';
import { trackFeatureInteraction } from '../feature-seo/featureTaskState';
import { loadSvgTask, saveSvgTask, svgToolPath, taskIdFromHash, taskLink, type SvgSurface, type SvgTask } from './tasks';
import { checkInput, ImageError, traceImage, type ImageProblem } from './vectorize';

type Problem = ImageProblem | 'single' | 'restore' | 'storage';
// The landing page converts nothing itself: it checks the file, keeps it in this browser,
// and opens the tool with it, so a sign-in step in between does not lose the image.
export const svgToolHref = (locale: Locale) => svgToolPath + '?lang=' + locale;

export function useSvgWorkspace(locale: Locale, surface: SvgSurface) {
  const [task,setTask] = useState<SvgTask>();
  const [phase,setPhase] = useState<'idle' | 'opening' | 'working' | 'ready' | 'failed'>('idle');
  const [problem,setProblem] = useState<Problem>();
  const serial = useRef(0);
  const context = {feature:'image-to-svg',brand:'wispaper',locale,surface} as const;
  const track = (name: Parameters<typeof trackFeatureInteraction>[1]) => trackFeatureInteraction(context,name);

  function save(next: SvgTask) {
    const generation = serial.current;
    return saveSvgTask(next).then(() => {
      if (serial.current === generation)
        history.replaceState(history.state, '', taskLink(location.pathname + location.search,next.id));
    }).catch(() => { if (serial.current === generation) setProblem('storage'); });
  }

  async function convert(source: SvgTask, generation: number) {
    setPhase('working');
    try {
      // Give the browser a painted waiting state during the simulated service step.
      await new Promise(resolve => setTimeout(resolve, 650));
      if (generation !== serial.current) return;
      const drawing = await traceImage(source.file);
      if (generation !== serial.current) return;
      const next = {...source,drawing};
      setTask(next); setPhase('ready'); track('preview_ready'); void save(next);
    } catch (error) {
      if (generation === serial.current) {
        setPhase('failed'); setProblem(error instanceof ImageError ? error.reason : 'decode');
      }
    }
  }

  useEffect(() => {
    const generation = ++serial.current;
    const id = taskIdFromHash();
    track('page_view');
    if (id && surface === 'landing') location.replace(taskLink(svgToolHref(locale),id));
    else if (id) {
      setPhase('opening');
      loadSvgTask(id).then(record => {
        if (serial.current !== generation) return;
        if (!record) throw Error('missing');
        setTask(record);
        if (record.drawing) setPhase('ready');
        else void convert(record,generation);
      }).catch(() => { if (serial.current === generation) { setPhase('idle'); setProblem('restore'); } });
    }
    // Returning with Back after a hand-off restores this page from the cache; reopen the intake.
    const reopen = (event: PageTransitionEvent) => { if (event.persisted && surface === 'landing') setPhase('idle'); };
    addEventListener('pageshow', reopen);
    return () => { serial.current++; removeEventListener('pageshow', reopen); };
  }, []);

  async function accept(files: FileList) {
    if (!files.length) return;
    if (files.length !== 1) { setProblem('single'); return; }
    const file = files[0];
    try { await checkInput(file); }
    catch (error) { setProblem(error instanceof ImageError ? error.reason : 'decode'); return; }
    const generation = ++serial.current;
    const next: SvgTask = {id:'svg-'+crypto.randomUUID(),file};
    setProblem(undefined); track('upload_accepted');
    if (surface === 'landing') {
      setPhase('opening');
      try { await saveSvgTask(next); }
      catch { if (generation === serial.current) { setPhase('idle'); setProblem('storage'); } return; }
      if (generation === serial.current) location.assign(taskLink(svgToolHref(locale),next.id));
      return;
    }
    setTask(next); void save(next); void convert(next,generation);
  }
  function retry() {
    if (!task) return;
    setProblem(undefined); void convert(task,++serial.current);
  }
  function recolor(index: number, fill: string) {
    if (!task?.drawing || !/^#[\da-f]{6}$/i.test(fill)) return;
    const layers = task.drawing.layers.map((layer,i) => i === index ? {...layer,fill} : layer);
    const next = {...task, drawing:{...task.drawing,layers}};
    setTask(next); void save(next);
  }
  // Await a final snapshot before handing off, including the most recent color edit.
  async function follow(event: React.MouseEvent<HTMLAnchorElement>, base: string) {
    if (!task || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try { await saveSvgTask(task); location.assign(taskLink(base,task.id)); }
    catch { setProblem('storage'); }
  }
  return {task,phase,problem,accept,retry,recolor,follow,track};
}
export type SvgWorkspace = ReturnType<typeof useSvgWorkspace>;
