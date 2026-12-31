import type { DefaultTreeAdapterMap } from 'parse5';

export type Element = DefaultTreeAdapterMap['element'];
export type Node = DefaultTreeAdapterMap['node'];
export const attribute = (node: Element, key: string) => node.attrs.find(a => a.name === key)?.value ?? '';
export function text(node?: Node): string {
  if (!node) return '';
  if ('value' in node) return node.value;
  return 'childNodes' in node ? node.childNodes.map(text).join('') : '';
}

export function find(node: Node, prefix: string): Element[] {
  if ('tagName' in node && attribute(node, 'class').split(' ').some(c => c.startsWith(prefix + '__'))) return [node];
  return 'childNodes' in node ? node.childNodes.flatMap(child => find(child, prefix)) : [];
}
