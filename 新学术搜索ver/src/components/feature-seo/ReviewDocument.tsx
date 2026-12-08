import React, { useRef, useState } from 'react';
import { BookOpen, ChevronUp } from 'lucide-react';
import { TaskFileHeader } from './TaskFile';
import type { Locale } from './content';
import { reviewDocumentPath, type LiteratureHeroCase } from './literatureCaseSources';
import sleepOpening from 'virtual:feature-review/sleep/opening';
import distillationOpening from 'virtual:feature-review/distillation/opening';
import cloudsOpening from 'virtual:feature-review/clouds/opening';

const documents = {
  sleep: { opening: sleepOpening, full: () => import('virtual:feature-review/sleep/full') },
  distillation: { opening: distillationOpening, full: () => import('virtual:feature-review/distillation/full') },
  clouds: { opening: cloudsOpening, full: () => import('virtual:feature-review/clouds/full') },
};

export default function ReviewDocument({ item, locale }: { item: LiteratureHeroCase; locale: Locale }) {
  const zh = locale === 'zh';
  const doc = documents[item.id];
  const [full, setFull] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const reader = useRef<HTMLDivElement>(null);

  async function toggle() {
    if (!expanded && !full) {
      setBusy(true);
      setError(false);
      try { setFull((await doc.full()).default); }
      catch { setError(true); return; }
      finally { setBusy(false); }
    }
    setExpanded(!expanded);
    requestAnimationFrame(() => {
      const body = reader.current;
      if (!body) return;
      body.scrollTop = 0;
      const article = body.closest('article');
      if (article && article.getBoundingClientRect().top < 64) article.scrollIntoView({ block: 'start' });
      body.focus({ preventScroll: true });
    });
  }

  function followSection(event: React.MouseEvent<HTMLElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    const body = reader.current;
    if (!target || !body?.contains(target)) return;
    event.preventDefault();
    body.scrollTop += target.getBoundingClientRect().top - body.getBoundingClientRect().top - 12;
    body.focus({ preventScroll: true });
  }

  return <article className="lh-artifact" onClick={followSection} aria-label={item.file} data-expanded={expanded || undefined}>
    <TaskFileHeader name={item.file} url={reviewDocumentPath(item)} locale={locale}/>
    <div ref={reader} className="lh-sheet" role="region" tabIndex={0} lang="en"
      aria-label={item.file} id={'lh-reader-' + item.id}
      dangerouslySetInnerHTML={{ __html: expanded ? full : doc.opening }}/>
    <div className="lh-paper-foot">
      <button type="button" aria-expanded={expanded} aria-controls={'lh-reader-' + item.id} disabled={busy} onClick={toggle}>
        {expanded ? <ChevronUp size={15} aria-hidden="true"/> : <BookOpen size={15} aria-hidden="true"/>}
        {busy ? (zh ? '正在打开…' : 'Opening…') : expanded ? (zh ? '收起全文' : 'Close full text') : (zh ? '阅读全文' : 'Read full text')}
      </button>
      {expanded && <a href={'#lh-doc-' + item.id + '-references'}>{zh ? '参考文献' : 'References'}</a>}
      {error && <span role="alert">{zh ? '未能打开全文，可下载原件阅读。' : 'Unable to open the full text. Download the original to read it.'}</span>}
    </div>
  </article>;
}
