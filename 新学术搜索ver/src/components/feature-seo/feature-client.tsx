import React from 'react';
import { InitialPosts } from '../image-share/catalog';
import { Community } from '../image-share/Community';
import { hydrateRoot } from 'react-dom/client';
import FeatureSeoPage from './FeatureSeoPage';
import { featureVariant, matchFeatureRoute } from './routes';
import { matchMarketHome, matchSourceRoute } from './sourceRoutes';
import { observeSiteEntry } from './featureTaskState';

const route = matchFeatureRoute(window.location.pathname, window.location.hostname);
const container = document.getElementById('root');
const variant = featureVariant(window.location.search, route);
const { posts = [], model } = JSON.parse(document.getElementById('image-data')?.textContent || '{}');
if (container && (route || model)) {
  const page = model ? <Community model={model} /> :
    <FeatureSeoPage {...(route!.feature === 'literature-review' ? {...route!,variant} : route!)} />;
  hydrateRoot(container, <InitialPosts.Provider value={posts}>{page}</InitialPosts.Provider>);
}
else {
  const { pathname, hostname } = window.location;
  const source = matchSourceRoute(pathname, hostname) ?? matchMarketHome(pathname, hostname);
  if (source) observeSiteEntry(source.brand);
}
