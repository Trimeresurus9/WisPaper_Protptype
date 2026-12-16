import React, { useRef, useState } from 'react';
import { Globe2, Upload } from 'lucide-react';
import { checkInput } from '../image-to-svg/vectorize';
import { saveSvgTask, taskLink } from '../image-to-svg/tasks';
import { readPptxImage } from '../../utils/imageToPptx';
import { strings, tool } from './api';
import type { Locale, Format } from './types';

export function Header({ locale, extra }: { locale: Locale; extra?: React.ReactNode }) {
  const other = locale === 'zh' ? 'en' : 'zh';
  const path = location.pathname.startsWith('/mock/')
    ? location.pathname + '?lang=' + other
    : location.pathname.replace('/' + locale + '/', '/' + other + '/') + location.search;
  return (
    <header className="is-header">
      <a className="is-brand" href={'/landing?lang=' + locale}>
        <img src="/feature-seo/wispaper.webp" alt="" />
        WisPaper
      </a>
      <a className="is-language" href={path}>
        <Globe2 size={15} />
        {locale === 'zh' ? 'English' : '中文'}
      </a>
      {extra}
    </header>
  );
}

// The existing tool handoff consumes a local IndexedDB entry, not a remote image URL.
export function useHandoff(format: Format, locale: Locale) {
  const input = useRef<HTMLInputElement>(null);
  const t = strings(locale);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function select(files: FileList) {
    if (!files.length || busy) return;
    if (files.length !== 1) {
      setError(t('一次请选择一张图片。', 'Choose one image at a time.'));
      return;
    }
    const file = files[0];
    setBusy(true);
    setError('');
    try {
      if (format === 'svg') await checkInput(file);
      else await readPptxImage(file);
    } catch {
      setError(
        format === 'svg'
          ? t('请选择不超过 16 MB、1,200 万像素的 JPG 或 PNG。', 'Choose a JPG or PNG up to 16 MB and 12 megapixels.')
          : t('请选择有效的 JPG 或 PNG。', 'Choose a valid JPG or PNG.')
      );
      setBusy(false);
      return;
    }
    try {
      const id = 'image-' + crypto.randomUUID();
      await saveSvgTask(format==='svg' ? { id, file, updatedAt:Date.now(), status:'draft' } : { id, file });
      location.assign(taskLink(tool(format, locale), id));
    } catch {
      setError(t('请允许浏览器存储后重试。', 'Allow browser storage and try again.'));
    } finally {
      setBusy(false);
    }
  }
  const picker = (
    <input
      hidden
      type="file"
      ref={input}
      aria-label={t('选择 JPG 或 PNG', 'Choose JPG or PNG')}
      accept=".png,.jpg,.jpeg,image/png,image/jpeg"
      onChange={(e) => {
        if (e.target.files) void select(e.target.files);
        e.target.value = '';
      }}
    />
  );
  return { picker, error, busy, select, open: () => input.current?.click() };
}

export function Convert({ format, locale }: { format: Format; locale: Locale }) {
  const { picker, error, busy, open } = useHandoff(format, locale);
  return (
    <div className="is-convert">
      {picker}
      <button className="is-primary" onClick={open} disabled={busy}>
        <Upload size={16} />
        {locale === 'zh' ? '转换我的图片' : 'Convert my image'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
