import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { FeatureBrand } from '../feature-seo/routes';
import type { Format, Locale } from './types';
import { collection, detail, strings } from './api';
import { featuredExamples, type Case } from './catalog';
import './gallery.css';

export function Credit({ card }: { card: Case }) {
  return (
    <p className="ic-credit">
      <span data-format={card.format}>{card.format.toUpperCase()}</span>
      <span aria-hidden="true"> · </span>
      {card.byline}
    </p>
  );
}

export function CaseGrid({ cards, locale, external, lazy, wall, directory }: {
  cards: Case[]; locale: Locale; external?: boolean; lazy?: boolean; wall?: boolean; directory?: string;
}) {
  const Heading = wall ? 'h2' : 'h3';
  return (
    <div className={wall ? 'ic-grid ic-wall' : 'ic-grid'}>
      {cards.map((card, index) => (
        <figure className="ic-card" id={'figure-' + card.id} key={card.id}>
          <a href={directory ? directory + card.id : detail(card.format, locale, card.id)}
             target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined}>
            <div className="ic-art" data-format={card.format}>
              <img src={card.poster} alt={card.alt || card.title}
                loading={lazy || index > 5 ? 'lazy' : 'eager'} decoding="async" />
              {wall && <span className="ic-reveal" aria-hidden="true">
                <span>{strings(locale)('查看案例', 'View example')}<ArrowRight size={16} /></span>
              </span>}
            </div>
            <div className="ic-caption"><Heading>{card.title}</Heading></div>
            <Credit card={card} />
          </a>
        </figure>
      ))}
    </div>
  );
}

export function Gallery({ format, locale, external, brand = 'wispaper' }: {
  format: Format; locale: Locale; external?: boolean; brand?: FeatureBrand;
}) {
  const t = strings(locale);
  const cards = featuredExamples(format, locale, brand);
  // Relative paths retain the local /qiewen prefix and work on the standalone domain.
  const all = brand === 'qiewen' ? './image-to-svg/examples' : collection(locale, format);
  return (
    <section id="examples" className="ic-gallery" aria-labelledby="ic-title">
      <div className="ic-heading">
        <h2 id="ic-title">{t('科研绘图案例', 'Research Figure Examples')}</h2>
        <a href={all} target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined}>
          {t('查看全部', 'View all')}<ArrowRight size={16} />
        </a>
      </div>
      <CaseGrid cards={cards} locale={locale} directory={brand === 'qiewen' ? all + '/' : undefined} external={external} lazy />
    </section>
  );
}
