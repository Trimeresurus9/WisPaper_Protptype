import { useCallback, useEffect, useRef, useState } from 'react';
import { advanceEnvironment, applyRetention, createEnvironment, finishPreparation, runtime, setExecuting, type Environment, type Retention } from './environment';

export function useSandboxEnvironment(executing: boolean, enabled = true, sleepDelayMs?: number, previewAt?: number) {
  const clock = useCallback(() => previewAt ?? Date.now(), [previewAt]);
  const [environment, setEnvironment] = useState(() => createEnvironment(clock(), executing));
  const current = useRef(environment);
  const mounted = useRef(true);
  const preparation = useRef<Promise<boolean> | null>(null);
  const commit = useCallback((update: (env: Environment) => Environment) => {
    current.current = update(current.current);
    if (mounted.current) setEnvironment(current.current);
  }, []);
  useEffect(() => {
    mounted.current = true;
    if (!enabled) return () => { mounted.current = false; };
    const tick = () => commit(env => advanceEnvironment(env, clock()));
    tick();
    if (previewAt !== undefined) return () => { mounted.current = false; };
    const timer = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => { mounted.current = false; clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, [commit, enabled, clock, previewAt]);
  useEffect(() => {
    if (!enabled) return;
    commit(env => {
      const next = setExecuting(env, executing, clock());
      return next.sleepDelayMs === sleepDelayMs ? next : {...next, sleepDelayMs};
    });
  }, [executing, commit, enabled, clock, sleepDelayMs]);

  const ensureReady = useCallback((): Promise<boolean> => {
    if (!enabled) return Promise.resolve(false);
    if (preparation.current) return preparation.current;
    commit(env => advanceEnvironment(env, clock()));
    if (current.current.status === 'running') {
      commit(env => ({...env, idleSince: clock()}));
      return Promise.resolve(true);
    }
    commit(env => ({...env, status: env.status === 'recycled' ? 'creating' : 'waking'}));
    preparation.current = new Promise<boolean>(resolve => window.setTimeout(() => {
      if (mounted.current) commit(env => finishPreparation(env, clock()));
      preparation.current = null;
      resolve(mounted.current);
    }, 900));
    return preparation.current;
  }, [commit, enabled, clock]);

  const setRetention = useCallback((retention: Retention) => {
    commit(env => applyRetention(env, retention, clock()));
  }, [commit, clock]);
  const demo = useCallback((scenario: string) => {
    const now = clock();
    commit(env => {
      const base = {...env, createdAt: now - (scenario === 'extended' ? 40 : 15) * 60000, endedAt: null, executingSince: null, runMs: runtime(env, now)};
      if (scenario === 'running') return {...base, status: 'running', sleepAt: null, idleSince: now};
      if (scenario === 'recycled') return {...base, status: 'recycled', endedAt: now, sleepAt: now - 600000};
      return {...base, status: 'sleeping', retention: scenario === 'permanent' ? null : scenario === 'extended' ? 60 : 10, sleepAt: now - (scenario === 'extended' ? 1800000 : scenario === 'expiring' ? 570000 : 180000)};
    });
  }, [commit, clock]);
  return { environment, ensureReady, setRetention, demo, preparing: environment.status === 'waking' || environment.status === 'creating' };
}
