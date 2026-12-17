import React from 'react';
import { ChevronDown } from 'lucide-react';
import { collection } from '../image-share/api';
import type { Locale } from './content';

type Props = React.ComponentPropsWithoutRef<'a'> & { locale: Locale; active?: boolean };

export const CommunityLink = React.forwardRef<HTMLAnchorElement, Props>(function CommunityLink(
  { locale, active, ...props }, ref,
) {
  return <a {...props} ref={ref} href={collection(locale)} aria-current={active ? 'page' : undefined}>
    {locale === 'zh' ? '科研绘图案例' : 'Research Figure Examples'}
  </a>;
});

// Keep all navigation links available in the prerendered HTML, even without JavaScript.
export function NavDisclosure({ label, className, children }: React.PropsWithChildren<{
  label: string;
  className: string;
}>) {
  return <details className={className} onKeyDown={event => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }
  }} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
  }}>
    <summary>{label}<ChevronDown size={13} aria-hidden="true"/></summary>
    {children}
  </details>;
}
