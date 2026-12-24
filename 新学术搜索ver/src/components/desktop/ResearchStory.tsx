import React from 'react';
import type { Locale } from '../feature-seo/content';
import { FeatureFaq } from '../feature-seo/FeatureFaq';
import '../feature-seo/feature-guide.css';
import '../feature-seo/feature-tail.css';
import { ResearchPlaceholder } from './ResearchPlaceholder';
import './research-story.css';

const questions = {
  zh: [
    {
      question: '加入团队项目，需要共享我的个人对话吗？',
      answer: '不需要。你和同伴都可以在自己的 Harness 里查看团队项目中已共享的成果和溯源记录。',
    },
    {
      question: '看到溯源图，就能打开所有原文件吗？',
      answer: '不一定。溯源图说明用过哪些资料。能否打开原件，取决于文件是否一并共享，以及你是否有读取权限。',
    },
    {
      question: '只读成员能做什么？',
      answer: '可以查看授权范围内的成果和溯源图，也可以让自己的 AI 助手帮忙阅读。提交新版本需要写入权限。',
    },
    {
      question: '有了溯源图，就能复现研究结果吗？',
      answer: '溯源图帮你找到资料、版本和处理步骤。要验证能否复现，还需要相应的数据、代码和运行环境，重新执行并比对结果。',
    },
  ],
  en: [
    {
      question: 'Do I need to share my private chats to join a team project?',
      answer: 'No. Each member can open the team project in Harness to see shared results and their lineage without sharing private chats.',
    },
    {
      question: 'Can I open every file in the lineage graph?',
      answer: 'Not necessarily. The graph shows which files were used. You can open a file only if it was shared with the project and you have permission to read it.',
    },
    {
      question: 'What can I do with read-only access?',
      answer: 'You can review the results and lineage graphs shared with you, or ask your AI assistant to help you read them. You need write access to submit a new version.',
    },
    {
      question: 'Is a lineage graph enough to reproduce a result?',
      answer: 'The graph identifies the sources, versions, and steps. To check reproducibility, you still need the data, code, and computing environment to rerun the analysis and compare results.',
    },
  ],
};

const scenes = [
  {
    id: 'added',
    zh: {
      title: <>这次要交给<span>课题组什么？</span></>,
      text: '在个人项目里完成分析，选好要分享的结果图。让 AI 助手把它和溯源记录一起提交到团队项目。',
    },
    en: {
      title: 'What should I share with my team?',
      text: 'Finish the analysis in your own project and choose a figure. Ask your AI assistant to add the figure and its lineage to the team project.',
    },
  },
  {
    id: 'paper',
    zh: {
      title: <>图里的这个数字，<span>怎么算出来的？</span></>,
      text: '导师沿着溯源图核对数据版本和分析步骤，回到原始实验记录，确认每个结果的依据。',
    },
    en: {
      title: 'How was this number calculated?',
      text: 'A supervisor can follow the graph from a figure to the data version and analysis steps, then check the result against the original lab notes.',
    },
  },
  {
    id: 'handoff',
    zh: {
      title: <>接着做，<span>应该从哪一版开始？</span></>,
      text: '同伴先核对这张图所用的数据和分析文件版本，回到个人项目继续分析，再把新成果交回课题组。',
    },
    en: {
      title: 'Which version should I start from?',
      text: 'A teammate can see which versions of the data and analysis files produced the figure, continue the work in their own project, and share the new results with the team.',
    },
  },
] as const;

export function ResearchStory({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  return <>
    <div className="desk-scenes desk-inner" id="research-features" tabIndex={-1}>
      {scenes.map(scene => <section key={scene.id} className="desk-scene" aria-labelledby={'scene-' + scene.id}>
        <div className="desk-copy">
          <h2 id={'scene-' + scene.id}>{scene[locale].title}</h2>
          <p>{scene[locale].text}</p>
        </div>
        <ResearchPlaceholder asset={scene.id} locale={locale}/>
      </section>)}
    </div>
    <section className="desk-memory" id="research-memory" aria-labelledby="memory-title">
      <div className="desk-inner">
        <div className="desk-copy">
          <h2 id="memory-title">{zh ? <>越用，<span>越懂你的研究</span></> : 'Harness learns how you work'}</h2>
          <p>{zh
            ? '从查文献、做实验到写作，WisPaper 会记住你的研究背景、常用术语和工作习惯。即使切换会话，也不必每次从头交代。'
            : 'From literature searches and experiments to writing, WisPaper remembers your research context, terminology, and preferences. Start a new chat without having to explain your project all over again.'}</p>
        </div>
        <ResearchPlaceholder asset="memory" locale={locale}/>
      </div>
    </section>
    <div className="fs-guide" data-faq-only><div className="fs-guide-inner">
      <FeatureFaq locale={locale} rows={questions[locale]}/>
    </div></div>
  </>;
}
