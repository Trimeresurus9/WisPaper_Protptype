import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import './host-language.css';

export function useHostText() {
  const { language } = useLanguage();
  return (zh: string, en: string) => language === 'en' ? en : zh;
}

export function HostLanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  return <div className="host-language"><select aria-label="界面语言 / Interface language" value={language} onChange={event => setLanguage(event.target.value as 'zh' | 'en')}>
    <option value="zh">中文</option><option value="en">English</option>
  </select></div>;
}
