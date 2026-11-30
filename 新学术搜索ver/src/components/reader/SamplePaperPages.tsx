import React from 'react';
import type { Paper } from '../../types';
import { mockSentencePairs } from '../../data/mockSentences';

type PageLine = { id: string; elementId: string; original: string };
type Block = { kind: 'title' | 'authors' | 'abstract' | 'heading' | 'paragraph'; lines: PageLine[] };

function groupLines(lines: PageLine[]): Block[] {
  const blocks: Block[] = [];
  for (const line of lines) {
    let kind: Block['kind'] = 'paragraph';
    if (line.id === 'sent-1') kind = 'title';
    else if (line.id === 'sent-2') kind = 'authors';
    else if (line.id === 'sent-3') kind = 'abstract';
    else if (/^\d+(?:\.\d+)*\.?\s+\S/.test(line.original)) kind = 'heading';
    const previous = blocks[blocks.length - 1];
    if (kind === 'paragraph' && previous?.kind === kind && previous.lines[0].elementId === line.elementId) {
      previous.lines.push(line);
    } else {
      blocks.push({ kind, lines: [line] });
    }
  }
  return blocks;
}

const sentencePages = Array.from({ length: Math.max(...mockSentencePairs.map(s => s.page)) },
  (_, index) => groupLines(mockSentencePairs.filter(s => s.page === index + 1 && !s.elementId.includes('-fill-'))));

export function samplePaperPages(paper: Paper) {
  if (paper.title === 'Attention Is All You Need') return sentencePages;
  return [groupLines([
    { id: 'sent-1', elementId: 'elem-1', original: paper.title },
    { id: 'sent-2', elementId: 'elem-2', original: paper.authors.join(', ') },
    { id: 'sent-3', elementId: 'elem-3', original: 'Abstract' },
    { id: 'sent-4', elementId: 'elem-4', original: paper.abstract },
  ])];
}

export function SamplePaperPages({ pages, scale, citation }: { pages: Block[][]; scale: number; citation?: string }) {
  return <div className="wp-paper-stack">
    {pages.map((blocks, i) => <article key={i} className="wp-paper-sheet" data-page={i + 1}
      style={{ width: `calc(min(768px, 100cqw - 32px) * ${scale})` }}>
      <div className="wp-paper-text">
        {blocks.map(({ kind, lines }) => {
          const Tag = kind === 'title' ? 'h1' : kind === 'abstract' || kind === 'heading' ? 'h2' : 'p';
          return <Tag key={lines[0].id} className={`wp-paper-${kind}`}>
            {lines.map((line, n) => <React.Fragment key={line.id}>
              {n > 0 && ' '}
              <span data-element-id={line.id} data-citation-id={line.elementId}
                className={citation === line.elementId ? 'wp-paper-cited' : undefined}>{line.original}</span>
            </React.Fragment>)}
          </Tag>;
        })}
      </div>
      <div className="wp-paper-folio">{i + 1}</div>
    </article>)}
  </div>;
}
