import React from 'react';
import { getContent, type Brand, type Locale } from './content';
import CaseWorkbench, { EvidenceRows, Excerpt, StepPhoto } from './CaseWorkbench';

export default function IdeaWalkthrough({ brand, locale }: { brand: Brand; locale: Locale }) {
  const { caseSections: [start, question], caseLabel, caseUrl, caseSubtitle } = getContent('idea-discovery', brand, locale);
  const zh = locale === 'zh';
  const industrial = brand === 'qiewen';
  const steps = [
    {
      id: 'idea-branch-0', title: zh ? '从观察到的现象开始' : 'Start with an observation',
      text: start.text, evidence: <StepPhoto name={industrial ? 'industrial' : 'hydrangea'}/>,
    },
    {
      id: 'idea-branch-1', title: zh ? '把方向收窄成一个问题' : 'Narrow it to a question',
      text: industrial ? '先聚焦最容易认错的故障，再决定处理哪部分信号。'
        : zh ? '把“起初多蓝”和“蓝多久”分开，分别测量。'
        : 'Separate how blue it starts from how long it stays blue.',
      evidence: <Excerpt label={question.label}>{question.text}</Excerpt>,
    },
    {
      id: 'idea-branch-2', title: zh ? '用手头的条件设计一次比较' : 'Design a first comparison',
      text: industrial ? '用同一批现场记录，比较处理前后的识别结果。'
        : zh ? '酸碱度相同的两组溶液，用光谱仪记录初始颜色和褪色速度。'
        : 'Two solutions at the same acidity; track starting colour and fading.',
      evidence: <EvidenceRows rows={industrial ? [
        { label: '处理前', value: '直接使用原始振动信号' },
        { label: '处理后', value: '根据设备参数校正转速影响，再分开重叠的信号' },
      ] : zh ? [
        { label: '第一组', value: '色素和铝' },
        { label: '第二组', value: '相同的色素和铝，加一种辅助色素' },
      ] : [
        { label: 'First solution', value: 'Pigment and aluminium' },
        { label: 'Second solution', value: 'The same ingredients, plus a copigment' },
      ]}/>,
    },
  ];
  const sourceLabel = industrial ? '切问 · 中文回放' : zh ? 'WisPaper · 英文回放' : 'WisPaper replay';
  return <CaseWorkbench headingId="idea-dialogue-title" title={caseLabel} steps={steps} kicker={(zh ? '真实案例 · ' : 'Real case · ') + caseSubtitle} source={{ url: caseUrl, label: sourceLabel }}/>;
}
