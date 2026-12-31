import React from 'react';
import { getContent, type Brand, type Locale } from './content';
import { featureLabels, featureOrigins, featureSlugs } from './routes';
import { sourceSlugs, type Source, type SourceRoute } from './sourceRoutes';
import { NavDisclosure, ResourceLinks } from './CommunityLink';
import { WisPaperFooterLinks } from './WisPaperFooterLinks';
import footerStyles from './wispaper-footer.css?inline';

const labels: Record<Source, [string, string]> = {
  search: ['学术搜索', 'Scholar Search'],
  survey: ['综述案例', 'Survey examples'],
  guide: ['选题教程', 'Research topic guide'],
};
const featureFor = { search: 'literature-review', survey: 'literature-review', guide: 'idea-discovery' } as const;
const sourceStyles = `
*{box-sizing:border-box}body{margin:0;background:#f6f9fb;color:#192a37}
.source-page{min-height:100vh;font-family:Geist,Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif;line-height:1.65;font-size:16px}
.source-page a{color:#155e72;text-underline-offset:.2em}.source-page a:focus-visible{outline:2px solid #126980;outline-offset:4px}
.source-head,.source-content{width:min(100% - 40px,760px);margin:0 auto}
.source-head{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:70px;border-bottom:1px solid #d4dfe5}
.source-head nav{display:flex;align-items:center;gap:22px}
.source-resources{position:relative}
.source-resources summary{display:flex;align-items:center;gap:4px;cursor:pointer;list-style:none;min-height:40px;color:#155e72}
.source-resources summary::-webkit-details-marker{display:none}
.source-resources[open] summary svg{transform:rotate(180deg)}
.source-resources div{position:absolute;left:50%;transform:translateX(-50%);top:100%;width:max-content;padding:6px;border:1px solid #e5e7eb;border-radius:12px;background:white;box-shadow:0 10px 24px rgb(20 40 61 / 10%)}
.source-resources a{display:block;padding:10px 12px;border-radius:8px;font-size:14px;text-decoration:none}
.source-resources a:hover{background:#edf5ff}
.source-page .source-brand{display:inline-flex;align-items:center;gap:9px;font-size:19px;font-weight:700;color:#162d39;text-decoration:none}
.source-brand img{border-radius:8px;width:30px;height:30px}
.source-content{padding:54px 0 70px}.source-content h1{font-size:clamp(32px,5vw,48px);line-height:1.18;letter-spacing:-.035em;margin:0 0 22px}
.source-content h2{font-size:21px;line-height:1.4;margin:32px 0 8px}.source-content p{margin:0 0 16px}.source-content .source-meta{font-size:14px;color:#48626e}
.source-content .source-cta{display:inline-flex;align-items:center;gap:12px;font-weight:650;text-decoration:none;background:#184b5a;color:white;padding:10px 20px;border-radius:9px}
.source-content aside{margin-top:34px;padding-top:20px;border-top:1px solid #d4dfe5}.source-content aside h2{margin-top:0}
.source-content ul{padding-left:22px}.source-content li+li{margin-top:8px}
@media(max-width:600px){.source-content{padding-top:36px}.source-page{font-size:15px}}
@media(max-width:660px){.source-head:has(nav){flex-wrap:wrap;gap:8px;padding-block:12px}.source-head nav{width:100%;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-size:14px}}
@media(max-width:450px){.source-head:lang(en) nav{display:grid;grid-template-columns:1fr 1fr}.source-head:lang(en) .source-resources div{left:0;transform:none}}
`;

export function sourceName(source: Source, locale: Locale) { return labels[source][locale === 'zh' ? 0 : 1]; }

function Frame({ brand, locale, homeHref, isHome, children }: React.PropsWithChildren<{ brand: Brand; locale: Locale; homeHref: string; isHome?: boolean }>) {
  const name = brand === 'qiewen' ? '切问学术' : 'WisPaper';
  const official = <a href={featureOrigins[brand] + '/' + locale + '/home'}>{locale === 'zh' ? '官网首页' : 'Official site'} ↗</a>;
  return <div className="source-page">
    <style dangerouslySetInnerHTML={{ __html: brand === 'wispaper' ? sourceStyles + footerStyles : sourceStyles }}/>
    <header className="source-head"><a className="source-brand" href={homeHref}><img src={'/feature-seo/' + brand + '.webp'} alt=""/>{name}</a>
      {brand === 'wispaper' ? <nav>
        <a href={isHome ? './desktop' : '/' + locale + '/desktop'} aria-label="WisPaper Harness">Harness</a>
        <a href={'/' + locale + '/literature-review'}>{featureLabels['literature-review'][locale]}</a>
        <NavDisclosure className="source-resources" label={locale === 'zh' ? '资源' : 'Resources'}>
          <div><ResourceLinks locale={locale} /></div>
        </NavDisclosure>
        {official}
      </nav> : official}
    </header>
    <main className="source-content">{children}</main>
    {brand === 'wispaper' && <footer className="wp-footer-layout" id="research-resources">
      <WisPaperFooterLinks locale={locale} />
    </footer>}
  </div>;
}

export function SourceMarketHome({ brand, locale }: { brand: Brand; locale: Locale }) {
  const zh = locale === 'zh';
  return <Frame brand={brand} locale={locale} homeHref="./home" isHome>
    <h1>{zh ? '科研工具与资源' : 'Research tools and resources'}</h1>
    <h2>{zh ? '科研工具' : 'Research tools'}</h2>
    <ul>
      {brand === 'wispaper' && <li><a href="./desktop">WisPaper Harness</a></li>}
      {featureSlugs.map(feature => <li key={feature}><a href={'./' + feature}>{featureLabels[feature][locale]}</a></li>)}
      <li><a href="./image-to-svg">{featureLabels['image-to-svg'][locale]}</a></li>
    </ul>
    <h2>{zh ? '研究资源' : 'Research resources'}</h2>
    <ul>{(Object.keys(labels) as Source[]).map(source => <li key={source}><a href={'./' + sourceSlugs[source]}>{sourceName(source,locale)}</a></li>)}</ul>
    <aside>
      <p><a href="/feature-components.html">{zh ? '科研落地页组件库' : 'Feature page component library (中文)'}</a></p>
      {brand === 'wispaper' && <a href={'../' + (zh ? 'en' : 'zh') + '/home'}>{zh ? 'English' : '中文'}</a>}
    </aside>
  </Frame>;
}

export function SourcePage(route: SourceRoute) {
  const { source, brand, locale } = route;
  const zh = locale === 'zh';
  const feature = featureFor[source];
  const example = getContent(feature,brand,locale);
  const official = featureOrigins[brand] + '/' + locale;
  const featureHref = (source === 'guide' ? '../' : './') + feature;
  let title: string, intro: string, reading: { title: string; text: string }[], origin: string, originLabel: string, next: string;
  if (source === 'search') {
    title = zh ? '学术搜索' : 'Scholar Search';
    intro = zh ? '先写清要回答的问题，再到原论文里核对研究对象、方法和结论。' : 'Define the question, then check the population, methods and findings in the original papers.';
    reading = example.caseSections.slice(0,2).map((section,i) => ({
      title: example.references[i].label, text: section.text,
    }));
    origin = official + '/scholar-search';
    originLabel = zh ? '进入官网学术搜索' : 'Open Scholar Search on the official site';
    next = zh ? '找到几篇论文后，可以用综述比较它们研究了什么、结论是否一致，再沿着引用读原文。' : 'Once you have a few papers, use a review to compare what they studied and where their findings agree. Follow the citations to read the originals.';
  } else if (source === 'survey') {
    title = example.caseLabel;
    intro = example.caseSubtitle;
    reading = example.fullCase;
    origin = example.caseUrl;
    originLabel = brand === 'qiewen' ? '查看切问中文回放' : zh ? '查看 WisPaper 英文回放' : 'View the WisPaper replay';
    next = zh ? '有自己的研究主题？设定文献范围、篇幅和阅读重点，生成一篇带引用的综述。' : 'Bring your own topic, coverage period, and reading priorities to generate a cited literature review.';
  } else {
    title = zh ? '怎样把研究兴趣收窄为一个选题？' : 'How do you narrow an interest into a research topic?';
    intro = zh ? '先写下一个可观察的现象，再对照相关研究，把手头能验证的部分单独提出来。' : 'Start with an observation, check related work, and isolate a question your available evidence can test.';
    reading = example.fullCase;
    origin = example.caseUrl;
    originLabel = brand === 'qiewen' ? '查看切问中文选题回放' : zh ? '查看 WisPaper 英文选题回放' : 'View the WisPaper idea discovery replay';
    next = zh ? '把你的研究方向、可用数据或一篇参考论文带进灵感发现，继续推敲具体问题。' : 'Bring a research interest, a dataset, or a paper to Idea Discovery and develop your own question.';
  }
  return <Frame brand={brand} locale={locale} homeHref={(source === 'guide' ? '../' : './') + 'home'}>
    <h1>{title}</h1><p>{intro}</p>
    {reading.map((section,i) => <section key={section.title}><h2>{source === 'search' ? <a href={example.references[i].url}>{section.title}</a> : section.title}</h2><p>{section.text}</p></section>)}
    <p><a href={origin}>{originLabel} ↗</a></p>
    {source === 'survey' && <p><a href={official + '/survey'}>{zh ? '浏览官网 Survey 目录' : 'Browse the official Survey collection'} ↗</a></p>}
    <aside><h2>{example.name}</h2><p>{next}</p><a className="source-cta" href={featureHref}>{feature === 'literature-review' ? (zh ? '用我的主题生成综述' : 'Create a review on my topic') : example.cta} →</a></aside>
  </Frame>;
}
