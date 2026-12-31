import { defaultTreeAdapter as tree, parse, parseFragment, serialize, serializeOuter, type DefaultTreeAdapterMap } from 'parse5';

type Element = DefaultTreeAdapterMap['element'];
type Parent = DefaultTreeAdapterMap['parentNode'];

function children(node: Parent): Element[] {
  return node.childNodes.filter((child): child is Element => 'tagName' in child);
}

function attr(element: Element, name: string) {
  return element.attrs.find(a => a.name === name)?.value ?? '';
}

// Import only public, readable content. No Next payloads, executable code,
// account state, event handlers, arbitrary CSS or third-party embeds.
const tags = new Set(('div span button a nav form input main section article aside header footer h1 h2 h3 h4 h5 h6 p br hr strong em b i sub sup mark small time ol ul li blockquote pre code img figure figcaption table thead tbody tr th td svg path g defs clipPath rect circle line polyline').split(' '));
const attributes = new Set(('class id aria-label aria-current aria-hidden role rel target title alt disabled placeholder name type value method width height viewBox fill stroke stroke-width stroke-linejoin stroke-linecap clip-path xmlns x y d cx cy r points').split(' '));

function clean(element: Element) {
  if (element.tagName === 'header' || element.tagName === 'footer') {
    element.childNodes = [];
    element.attrs = [];
    return;
  }
  const css = attr(element, 'class');
  if (css.includes('ResearchPage_product-card__') || css.includes('FAQDetailPage_ad-block__')) {
    element.childNodes = [];
    element.attrs = [{ name: 'class', value: css }, { name: 'data-agent-card', value: '' }];
    return;
  }
  element.attrs = element.attrs.filter(({ name, value, namespace }) => {
    if (namespace) return false;
    if (name === 'href') return /^(?:https?:\/\/|\/(?![\/\\])|#)/i.test(value);
    if (name === 'src') return /^https:\/\/static\.wispaper\.ai\//.test(value);
    if (name === 'action') return /^\/(zh|en)\/(research|faq)$/.test(value);
    if (name === 'method') return value.toLowerCase() === 'get';
    return attributes.has(name);
  });
  element.childNodes = element.childNodes.filter(child => {
    // Empty separators preserve the site's text-node boundaries (and kerning).
    if (!('tagName' in child)) return child.nodeName === '#text' || ('data' in child && child.data === ' ');
    if (!tags.has(child.tagName)) return false;
    clean(child);
    return true;
  });
}

// The site splits the intro and the body into two independent grids. Reuse
// their actual nodes in one article + rail, including on public linked pages.
export function layoutResearch(fragment: string) {
  const offset = fragment.indexOf('<body>') + '<body>'.length;
  const root = parseFragment(fragment.slice(offset));
  const parts = new Map<string, Element>();

  function collect(node: Parent) {
    for (const el of children(node)) {
      const part = /^ResearchPage_([a-z-]+)__/.exec(attr(el, 'class'))?.[1];
      if (part) parts.set(part, el);
      if (attr(el, 'id') === 'sources') parts.set('sources', el);
      if (part === 'paper-actions') {
        // Only papers with an existing WisPaper action get a reader link.
        const actions = children(el);
        const reader = actions.find(item => item.tagName === 'div');
        const original = actions.find(item => item.tagName === 'a');
        if (reader && original) {
          reader.nodeName = reader.tagName = 'a';
          tree.detachNode(reader);
          tree.appendChild(el, reader);
          reader.attrs.push(
            { name: 'data-reader', value: '' },
            { name: 'href', value: 'https://wispaper.ai/app/library/parser?url=' + encodeURIComponent(attr(original, 'href')) },
            { name: 'target', value: '_blank' }, { name: 'rel', value: 'noopener noreferrer' },
          );
        }
      }
      collect(el);
    }
  }
  collect(root);
  function prepend(parent: string, child: string) {
    const target = parts.get(parent)!;
    const element = parts.get(child)!;
    tree.detachNode(element);
    tree.insertBefore(target, element, target.childNodes[0]);
  }
  prepend('content', 'breadcrumb');
  prepend('article', 'hero-left');

  // Pair the existing update date with the article's own citation count.
  const trail = parts.get('breadcrumb')!;
  const [separator, updated] = children(trail).slice(-2);
  const count = parts.get('evidence-summary');
  const sources = parts.get('sources');
  if (count && sources && updated.tagName === 'span') {
    const [, label, attribution] = children(count);
    tree.detachNode(attribution);
    tree.insertBefore(sources, attribution, children(sources)[1]);
    tree.detachNode(separator);
    tree.detachNode(updated);
    tree.detachNode(count);
    count.tagName = count.nodeName = 'a';
    count.attrs.push({ name: 'href', value: '#sources' });
    tree.insertTextBefore(count, ' ', label);

    const meta = tree.createElement('div', count.namespaceURI, [{ name: 'class', value: 'research-meta' }]);
    tree.appendChild(meta, updated);
    tree.appendChild(meta, count);
    tree.insertBefore(parts.get('hero-left')!, meta, parts.get('answer-card')!);
  }

  // Discard the original hero and follow-up form after moving its article metadata.
  tree.detachNode(parts.get('hero')!);

  const toc = parts.get('toc')?.parentNode;
  if (toc && 'tagName' in toc) {
    const heading = children(toc)[0];
    toc.nodeName = toc.tagName = 'details';
    toc.attrs.push({ name: 'open', value: '' });
    heading.nodeName = heading.tagName = 'summary';
  }
  return fragment.slice(0, offset) + serialize(root);
}

/** Shared by the pinned entry pages and read-only search / pagination in Vite. */
export function extractPage(source: string, faqLocale?: 'zh' | 'en') {
  const html = children(parse(source)).find(el => el.tagName === 'html')!;
  const head = children(html).find(el => el.tagName === 'head')!;
  const body = children(html).find(el => el.tagName === 'body')!;
  const view = children(body).find(el => /^(ResearchPage|List|FAQPage|FAQDetailPage)_container__/.test(attr(el, 'class')));
  if (!view) return null;

  const metadata = children(head).filter(el =>
    el.tagName === 'title' ||
    (el.tagName === 'meta' && (attr(el, 'name') || attr(el, 'property'))) ||
    (el.tagName === 'link' && ['canonical', 'alternate'].includes(attr(el, 'rel'))));
  for (const el of metadata) {
    el.attrs = el.attrs.filter(a => ['name', 'content', 'property', 'rel', 'hreflang', 'href'].includes(a.name));
  }
  clean(view);
  if (faqLocale && attr(view, 'class').startsWith('FAQDetailPage_container__')) {
    // Legacy FAQ documents use English navigation even on Chinese routes.
    const labels = new Map([['Home', '首页'], ['FAQ', '常见问题'], ['Previous', '上一篇'],
      ['Next', '下一篇'], ['Related Recommendations', '相关问题']]);
    function localize(node: Element) {
      const name = attr(node, 'class').split('__')[0];
      if (name === 'FAQDetailPage_breadcrumbs') node.childNodes = children(node).slice(0, 3);
      const first = node.childNodes[0];
      if (first && 'value' in first) {
        if (name === 'FAQDetailPage_breadcrumb-separator') first.value = '/';
        if (faqLocale === 'zh') {
          if (name === 'FAQDetailPage_nav-label' || name === 'FAQDetailPage_related-title' ||
              (node.tagName === 'a' && ['/', '/zh/home', '/zh/faq'].includes(attr(node, 'href')))) {
            first.value = labels.get(first.value) ?? first.value;
          }
          if (name === 'FAQDetailPage_date' && /^[A-Za-z]+ \d{1,2}, \d{4}$/.test(first.value)) {
            const date = new Date(first.value + ' UTC');
            if (Number.isFinite(date.getTime())) first.value = date.toLocaleDateString('zh-CN',
              { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
          }
        }
      }
      for (const el of children(node)) localize(el);
    }
    localize(view);
  }
  return metadata.map(el => serializeOuter(el)).join('\n') + '\n</head>\n<body>\n' + serializeOuter(view);
}
