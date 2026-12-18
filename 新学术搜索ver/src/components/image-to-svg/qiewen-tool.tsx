import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../index.css';
import { ImageTool } from '../conversion/ImageTool';
import { featurePath } from '../feature-seo/routes';

const landing = featurePath(
  { brand: 'qiewen', locale: 'zh', feature: 'image-to-svg' },
  location.pathname.startsWith('/qiewen/'),
);

createRoot(document.getElementById('root')!).render(
  <ImageTool format="svg" locale="zh" brand="qiewen" pre onBack={() => location.assign(landing)} />,
);
