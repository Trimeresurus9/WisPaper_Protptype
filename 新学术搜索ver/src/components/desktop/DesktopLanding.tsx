import React, { useEffect, useId, useLayoutEffect, useState } from 'react';
import { ArrowDown, Download } from 'lucide-react';
import type { Locale } from '../feature-seo/content';
import { FeaturePageFrame } from '../feature-seo/FeatureLandingLayout';
import '../feature-seo/feature-seo.css';
import { ResearchPlaceholder } from './ResearchPlaceholder';
import { ResearchStory } from './ResearchStory';
import './desktop.css';

const release = '0.3.1-rc.5';
const installer = `https://harness-cdn.wispaper.ai/desktop/beta/releases/v${release}/mac-arm64/wispaper-harness-${release}-mac-arm64.dmg`;

const metadata = {
  zh: {
    title: 'WisPaper Harness｜为可复现的研究而设计',
    description: '用 WisPaper Harness 的研究溯源图核对原始资料、分析步骤和成果版本。与课题组分享研究成果，在新会话中沿用研究记忆，让研究过程有据可查，守护学术诚信。',
  },
  en: {
    title: 'WisPaper Harness | Built for Reproducible Research',
    description: 'Trace results back to sources, analysis steps, and file versions. Share findings with your team and pick up where you left off with research memory in WisPaper Harness.',
  },
};

function useHarnessMetadata(locale: Locale) {
  useEffect(() => {
    const { title, description } = metadata[locale];
    const previousTitle = document.title;
    const previousLang = document.documentElement.lang;
    const tags = document.querySelectorAll<HTMLMetaElement>(
      'meta[name="description"],meta[property="og:title"],meta[name="twitter:title"],meta[property="og:description"],meta[name="twitter:description"]'
    );
    const previous = Array.from(tags, tag => tag.content);
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = title;
    tags.forEach(tag => { tag.content = tag.matches('[property="og:title"],[name="twitter:title"]') ? title : description; });
    return () => {
      document.documentElement.lang = previousLang;
      document.title = previousTitle;
      tags.forEach((tag, i) => { tag.content = previous[i]; });
    };
  }, [locale]);
}

function DownloadActions({ locale, showTeamLink = false }: { locale: Locale; showTeamLink?: boolean }) {
  const zh = locale === 'zh';
  const versionId = useId();
  return <div className="desk-actions">
    <a className="desk-primary" href={installer} download rel="noreferrer" aria-describedby={versionId}>
      <Download size={18} aria-hidden="true"/>
      {zh ? '下载 WisPaper Harness' : 'Download WisPaper Harness'}
    </a>
    <span id={versionId} className="desk-release">
      {zh ? 'macOS · Apple 芯片 · 测试版' : 'macOS · Apple silicon · Beta'} {release}
    </span>
    {showTeamLink && <a className="desk-secondary" href="#research-features">
      {zh ? '了解课题组如何协作' : 'See how teams work together'}<ArrowDown size={16} aria-hidden="true"/>
    </a>}
  </div>;
}

export default function DesktopLanding({ locale }: { locale: Locale }) {
  useHarnessMetadata(locale);
  const zh = locale === 'zh';
  const [section, setSection] = useState('');
  useLayoutEffect(() => {
    // The desktop route loads after the browser's initial fragment navigation.
    const syncSection = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      setSection(target ? window.location.hash : '');
      return target;
    };
    syncSection()?.scrollIntoView();
    window.addEventListener('hashchange', syncSection);
    return () => window.removeEventListener('hashchange', syncSection);
  }, []);
  return <FeaturePageFrame page={{ feature: 'desktop', brand: 'wispaper', locale }} still
    languageHref={(zh ? '/en/desktop' : '/zh/desktop') + section}>
    <section className="desk-hero" id="desktop" aria-labelledby="desk-title">
      <div className="desk-intro">
        <h1 id="desk-title">{zh
          ? <>WisPaper Harness，<span>为<em>可复现的研究</em>而设计</span></>
          : <>WisPaper Harness <span>Built for <em>reproducible research</em></span></>}</h1>
        <p>{zh
          ? <>
            <span>用一张溯源图，串起研究资料、关键步骤和成果版本。</span>
            <span>让研究过程有据可查，让独立研究与团队协作更透明，守护学术诚信。</span>
          </>
          : 'Trace each result to its sources, analysis steps, and file versions. One lineage graph helps you and your team verify findings and uphold academic integrity.'}</p>
        <DownloadActions locale={locale} showTeamLink/>
      </div>
      <ResearchPlaceholder asset="overview" locale={locale}/>
    </section>
    <ResearchStory locale={locale}/>
    <section className="fx-closing">
      <div className="fx-inner">
        <div className="fx-closing-glow" aria-hidden="true"/>
        <h2>{zh ? <>让每一次研究，<span>都有迹可循。</span></> : 'Make every result traceable.'}</h2>
        <DownloadActions locale={locale}/>
      </div>
    </section>
  </FeaturePageFrame>;
}
