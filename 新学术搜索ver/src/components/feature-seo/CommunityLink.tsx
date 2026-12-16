import React from 'react';
import { collection } from '../image-share/api';
import type { Locale } from './content';

type Props = {
  locale: Locale;
  active?: boolean;
  className?: string;
};

export function CommunityLink({ locale, active, className }: Props) {
  return <a href={collection(locale)} aria-current={active ? 'page' : undefined} className={className}>
    {locale === 'zh' ? '社区案例' : 'Community examples'}
  </a>;
}
