import React from 'react';
import { Check } from 'lucide-react';
import { strings } from '../image-share/api';
import type { Locale } from '../image-share/types';

export function ImageSteps({ locale, step, middle, onUpload }: {
  locale: Locale; step: 0 | 1 | 2; middle: string; onUpload?: () => void;
}) {
  const t = strings(locale);
  const labels = [t('上传图片', 'Upload image'), middle, t('结果预览', 'Preview result')];
  return (
    <ol className="im-steps" aria-label={t('转换步骤', 'Conversion steps')}>
      {labels.map((label, i) => {
        const content = <><b>{i < step ? <Check size={14} /> : i + 1}</b>{label}</>;
        return (
          <li key={label} aria-current={step === i ? 'step' : undefined} className={i < step ? 'im-complete' : ''}>
            {i === 0 && onUpload ? <button onClick={onUpload}>{content}</button> : content}
          </li>
        );
      })}
    </ol>
  );
}
