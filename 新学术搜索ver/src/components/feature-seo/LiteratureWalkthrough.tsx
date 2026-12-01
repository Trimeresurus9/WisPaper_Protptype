import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '../coss-ui/button';
import { getContent, type Brand, type Locale } from './content';
import type { ReviewMode } from './featureTaskState';
import CaseWorkbench, { EvidenceLink, EvidenceRows, Excerpt, StepPhoto } from './CaseWorkbench';
import { resolveFeatureHref } from './FeatureLandingLayout';
import { useFeatureScope } from './FeatureSpecimenScope';

export default function LiteratureWalkthrough({ brand, locale, onUseExample }: {
  brand: Brand; locale: Locale; onUseExample?: (example: { topic: string; reviewMode: ReviewMode }) => void;
}) {
  const { preview, basePath } = useFeatureScope();
  const t = (zh: string, en: string) => locale === 'zh' ? zh : en;
  const cloud = brand === 'wispaper';
  const { caseSections, caseUrl, caseLabel, references, caseSubtitle } = getContent('literature-review', brand, locale);
  const topic = cloud
    ? t('局部云层变亮能说明整个地区会降温吗？请比较各篇论文的观测地点、时间和测量指标。', 'Does local cloud brightening tell us how much a region will cool? Compare the location, duration and measurements in each paper.')
    : '哪些在策略蒸馏研究用了不同系列的教师和学生模型？请核对每篇论文的模型配对和训练方式。';
  const steps = [
    {
      id: 'fx-evidence-question', title: t('写清要回答的问题', 'Frame the review question'),
      text: cloud ? t('云变亮后，当地会降温吗？要分开看云和气温的变化。', 'Do brighter clouds cool a region? Separate cloud changes from temperature.')
        : '从“有哪些蒸馏研究”收窄到跨模型系列的师生实验。',
      evidence: cloud ? <StepPhoto name="marine-clouds"/> : <EvidenceRows rows={[
        { label: '教师模型举例', value: 'GPT' }, { label: '学生模型举例', value: 'Qwen' },
      ]}/>,
    },
    {
      id: 'fx-evidence-evidence', title: t('对照论文实际研究了什么', 'Compare what the papers studied'),
      text: cloud ? t('对照地点、时长和测量指标，看每篇能回答哪部分。', 'Compare location, duration and measures to see what each study answers.')
        : '看谁生成训练回答、用了哪对模型，都对得上才收录。',
      evidence: <EvidenceRows rows={references.map((ref, index) => ({
        label: <EvidenceLink href={ref.url}>{cloud ? (index === 0 ? 'Diamond et al. (2020)' : 'Glassmeier et al. (2021)') : (index === 0 ? '案例中的论文对照表' : 'GKD 原论文')}</EvidenceLink>,
        value: cloud ? (index === 0 ? t('卫星观测到，东南大西洋一条航线附近的低云反射了更多阳光。', 'Satellite observations found brighter low clouds along a south Atlantic shipping route.')
          : t('用船只在云中留下的短暂亮带估算长期降温，可能高估效果。', 'Short-lived ship tracks can overstate the cooling expected over longer periods.'))
          : (index === 0 ? '对照代表工作，找出可能符合条件的研究。' : '学生生成回答、教师给反馈。模型配对还需到实验设置里核实。'),
      }))}/>,
    },
    {
      id: 'fx-evidence-prompts', title: t('写出证据支持的结论', 'Write a conclusion the evidence supports'),
      text: cloud ? t('引用观察结果时，写清它在多大范围、多久之内成立。', 'Cite each observation with its timescale and area.')
        : '写明哪些设置可直接比较，哪些还缺证据。',
      evidence: <Excerpt label={t('综述节选', 'Review excerpt')}>{caseSections[2].text}</Excerpt>,
    },
  ];
  const action = <Button size="sm" variant="link" className="cwb-link" render={<a href={resolveFeatureHref('#fs-topic', preview ? basePath : undefined)}/>}
    onClick={event => { if (onUseExample) { event.preventDefault(); onUseExample({ topic, reviewMode: 'deep' }); } }}>
    {t('用这个主题试写', 'Try this review topic')}<ArrowUpRight size={14} aria-hidden="true"/>
  </Button>;
  const sourceLabel = cloud ? t('WisPaper · 英文回放', 'WisPaper replay') : '切问 · 中文回放';
  return <CaseWorkbench headingId="fx-literature-title" title={caseLabel} steps={steps} kicker={t('真实案例 · ', 'Real case · ') + caseSubtitle} source={{ url: caseUrl, label: sourceLabel }} action={action}/>;
}
