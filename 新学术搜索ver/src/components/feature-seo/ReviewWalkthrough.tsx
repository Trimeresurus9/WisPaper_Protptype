import React from 'react';
import { getContent, type Brand, type Locale } from './content';
import CaseWorkbench, { EvidenceLink, EvidenceRows, Excerpt } from './CaseWorkbench';

export default function ReviewWalkthrough({ brand, locale }: { brand: Brand; locale: Locale }) {
  const t = (zh: string, en: string) => locale === 'zh' ? zh : en;
  const { caseLabel, caseUrl, caseSections, references, caseSubtitle } = getContent('paper-review', brand, locale);
  const windows = [
    { model: t('线性模型', 'Linear models'), size: 336 },
    { model: t('Transformer 模型', 'Transformers'), size: 96 },
  ];
  const steps = [
    {
      id: 'review-finding-0', title: t('回到稿件核对实验条件', 'Check the experimental conditions'),
      text: t('附录 B.2 写明：两组模型预测前看到的历史长度不同。', 'Appendix B.2: the two groups saw different amounts of history.'),
      evidence: <div className="cwb-windows"><dl>{windows.map(window => <div key={window.model}>
        <dt>{window.model}</dt><dd><strong>{window.size}</strong> {t('个时间点', 'time steps')}
          <span className="cwb-bar" aria-hidden="true"><i style={{ width: (window.size / 336) * 100 + '%' }}/></span>
        </dd>
      </div>)}</dl><EvidenceLink href={references[0].url}>{t('原论文 · 附录 B.2', 'Original paper · Appendix B.2')}</EvidenceLink></div>,
    },
    {
      id: 'review-finding-1', title: t('判断这条评审意见是否成立', 'Check what the comment can claim'),
      text: t('复核发现，另两张表的数据不足以说明 DLinear 更好。', 'On a second check, two other tables could not show DLinear was better.'),
      evidence: <EvidenceRows rows={[
        { label: t('输入长度', 'Input length'), value: t('其中一张表没有注明模型看了多少历史数据。', 'One table omits the length of the input history.') },
        { label: t('比较对象', 'Model identity'), value: t('表中用的是另一种线性模型 Linear。', 'The comparison uses a different linear model, called Linear.') },
      ]}/>,
    },
    {
      id: 'review-finding-2', title: t('给作者一项可操作的修改', 'Suggest a concrete revision'),
      text: t('先找已有的同条件结果，缺哪组再补哪组。', 'Use matching runs you already have; run only the missing ones.'),
      evidence: <Excerpt label={t('修改建议', 'Suggested revision')}>{caseSections[2].text}</Excerpt>,
    },
  ];
  return <CaseWorkbench headingId="review-walkthrough-title" title={caseLabel} steps={steps} kicker={t('真实案例 · ', 'Real case · ') + caseSubtitle}
    // 切问 has no Chinese review replay yet, so its page names the language without the sister brand.
    source={{ url: caseUrl, label: brand === 'qiewen' ? '英文原始回放' : t('WisPaper · 英文回放', 'WisPaper replay') }}/>;
}
