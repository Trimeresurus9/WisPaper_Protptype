import React from 'react';
import type { QuestionPage } from '../../../src/components/questions/routes';
import { visuals } from './visuals';

type Props = { image: string; locale: QuestionPage['locale']; lead?: 'webp' | 'svg' };

export function Artwork({ image, locale, lead }: Props) {
  const visual = visuals[image];
  const label = (text: string | [string, string]) => typeof text === 'string' ? text : text[locale === 'zh' ? 0 : 1];
  const extension = '.' + (lead ?? 'webp');

  function caption() {
    if (!visual) return null;
    switch (visual.kind) {
      case 'edition':
        return <span className="plate-title">
          <strong>{label(visual.title)}</strong>
        </span>;
      case 'chart': {
        const maximum = Math.max(...visual.values.map(([, value]) => value));
        return <span className="plate-chart">
          <strong>{label(visual.title)}</strong>
          {visual.values.map(([name, value]) => <span key={name} className="plate-row">
            <span>{name}</span><b>{value}{visual.unit}</b>
            <i style={{ width: value / maximum * 100 + '%' }}/>
          </span>)}
        </span>;
      }
      case 'metric':
        return <span className="plate-metric">
          <strong>{label(visual.title)}</strong>
          <span>{visual.figures.map(([value, name]) =>
            <span key={label(name)}><b>{label(value)}</b>{label(name)}</span>)}</span>
        </span>;
    }
  }

  return <span className={lead ? 'journal-art' : 'journal-cover'} data-format={visual?.kind ?? 'art'}
    data-source={visual && 'source' in visual ? visual.source : undefined}>
    <img src={'/question-pages/covers/' + image + extension} alt="" width={lead ? 960 : 504}
      height={lead ? 576 : 332} loading={lead ? 'eager' : 'lazy'}/>
    {caption()}
  </span>;
}
