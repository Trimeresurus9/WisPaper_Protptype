import React, { useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Locale } from './content';
import { type LiteratureHeroCase, reviewDocumentPath } from './literatureCaseSources';
import evidenceRows from 'virtual:feature-review/sleep/auxiliary';
import dialogue from 'virtual:feature-review/distillation/auxiliary';

export default function TaskAuxiliary({ item, locale }: { item: LiteratureHeroCase; locale: Locale }) {
  const zh = locale === 'zh';
  const reader = useRef<HTMLDivElement>(null);
  if (item.auxiliary.kind === 'figure') {
    const url = reviewDocumentPath(item, item.auxiliary.file);
    return <div className="lh-figure-view">
      <div className="lh-image-scroll" tabIndex={0} role="region" aria-label={zh ? '证据概览图' : 'Evidence overview figure'}>
        <a href={url} target="_blank" rel="noreferrer" aria-label={zh ? '打开原图' : 'Open original figure'}>
          <img src={url} alt={zh ? '从气溶胶和云滴到云调整、辐射强迫与耦合气候响应的证据关系' : 'Evidence map from aerosol and droplets through cloud adjustments to radiative forcing and coupled climate response'}/>
        </a>
      </div>
      <a className="lh-original-figure" href={url} target="_blank" rel="noreferrer">{zh ? '打开原图' : 'Open original figure'}<ExternalLink size={14} aria-hidden="true"/></a>
    </div>;
  }
  if (item.auxiliary.kind === 'table') {
    const columns = zh ? ['研究', '设备', '队列', '样本量', '参照', '证据来源'] : ['Study', 'Device', 'Cohort', 'n', 'Reference', 'Evidence'];
    return <div className="lh-table-view"><p>{zh ? `${evidenceRows.length} 条设备 / 队列记录` : `${evidenceRows.length} device / cohort records`}</p>
      <div className="lh-data-scroll" tabIndex={0} role="region" aria-label={item.auxiliary.file}>
        <table><thead><tr>{columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>{evidenceRows.map((row,i) => <tr key={i}>{row.map((cell,j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div></div>;
  }
  return <div className="lh-sheet lh-dialogue-sheet" tabIndex={0} role="region" ref={reader} aria-label={item.auxiliary.file} lang="en"
    onClick={event => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target || !reader.current?.contains(target)) return;
      event.preventDefault();
      reader.current.scrollTop += target.getBoundingClientRect().top - reader.current.getBoundingClientRect().top - 12;
      reader.current.focus({ preventScroll: true });
    }} dangerouslySetInnerHTML={{ __html: dialogue }}/>;
}
