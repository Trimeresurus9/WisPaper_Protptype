import React from 'react';
import type { Brand, Locale } from './content';
import CaseWorkbench, { EvidenceLink, EvidenceRows } from './CaseWorkbench';

export default function ProposalWalkthrough({ brand, locale }: { brand: Brand; locale: Locale }) {
  const t = (zh: string, en: string) => locale === 'zh' ? zh : en;
  const qiewen = brand === 'qiewen';
  const educationProject = qiewen
    ? { url: 'https://qiewenpaper.com/app/agent/ea004b93-b949-40ad-bd80-54168385b2a5', label: '教育课题参考 · 中学综合实践课', plan: '计划在至少三所中学开展准实验，比较课程实施后的变化。' }
    : { url: 'https://www.wispaper.ai/app/agent/6d35a223-2ee2-42c6-bddd-5a58852d63b5', label: t('区、市级教育课题参考 · PRISM（英文）', 'Related district or municipal education project · PRISM'), plan: t('把教学干预与评估方式配成一组，说明怎样观察学生的变化。', 'The project pairs a teaching intervention with a plan for assessing changes in students.') };
  const steps = [
    {
      id: 'proposal-section-0', title: t('用相关论文写清立项依据', 'Build the rationale from the literature'),
      text: t('用最相关论文的图表支撑判断，写出尚未解决的问题。', 'Support claims with key papers, then name the open question.'),
      evidence: <EvidenceRows rows={[
        { label: t('已有发现', 'Published finding'), value: t('记录研究对象和结论适用的条件。', 'Record what was studied and the conditions the result applies to.') },
        { label: t('待解问题', 'Open question'), value: t('写明你的研究还需要解释什么。', 'State the observation your project still needs to explain.') },
      ]}/>,
    },
    {
      id: 'proposal-section-1', title: t('把检验办法写进研究内容', 'Set out how you will test the idea'),
      text: t('每个问题写明比较对象、观测指标和数据来源。', 'For each question, name the comparison, measure and data source.'),
      evidence: <div className="cwb-education"><EvidenceLink href={educationProject.url}>{educationProject.label}</EvidenceLink><p>{educationProject.plan}</p></div>,
    },
    {
      id: 'proposal-section-2', title: t('用前期记录说明研究基础', 'Document the work already done'),
      text: t('前期结果注明出处和分工，待采数据放进研究计划。', 'Source each result and contribution; planned data goes in the plan.'),
      evidence: <EvidenceRows rows={[
        { label: t('已完成', 'Completed work'), value: t('原始记录、已有图表或发表成果。', 'Original records, figures or published results.') },
        { label: t('待落实', 'Still to confirm'), value: t('样本来源、设备使用和合作安排。', 'Access to samples, equipment and collaborators.') },
      ]}/>,
    },
  ];
  return <CaseWorkbench headingId="proposal-walkthrough-title" kicker={t('写作指引 · 国自然申请书', 'Writing guide · NSFC proposal')} title={t('一份申请书的材料，怎样分到各章？', 'Where do your materials belong in an NSFC proposal?')} steps={steps}/>;
}
