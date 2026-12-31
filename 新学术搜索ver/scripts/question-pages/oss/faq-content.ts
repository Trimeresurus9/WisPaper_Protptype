import { micromark } from 'micromark';
import { parseFragment, serialize, type DefaultTreeAdapterMap } from 'parse5';
import zh from '../directory/zh-faq.json' with { type: 'json' };
import en from '../directory/en-faq.json' with { type: 'json' };

type Review = {
  title: string; intro: string; tags: string[];
  fullTextGuide?: boolean; body?: string;
  prefix?: string; edits?: { from: string; to: string }[];
};

const approved: Record<string, Record<string, Review>> = { zh: zh.articles, en: en.articles };
const formatting = new Set('p strong b em i h2 h3 h4 ul ol li br hr code pre blockquote table thead tbody tr td th'.split(' '));
const internal = /^https:\/\/wispaper\.ai\/(?:(?:zh|en)\/(?:scholar-search|feeds-landing)|app\/(?:agents\/idea-discovery|scholar-qa|library|paperclaw)|agents\/true-cite)$/;

// Markdown is not trusted HTML. Only structured text and known product links
// survive, including after applying the reviewed paragraph substitutions.
function safeBody(html: string) {
  const tree = parseFragment(html);
  function clean(node: DefaultTreeAdapterMap['parentNode']) {
    for (const child of node.childNodes) {
      if (!('tagName' in child)) continue;
      const href = child.attrs.find(a => a.name === 'href')?.value;
      child.attrs = [];
      if (child.tagName === 'a' && href && internal.test(href)) {
        child.attrs.push({ name: 'href', value: href });
      } else if (!formatting.has(child.tagName)) {
        child.tagName = child.nodeName = 'span';
      }
      clean(child);
    }
  }
  clean(tree);
  return serialize(tree);
}

export function faqContent(locale: 'en' | 'zh', slug: string, content: string) {
  const review = Object.hasOwn(approved[locale], slug) ? approved[locale][slug] : undefined;
  let body = micromark(content).replace(/<(\/?)h3>/g, '<$1h2>').replaceAll('https://www.wispaper.ai/', 'https://wispaper.ai/');
  if (!review) {
    const html = safeBody(body);
    // The mobile template places the reading action after the first paragraph.
    // Never discard formatting or links in an opening that is not plain text.
    const first = parseFragment(html).childNodes[0];
    if (first && 'tagName' in first && first.tagName === 'p' && first.childNodes.length === 1) {
      const line = first.childNodes[0];
      if ('value' in line) return { intro: line.value, body: html.slice(html.indexOf('</p>') + 4).trim() };
    }
    return { body: html };
  }

  // Keep edited introductions and only the paragraphs that needed corrections.
  // Fail closed on source drift rather than restoring stale instructions.
  const { title, intro, tags, edits, prefix, fullTextGuide } = review;
  if (fullTextGuide) return { title, intro, tags, body: null };
  if (review.body) return { title, intro, tags, body: safeBody(review.body) };
  if (!body.startsWith('<p>') || !edits?.length) throw new Error('FAQ introduction needs review');
  body = body.slice(body.indexOf('</p>') + 4).trim();
  for (const { from, to } of edits) {
    if (body.split(from).length !== 2) throw new Error('FAQ edit no longer matches exactly once');
    body = body.replace(from, () => to);
  }
  return { title, intro, tags, body: safeBody(prefix ? prefix + '\n' + body : body) };
}
