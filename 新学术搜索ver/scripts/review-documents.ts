import path from 'node:path';
import { readFile } from 'node:fs/promises';
import type { Plugin } from 'vite';
import { micromark } from 'micromark';
import { gfm, gfmHtml } from 'micromark-extension-gfm';
import { literatureHeroCases, reviewDocumentPath } from '../src/components/feature-seo/literatureCaseSources';

// Read quoted CSV fields, including escaped quotes and embedded record separators.
function csvRows(source: string) {
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"') {
      if (quoted && source[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && char === ',') { row.push(field); field = ''; }
    else if (!quoted && char === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else field += char;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// Build the opening and full text from the same downloadable bytes. The landing page
// receives only the opening; the full formatted report is a separate on-demand chunk.
export function reviewDocuments(): Plugin {
  const prefix = 'virtual:feature-review/';
  let root: string;
  return {
    name: 'literature-review-documents',
    configResolved(config) { root = config.root; },
    resolveId(id) { if (id.startsWith(prefix)) return '\0' + id; },
    async load(id) {
      if (!id.startsWith('\0' + prefix)) return;
      const [caseId, view] = id.slice(prefix.length + 1).split('/');
      const item = literatureHeroCases.find(entry => entry.id === caseId);
      if (!item || !['opening', 'full', 'auxiliary'].includes(view)) throw new Error('Unknown review document: ' + id);
      const auxiliary = view === 'auxiliary';
      const file = path.join(root, 'public', reviewDocumentPath(item, auxiliary ? item.auxiliary.file : item.file));
      this.addWatchFile(file);
      let source = (await readFile(file, 'utf8')).replace(/\r\n/g, '\n');
      if (auxiliary && item.auxiliary.kind === 'table') {
        const [header, ...rows] = csvRows(source);
        const indices = ['study', 'device', 'cohort', 'n', 'reference', 'source'].map(field => header.indexOf(field));
        if (indices.includes(-1)) throw new Error('Missing evidence-table column in ' + file);
        return 'export default ' + JSON.stringify(rows.map(row => indices.map(index => row[index])));
      }
      const key = caseId + (auxiliary ? '-aux' : '');
      if (view === 'opening') {
        const blocks = source.trim().split(/\n\s*\n/);
        const section = blocks.indexOf(item.opening);
        if (section < 1) throw new Error('Section not found in ' + file + ': ' + item.opening);
        // Keep the real subtitle in the LLM survey and enough continuous body text to read.
        const heading = item.id === 'distillation' ? blocks.slice(0, 2) : [blocks[0]];
        source = [...heading, ...blocks.slice(section, section + (item.id === 'distillation' ? 4 : 6))].join('\n\n');
      }
      // References are separate records even where the source separates them by single newlines.
      source = source.replace(/(^## References\s*\n)([\s\S]*)/m, (_, heading, refs: string) =>
        heading + refs.replace(/^(\[\d+\] )/gm, '\n$1'));
      // Keep the report's display equations intact instead of interpreting TeX as Markdown emphasis.
      source = source.replace(/^\$\$\s*\n([\s\S]*?)\n\$\$\s*$/gm, (_, equation) => '\n```tex\n' + equation + '\n```\n');
      let html = micromark(source, { extensions: [gfm()], htmlExtensions: [gfmHtml()] });
      // Nest document headings under the case browser and scope original table-of-contents links.
      html = html.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (_, level, text: string) => {
        const depth = Math.min(6, Number(level) + 2);
        // The research record's hand-authored contents uses double hyphens around em dashes.
        const number = text.match(/^(\d+)\./)?.[1];
        const originalAnchor = auxiliary && number && source.match(new RegExp('^' + number + '\\. \\[.+?\\]\\(#([^)]*)\\)', 'm'))?.[1];
        const slug = originalAnchor || text.replace(/<[^>]*>|&[a-z]+;/g, '').toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
        return '<h' + depth + ' id="lh-doc-' + key + '-' + slug + '">' + text + '</h' + depth + '>';
      }).replace(/href="#/g, 'href="#lh-doc-' + key + '-')
        .replace(/<a href="https?:\/\//g, match => match.replace('<a ', '<a target="_blank" rel="noreferrer" '))
        .replace(/<table>/g, '<div class="lh-table-scroll"><table>').replace(/<\/table>/g, '</table></div>');
      return 'export default ' + JSON.stringify(html);
    },
  };
}
