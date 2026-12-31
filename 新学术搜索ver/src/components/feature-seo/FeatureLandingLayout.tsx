import React, { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeftRight, ArrowUpRight, Check, Globe2 } from 'lucide-react';
import { Button } from '../coss-ui/button';
import { Separator } from '../coss-ui/separator';
import { featureLabels, featureOrigins, featurePath, featureRoutes, navigationFeatures, navigationLabel, isQiewenHost, imageFeatureOrigin, type FramePage, type PublicFeatureRoute } from './routes';
import './wispaper-footer.css';
import { WisPaperFooterLinks } from './WisPaperFooterLinks';
import { useFeatureScope } from './FeatureSpecimenScope';
import { ResourceLinks, NavDisclosure } from './CommunityLink';

const featureNavigation: PublicFeatureRoute['feature'][] = [...navigationFeatures, 'image-to-svg'];

// Resolve public-page relative URLs inside the component gallery without using window during SSR.
export function resolveFeatureHref(href: string, basePath?: string) {
  if (!basePath) return href;
  const base = new URL(basePath, 'https://feature-preview.invalid');
  const url = new URL(href, base);
  return url.origin === base.origin ? url.pathname + url.search + url.hash : url.href;
}

// Only carry public anchors shared by both editions, never a tool transfer or a brand-specific section.
const sharedSections = new Set([
  'fs-page-title', 'fs-task', 'fs-topic', 'fs-cases', 'fs-faq', 'fs-faq-heading', 'fs-topic-closing',
  'citation-reader', 'citation-review-title', 'citation-source', 'review-structure',
  'flow-title', 'v2-cases-title', 'v2-adv-title', 'v2-compare-title', 'fx-output-title', 'fx-audience-title', 'fx-closing-title',
  'l4-proof-title', 'l4-caps-title', 'l4-after-title', 'l4-howto-title', 'lv-proof-title', 'lv-points-title', 'lv-sc-title', 'lv-after-title',
  'compare', 'svg-upload', 'svg-compare-title', 'svg-file-spec', 'examples', 'ic-title', 'how-it-works', 'steps-heading',
  'image-guide', 'source-heading', 'svg-guide-gradient',
]);

function sharedSection() {
  const id = location.hash.slice(1);
  const section = id && document.getElementById(id);
  if (!section) return '';
  return sharedSections.has(id) || section.matches('#examples .ic-card, #how-it-works [id^="svg-step-"]') ? location.hash : '';
}

export function usePlatformLink(page: FramePage) {
  const { brand, locale, feature } = page;
  const target = brand === 'qiewen' ? 'wispaper' : 'qiewen';
  const targetOrigin = target === 'wispaper' ? imageFeatureOrigin : featureOrigins.qiewen;
  const route = featureRoutes.find(r => r.brand === target && r.locale === 'zh' && r.feature === feature);
  const path = page.feature === 'examples' ? page.peerPath
    : route ? featurePath(route) + ('variant' in page && page.variant === 'v3' ? '?v=3' : '') : undefined;
  const [href, setHref] = useState<string>();
  useEffect(() => {
    if (!path) return;
    const hosted = isQiewenHost(location.hostname) || /^(www\.)?wispaper\.ai$/i.test(location.hostname);
    const base = hosted ? targetOrigin : target === 'qiewen' ? '/qiewen' : '';
    const update = () => setHref(base + path + sharedSection());
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, [path, target, targetOrigin]);
  if (!path) return null;
  const name = target === 'wispaper' ? 'WisPaper' : locale === 'zh' ? '切问学术' : 'Qiewen';
  const label = locale === 'zh' ? '切换平台：前往' + name : 'Switch platform: Go to ' + name;
  return <a className="fs-platform" href={href ?? targetOrigin + path} title={label} aria-label={label}>
    <ArrowLeftRight size={16} aria-hidden="true"/>{name}
  </a>;
}

// `still` turns off every scroll-triggered entrance on the page; hover and toggles still respond.
export function FeaturePageFrame({ page, children, still = false, languageHref }: {
  page: FramePage;
  children: ReactNode;
  still?: boolean;
  languageHref?: string;
}) {
  const { feature, brand, locale } = page;
  const { preview, basePath } = useFeatureScope();
  const zh = locale === 'zh';
  const root = page.feature === 'examples'
    ? brand === 'wispaper' ? '/' + locale + '/' : page.detail ? '../../' : '../'
    : page.feature === 'desktop' ? '/' + locale + '/' : './';
  const platform = usePlatformLink(page);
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
  const headerTools = feature === 'image-to-pptx' ? [...navigationFeatures,feature] as const : featureNavigation;
  const appHome = brand === 'qiewen' ? featureOrigins.qiewen + '/app/home' : '/app/home';
  const resourcesLabel = zh ? '资源' : 'Resources';
  const resources = <ResourceLinks locale={locale} active={feature} />;
  const toolsNav = (mobile: boolean) => <nav className="fs-nav" aria-label={zh ? '科研功能' : 'Research tools'}>
    {brand === 'wispaper' && <a href={'/' + locale + '/desktop'} aria-current={feature === 'desktop' ? 'page' : undefined}>Harness</a>}
    {headerTools.map(item => <a key={item} href={link(root + item)} aria-current={item === feature ? 'page' : undefined}>
      {item === 'image-to-pptx' ? (zh ? '图片转 PPTX' : 'Image to PPTX') : navigationLabel(item, locale, brand)}
    </a>)}
    {brand === 'wispaper' && (mobile
      ? <div className="fs-mobile-resources"><span>{resourcesLabel}</span>{resources}</div>
      : <NavDisclosure className="fs-resources" label={resourcesLabel}>
          <div className="fs-resource-links">{resources}</div>
        </NavDisclosure>
    )}
    {mobile && platform && <div className="fs-mobile-resources"><span>{zh ? '切换平台' : 'Switch platform'}</span>{platform}</div>}
  </nav>;

  return <div className={'fs-page fs-' + feature} data-brand={brand} lang={zh ? 'zh-CN' : 'en'} data-still={still || undefined}>
    <header className="fs-header" data-brand={brand}><div className="fs-header-inner">
      {brandLink}
      <div className="fs-desktop-nav">{toolsNav(false)}</div>
      <NavDisclosure className="fs-mobile-nav" label={brand === 'qiewen' ? '科研工具' : zh ? '菜单' : 'Menu'}>
        {toolsNav(true)}
      </NavDisclosure>
      <div className="fs-header-actions">
        {platform}
        {brand === 'wispaper' && <Button variant="ghost" size="sm" className="fs-language"
          render={<a href={languageHref || link('../' + (zh ? 'en' : 'zh') + '/' + feature)} hrefLang={zh ? 'en' : 'zh-CN'}/>}>
          <Globe2 size={15} aria-hidden="true"/>{zh ? 'English' : '中文'}
        </Button>}
        <a className="fs-signin" href={appHome}>{zh ? '登录' : 'Sign in'}</a>
        <a className="fs-start" href={appHome}>{zh ? '免费开始' : 'Start free'}</a>
      </div>
    </div></header>
    {preview ? <div>{children}</div> : <main>{children}</main>}
    {brand === 'wispaper' ? <footer className="fs-footer" id={preview ? undefined : 'research-resources'}>
      <div className="wp-footer-layout">
        {brandLink}
        <WisPaperFooterLinks locale={locale} root={preview ? '/' + locale + '/' : root} active={feature} />
      </div>
    </footer> : <footer className="fs-footer"><div>
      {brandLink}
      <Separator orientation="vertical" className="fs-footer-divider" aria-hidden="true"/>
      <nav className="fs-footer-features" aria-label={zh ? '全部科研功能' : 'All research tools'}>
        {featureNavigation.map(item => <a key={item} href={link(root + item)} aria-current={feature === item ? 'page' : undefined}>{featureLabels[item][locale]}</a>)}
      </nav>
      <span className="fs-footer-end">
        <a href={homeHref}>{zh ? '官网首页' : 'Home'}<ArrowUpRight size={13} aria-hidden="true"/></a>
        <a href={featureOrigins[brand] + '/privacy-policy'}>{zh ? '隐私政策' : 'Privacy policy'}</a>
      </span>
    </div></footer>}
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
