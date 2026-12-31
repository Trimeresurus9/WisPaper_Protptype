import React from 'react';
import { ChevronDown } from 'lucide-react';
import { collection } from '../image-share/api';
import type { Locale } from './content';
import { academicResources } from './academicResources';

export function ResourceLinks({ locale, active, className }: {
  locale: Locale; active?: string; className?: string;
}) {
  return <>{academicResources(locale).map(({ slug, label, href, published }) =>
    <a key={slug} href={href} className={className} aria-current={slug === active ? 'page' : undefined}
      target={published ? '_blank' : undefined} rel={published ? 'noopener noreferrer' : undefined}>{label}</a>
  )}</>;
}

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
  label: React.ReactNode;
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
