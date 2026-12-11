import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import FeatureSeoPage from './FeatureSeoPage';
import { featureVariant, matchFeatureRoute } from './routes';
import { matchMarketHome, matchSourceRoute } from './sourceRoutes';
import { observeSiteEntry } from './featureTaskState';

const route = matchFeatureRoute(window.location.pathname, window.location.hostname);
const container = document.getElementById('root');
const variant = featureVariant(window.location.search, route);
if (route && container) hydrateRoot(container, <FeatureSeoPage {...(route.feature === 'literature-review' ? {...route,variant} : route)} />);
else {
  const { pathname, hostname } = window.location;
  const source = matchSourceRoute(pathname, hostname) ?? matchMarketHome(pathname, hostname);
  if (source) observeSiteEntry(source.brand);
}
