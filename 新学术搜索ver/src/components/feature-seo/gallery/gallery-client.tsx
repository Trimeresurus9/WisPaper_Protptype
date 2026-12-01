import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../../feature-index.css';
import FeatureGallery from './FeatureGallery';

createRoot(document.getElementById('feature-components-root')!).render(<FeatureGallery/>);
