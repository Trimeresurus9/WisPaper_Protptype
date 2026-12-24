import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { Locale } from '../feature-seo/content';

const names = {
  overview: { zh: '团队成果溯源', en: 'Research lineage' },
  added: { zh: '提交成果', en: 'Sharing a result' },
  paper: { zh: '核查依据', en: 'Checking the evidence' },
  handoff: { zh: '版本交接', en: 'Version handoff' },
  memory: { zh: '研究记忆', en: 'Research memory' },
};

export function ResearchPlaceholder({ asset, locale }: { asset: keyof typeof names; locale: Locale }) {
  const name = names[asset][locale];
  return <div className="desk-placeholder" data-asset={asset} role="img"
    aria-label={name + (locale === 'zh' ? '占位图' : ' screenshot placeholder')}>
    <ImageIcon aria-hidden="true" strokeWidth={1.25}/>
    <span>{name}</span>
  </div>;
}
