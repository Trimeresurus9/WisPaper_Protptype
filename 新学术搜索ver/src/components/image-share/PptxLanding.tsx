import React, { useState } from 'react';
import { CloudUpload, Upload } from 'lucide-react';
import { FeaturePageFrame } from '../feature-seo/FeatureLandingLayout';
import { Gallery } from './Gallery';
import { useHandoff } from './PublicHeader';
import { strings } from './api';
import type { Locale } from './types';
import '../image-to-svg/svg-landing.css';

export function PptxLanding({ locale }: { locale: Locale }) {
  const t = strings(locale);
  const { error, busy, picker, open, select } = useHandoff('pptx', locale);
  const [drag, setDrag] = useState(false);
  return (
    <FeaturePageFrame page={{ brand: 'wispaper', feature: 'image-to-pptx', locale }} still>
      <section className="svg-conversion">
        <div className="svg-hero-layout">
          <div className="svg-intro">
            <h1 id="fs-page-title">{t('把图片转成 PPTX 幻灯片', 'Convert images to PowerPoint slides')}</h1>
            <p>
              {t(
                '上传一张科研图，在幻灯片上调整布局、添加文字，预览后下载 PPTX。',
                'Upload a figure, adjust its layout, add text and preview your slide before downloading the PPTX.'
              )}
            </p>
          </div>
          <div
            className="svg-box svg-intake"
            data-dragging={drag || undefined}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              void select(e.dataTransfer.files);
            }}
          >
            {picker}
            <span className="svg-intake-icon">
              <CloudUpload size={23} />
            </span>
            <p className="svg-drop-title">
              {drag ? t('松开以上传', 'Drop to upload') : t('拖拽图片到此处', 'Drop an image here')}
            </p>
            <p className="svg-file-spec">
              {t('PNG 或 JPG · 单张图片', 'PNG or JPG · One image')}
              <br />
              {t('16:9 宽屏幻灯片', '16:9 widescreen slide')}
            </p>
            <button className="svg-primary" disabled={busy} onClick={open}>
              <Upload size={16} />
              {t('上传图片', 'Upload image')}
            </button>
            {error && (
              <p className="svg-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      </section>
      <Gallery locale={locale} format="pptx" />
    </FeaturePageFrame>
  );
}
