import React, { useEffect, useState } from 'react';
import { BrowserResearch } from '../browser-use/BrowserResearch';
import { readHomeSession } from '../home-task-config';
import { agentCreditState } from '../../utils/mockCredits';
import { useLanguage } from '../../contexts/LanguageContext';
import { FeatureLogin, signInToFeatureTask } from './featureTask';
import { featureLabels } from './routes';
import { featurePrompt, loadFeatureTask, trackFeatureInteraction, type LocalFeatureTask } from './featureTaskState';

type Props = {
  id: string; credits: number; creditsReady: boolean; onActive: (active: boolean) => void;
  onRecharge: () => void; onUpgrade: () => void; onNavigate: (view: string) => void;
};

export function FeatureAgentLaunch({ id, credits, creditsReady, onActive, onRecharge, onUpgrade, onNavigate }: Props) {
  const [task, setTask] = useState<LocalFeatureTask>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [signedIn, setSignedIn] = useState(() => readHomeSession().signedIn);
  const { language, setLanguage } = useLanguage();
  const en = task ? task.locale === 'en' : language === 'en';
  useEffect(() => {
    let active = true;
    loadFeatureTask(id).then(result => {
      if (!active) return;
      if (result) { setTask(result); setLanguage(result.locale); }
      else setFailed(true);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, attempt, setLanguage]);
  useEffect(() => {
    onActive(true);
    return () => onActive(false);
  }, [onActive]);
  if (failed) return <div className="feature-agent-status" role="alert">
    <p>{en ? 'Could not open this local task in this browser.' : '当前浏览器无法打开这份本地任务。'}</p>
    <button onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>{en ? 'Retry' : '重试'}</button>
    <p><a href="/app/home">{en ? 'Back to workspace' : '返回工作空间'}</a></p>
  </div>;
  if (!task || !creditsReady) return <p className="feature-agent-status" role="status">{en ? 'Opening your task…' : '正在打开任务…'}</p>;
  const back = () => location.assign(task.sourcePath);
  if (!signedIn) return <FeatureLogin context={task} draft={task} onClose={back} onComplete={() => {
    try {
      signInToFeatureTask();
      trackFeatureInteraction(task, 'login_completed', task.acquisition);
      setSignedIn(true);
    } catch { setFailed(true); }
  }} />;
  return <BrowserResearch initialTask={featurePrompt(task)} initialSkill={featureLabels[task.feature][task.locale]} featureTask={task}
    userCredits={credits} creditState={agentCreditState(credits)} onRecharge={onRecharge}
    onUpgrade={onUpgrade} onBack={back} onNavigate={onNavigate} />;
}
