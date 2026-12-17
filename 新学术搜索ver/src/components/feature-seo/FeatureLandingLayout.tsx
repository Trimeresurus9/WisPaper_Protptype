import React, { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Globe2 } from 'lucide-react';
import { Button } from '../coss-ui/button';
import { Separator } from '../coss-ui/separator';
import { featureLabels, canonicalFeatureOrigin, type CommunityRoute, type PublicFeatureRoute } from './routes';
import type { Feature } from './content';
import { useFeatureScope } from './FeatureSpecimenScope';
import { CommunityLink, NavDisclosure } from './CommunityLink';

const navigation: Feature[] = ['idea-discovery', 'literature-review', 'paper-review', 'nsfc-proposal'];
const wisPaperNavigation: PublicFeatureRoute['feature'][] = [...navigation, 'image-to-svg'];

// Resolve public-page relative URLs inside the component gallery without using window during SSR.
export function resolveFeatureHref(href: string, basePath?: string) {
  if (!basePath) return href;
  const base = new URL(basePath, 'https://feature-preview.invalid');
  const url = new URL(href, base);
  return url.origin === base.origin ? url.pathname + url.search + url.hash : url.href;
}

// `still` turns off every scroll-triggered entrance on the page; hover and toggles still respond.
export function FeaturePageFrame({ page, children, still = false, languageHref }: {
  page: PublicFeatureRoute | CommunityRoute;
  children: ReactNode;
  still?: boolean;
  languageHref?: string;
}) {
  const { feature, brand, locale } = page;
  const { preview, basePath } = useFeatureScope();
  const zh = locale === 'zh';
  const root = feature === 'examples' ? '/' + locale + '/' : './';
  const [home, setHome] = useState(root + 'home');

  useEffect(() => {
    const publicSite = /^(www\.)?wispaper\.ai$/i.test(window.location.hostname);
    setHome(brand === 'wispaper' && !publicSite ? '/landing?lang=' + locale : root + 'home');
  }, [brand, locale, root]);

  const link = (href: string) => resolveFeatureHref(href, preview ? basePath : undefined);
  const homeHref = preview ? link('./home') : home;
  const brandLink = <a href={homeHref} className="fs-brand">
    <img src={'/feature-seo/' + brand + '.webp'} alt=""/>
    <span>{brand === 'wispaper' ? 'WisPaper' : '切问学术'}</span>
  </a>;
  const headerTools = feature === 'image-to-pptx' ? [...navigation,feature] as const
    : brand === 'wispaper' ? wisPaperNavigation : navigation;
  const resourcesLabel = zh ? '资源' : 'Resources';
  const examples = <CommunityLink locale={locale} active={feature === 'examples'} />;
  const toolsNav = (mobile: boolean) => <nav className="fs-nav" aria-label={zh ? '科研功能' : 'Research tools'}>
    {headerTools.map(item => <a key={item} href={link(root + item)} aria-current={item === feature ? 'page' : undefined}>
      {item === 'image-to-pptx' ? (zh ? '图片转 PPTX' : 'Image to PPTX') : featureLabels[item][locale]}
    </a>)}
    {brand === 'wispaper' && (mobile
      ? <div className="fs-mobile-resources"><span>{resourcesLabel}</span>{examples}</div>
      : <NavDisclosure className="fs-resources" label={resourcesLabel}>
          <div className="fs-resource-links">{examples}</div>
        </NavDisclosure>
    )}
  </nav>;

  return <div className={'fs-page fs-' + feature} lang={zh ? 'zh-CN' : 'en'} data-still={still || undefined}>
    <header className="fs-header" data-brand={brand}><div className="fs-header-inner">
      {brandLink}
      <div className="fs-desktop-nav">{toolsNav(false)}</div>
      <NavDisclosure className="fs-mobile-nav" label={brand === 'qiewen' ? '科研工具' : zh ? '菜单' : 'Menu'}>
        {toolsNav(true)}
      </NavDisclosure>
      <div className="fs-header-actions">
        {brand === 'wispaper' && <Button variant="ghost" size="sm" className="fs-language"
          render={<a href={languageHref || link('../' + (zh ? 'en' : 'zh') + '/' + feature)} hrefLang={zh ? 'en' : 'zh-CN'}/>}>
          <Globe2 size={15} aria-hidden="true"/>{zh ? 'English' : '中文'}
        </Button>}
        <a className="fs-signin" href="/app/home">{zh ? '登录' : 'Sign in'}</a>
        <a className="fs-start" href="/app/home">{zh ? '免费开始' : 'Start free'}</a>
      </div>
    </div></header>
    {preview ? <div>{children}</div> : <main>{children}</main>}
    <footer className="fs-footer"><div>
      {brandLink}
      <Separator orientation="vertical" className="fs-footer-divider" aria-hidden="true"/>
      <nav className="fs-footer-features" aria-label={zh ? '全部科研功能' : 'All research tools'}>
        {navigation.map(item => <a key={item} href={link(root + item)}>{featureLabels[item][locale]}</a>)}
        {brand === 'wispaper' && <>
          <a href={link(root + 'image-to-svg')} aria-current={feature === 'image-to-svg' ? 'page' : undefined}>{featureLabels['image-to-svg'][locale]}</a>
          <a href="/app/tools/png-to-pptx">{zh ? '图片转 PPTX' : 'Image to PPTX'}</a>
          <CommunityLink locale={locale} />
        </>}
      </nav>
      <span className="fs-footer-end">
        <a href={homeHref}>{zh ? '官网首页' : 'Home'}<ArrowUpRight size={13} aria-hidden="true"/></a>
        <a href={canonicalFeatureOrigin(page) + '/privacy-policy'}>{zh ? '隐私政策' : 'Privacy policy'}</a>
      </span>
    </div></footer>
  </div>;
}

type HeroProps = { title: string; form: ReactNode; eyebrow?: string; subtitle?: string; trust?: string[]; media?: ReactNode };

export function FeatureHero({ title, form, eyebrow, subtitle, trust, media }: HeroProps) {
  const { id, preview } = useFeatureScope();
  const Heading = preview ? 'h3' : 'h1';
  return <section className="fs-hero" data-specimen={preview || undefined} aria-labelledby={id('fs-page-title')}>
    <div className="fs-hero-glow" aria-hidden="true"/>
    <div className="fs-hero-inner">
      {eyebrow && <span className="fs-eyebrow">{eyebrow}</span>}
      <Heading id={id('fs-page-title')} className="fs-title">{title}</Heading>
      {subtitle && <p className="fs-subtitle">{subtitle}</p>}
      {form}
      {!!trust?.length && <ul className="fs-trust">{trust.map(item =>
        <li key={item}><Check size={14} strokeWidth={2.4} aria-hidden="true"/>{item}</li>)}</ul>}
    </div>
    {media && <div className="fs-hero-media">{media}</div>}
  </section>;
}
