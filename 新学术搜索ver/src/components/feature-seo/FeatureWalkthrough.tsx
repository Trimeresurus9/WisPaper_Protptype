import React from 'react';
import type { FeatureRoute } from './routes';
import type { ReviewMode } from './featureTaskState';
import IdeaWalkthrough from './IdeaWalkthrough';
import LiteratureWalkthrough from './LiteratureWalkthrough';
import ProposalWalkthrough from './ProposalWalkthrough';
import ReviewWalkthrough from './ReviewWalkthrough';

export type ReviewExample = { topic: string; reviewMode: ReviewMode };

const walkthroughs = {
  'idea-discovery': IdeaWalkthrough,
  'paper-review': ReviewWalkthrough,
  'nsfc-proposal': ProposalWalkthrough,
};

export default function FeatureWalkthrough({ page, onUseExample }: {
  page: FeatureRoute;
  onUseExample?: (example: ReviewExample) => void;
}) {
  const { brand, locale, feature } = page;
  const key = brand + '/' + locale + '/' + feature;
  if (feature === 'literature-review') {
    return <LiteratureWalkthrough key={key} brand={brand} locale={locale} onUseExample={onUseExample}/>;
  }
  const Walkthrough = walkthroughs[feature];
  return <Walkthrough key={key} brand={brand} locale={locale}/>;
}
