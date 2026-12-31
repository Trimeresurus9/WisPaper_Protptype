import React from 'react';
import { imageFeatureOrigin, type FeatureLocale } from './routes';
import { academicResources } from './academicResources';

type Item = [zh: string, en: string, href?: string];
type Group = { zh: string; en: string; items: Item[] };

function footerGroups(locale: FeatureLocale, root: string): Group[] {
  const site = imageFeatureOrigin;
  const published = site + '/' + locale;
  const landing = '/landing?lang=' + locale;
  return [
    { zh: '产品功能', en: 'Product', items: [
      ['学术 Agent', 'AI Research Agent', landing + '#agent'],
      ['Harness', 'Harness', '/' + locale + '/desktop'],
      ['文献检索', 'Scholar Search', root + 'scholar-search'],
      ['灵感发现', 'Idea Discovery', root + 'idea-discovery'],
      ['文献综述', 'Literature Review', root + 'literature-review'],
      ['同行评审', 'Peer Review', root + 'paper-review'],
      ['论文追踪', 'Research Feeds', landing + '#ai-feeds'],
      ['我的文献库', 'My Library', '/app/library'],
      ['文献问答', 'Library Q&A', '/app/ask'],
      ['会员与定价', 'Pricing', landing + '#pricing'],
    ] },
    { zh: '科研工具', en: 'Tools', items: [
      ['引用核验', 'Citation Checker', site + '/agents/true-cite'],
      ['图片转 SVG', 'Image to SVG', root + 'image-to-svg'],
      ['插图转 PPT', 'Figure to PPT', root + 'image-to-pptx'],
      ['全部工具', 'All Tools', '/app/tools?lang=' + locale],
    ] },
    { zh: '应用场景', en: 'Use Cases', items: [
      ['找研究空白', 'Find Research Gaps', published + '/learn/how-to-find-a-research-gap-in-a-literature-review'],
      ['检索策略', 'Plan a Search', published + '/learn/how-to-build-a-search-plan-from-a-research-proposal-paragraph'],
      ['撰写综述', 'Write a Review', published + '/learn/write-literature-review-faster'],
      ['准备组会', 'Journal Club', published + '/learn/journal-club-with-ai'],
      ['回复审稿人', 'Reply to Reviewers', published + '/learn/peer-review-response-guide-comments-evidence-and-revision'],
    ] },
    { zh: '学术资源', en: 'Resources',
      items: academicResources(locale).map(({ zh, en, href }) => [zh, en, href]),
    },
    { zh: '工具对比', en: 'Compare', items: [
      ['对比 ChatGPT', 'vs ChatGPT'],
      ['对比 Elicit', 'vs Elicit'],
      ['对比 SciSpace', 'vs SciSpace'],
      ['Elicit 替代方案', 'Elicit Alternatives', published + '/learn/elicit-alternatives'],
      ['SciSpace 替代方案', 'SciSpace Alternatives', published + '/learn/scispace-alternatives'],
      ['全部对比', 'All Comparisons'],
    ] },
    { zh: '下载与使用', en: 'Apps', items: [
      ['网页版', 'Web App', '/app/agent'],
      ['桌面端下载', 'Desktop App', published + '/download'],
      ['插件安装', 'Extension Guide', published + '/browser-extension/install'],
    ] },
    { zh: '关于我们', en: 'Company', items: [
      ['公司简介', 'About Us'],
      ['联系我们', 'Contact Us', 'mailto:support@atominfinite.ai'],
      ['Discord', 'Discord', 'https://discord.gg/PAb8XAzW8k'],
      ['LinkedIn', 'LinkedIn', 'https://www.linkedin.com/in/wispaper-hq-45b863380/'],
      ['服务条款', 'Terms of Service', site + '/terms-of-service'],
      ['隐私政策', 'Privacy Policy', site + '/privacy-policy'],
    ] },
  ];
}

export function WisPaperFooterLinks({ locale, root = '/' + locale + '/', active }: {
  locale: FeatureLocale; root?: string; active?: string;
}) {
  const zh = locale === 'zh';
  return <nav className="wp-footer-links" lang={locale} aria-label={zh ? '页脚导航' : 'Footer navigation'}>
    {footerGroups(locale, root).map(group => (
      <section key={group.en}>
        <h2>{group[locale]}</h2>
        <ul>{group.items.map(([cn, en, href]) => {
          const label = zh ? cn : en;
          // The marketing demo reads its page key from the fragment at startup.
          const newTab = href?.startsWith('/landing?') || href?.startsWith('https:');
          return <li key={en}>{href
            ? <a href={href} aria-current={active && href === root + active ? 'page' : undefined}
                target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}>{label}</a>
            : <span>{label}</span>}
          </li>;
        })}</ul>
      </section>
    ))}
  </nav>;
}
