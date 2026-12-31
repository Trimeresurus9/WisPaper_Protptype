import { parse } from 'parse5';
import { attribute, text, find, type Node } from '../nodes';

export const tabs = {
  summary: { zh: '总结', en: 'Summary' }, problem: { zh: '问题', en: 'Problem' },
  method: { zh: '方法', en: 'Method' }, results: { zh: '结果', en: 'Results' },
  takeaways: { zh: '要点', en: 'Takeaways' }, abstract: { zh: '摘要', en: 'Abstract' },
};
export type TabKey = keyof typeof tabs;
export type Block = string | { tag: string; children: Block[]; id?: string; href?: string; src?: string; alt?: string };
export type Post = {
  slug: string; title: string; paper: string; body: Block[];
  chapters: { id: string; title: string; sub: boolean }[];
  panels: { key: TabKey; value: string }[];
  examples: string[];
};

// The public page renders only the selected tab. Read the other visible tab
// values as JSON, never by evaluating the site's inline JavaScript.
function readTabs(source: string, slug: string) {
  const chunks = source.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/g);
  const data = Array.from(chunks, m => JSON.parse(m[1])[1]).join('');
  const record = /"content":(\{"summary_id":[\s\S]*?\}),"inSeoPage"/.exec(data);
  if (!record) return null;
  const post = JSON.parse(record[1]);
  if (post.slug + '/' + post.lang !== slug || !post.summary) return null;

  // Long text records use a hexadecimal UTF-8 byte count.
  function resolve(value: unknown): string {
    if (typeof value !== 'string') return '';
    if (!/^\$[a-f\d]+$/.test(value)) return value;
    const match = new RegExp('(?:^|\\n)' + value.slice(1) + ':T([a-f\\d]+),').exec(data);
    if (!match) return '';
    const bytes = Buffer.from(data.slice(match.index + match[0].length));
    return bytes.subarray(0, parseInt(match[1], 16)).toString();
  }
  const panels = (Object.keys(tabs) as TabKey[]).map(key => ({ key, value: resolve(post.summary[key]) })).filter(p => p.value);
  const questions = post.summary.suggested_questions;
  return { panels, examples: Array.isArray(questions) ? questions.map(resolve).filter(Boolean) : [] };
}

// Preserve the readable tree, not upstream HTML, styles, scripts, forms or
// event handlers. IDs are generated locally and only known publications link out.
const allowed = new Set('p h2 h3 h4 ol ul li strong em i b br hr blockquote pre code sub sup table thead tbody tr th td'.split(' '));
const imageURL = /^https:\/\/cdn\.atominnolab\.com\/wisdoc\/(?:images|jobs)\/[\da-f-]+\/page_\d+_block_\d+\.png$/;
const paperURL = /^https:\/\/(?:arxiv\.org\/(?:abs|pdf)\/|doi\.org\/10\.|github\.com\/jiayuww\/SkillOrchestra$|wispaper\.ai\/(?:en|zh)\/)/;

export function readPost(source: string, slug: string): Post | null {
  const article = parse(source);
  const title = text(find(article, 'blog_blog-title')[0]);
  const paper = text(find(article, 'blog_origin-title')[0]);
  const [body] = find(article, 'blog_blog-markdown');
  const content = readTabs(source, slug);
  if (!title || !paper || !body || !content) return null;
  const chapters: Post['chapters'] = [];

  function blocks(node: Node): Block[] {
    if ('value' in node) {
      // The public renderer leaves some inline Markdown emphasis unparsed.
      return node.value.split(/\*\*([^*\n]+)\*\*/).map((part, i) =>
        i % 2 ? { tag: 'strong', children: [part] } : part);
    }
    if (!('tagName' in node)) return [];
    const tag = node.tagName;
    if (tag === 'img') {
      const src = attribute(node, 'src');
      const alt = attribute(node, 'alt');
      return imageURL.test(src) ? [{ tag, src, alt, children: [] }] : [alt];
    }
    if (tag === 'a') {
      const href = attribute(node, 'href');
      const children = node.childNodes.flatMap(blocks);
      return paperURL.test(href) ? [{ tag, href, children }] : children;
    }
    if (tag === 'span' || tag === 'div') return node.childNodes.flatMap(blocks);
    if (!allowed.has(tag)) return [];
    const children = node.childNodes.flatMap(blocks);
    if (tag === 'h2' || tag === 'h3') {
      const id = 'section-' + (chapters.length + 1);
      chapters.push({ id, title: text(node), sub: tag === 'h3' });
      return [{ tag, id, children }];
    }
    if (tag === 'p' && typeof children[0] === 'object' && children[0].tag === 'img') {
      const [image, ...caption] = children;
      return [{ tag: 'figure', children: caption.length ? [image, { tag: 'figcaption', children: caption }] : [image] }];
    }
    return [{ tag, children }];
  }
  return { slug, title, paper, body: body.childNodes.flatMap(blocks), chapters, ...content };
}
