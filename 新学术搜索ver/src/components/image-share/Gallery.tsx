import React from 'react';
import { ArrowRight } from 'lucide-react';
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

export function CaseGrid({ cards, locale, external, lazy, wall }: {
  cards: Case[]; locale: Locale; external?: boolean; lazy?: boolean; wall?: boolean;
}) {
  const Heading = wall ? 'h2' : 'h3';
  return (
    <div className={wall ? 'ic-grid ic-wall' : 'ic-grid'}>
      {cards.map((card, index) => (
        <figure className="ic-card" id={'figure-' + card.id} key={card.id}>
          <a href={detail(card.format, locale, card.id)}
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

export function Gallery({ format, locale, external }: { format: Format; locale: Locale; external?: boolean }) {
  const t = strings(locale);
  const cards = featuredExamples(format, locale);
  return (
    <section id="examples" className="ic-gallery" aria-labelledby="ic-title">
      <div className="ic-heading">
        <h2 id="ic-title">{t('科研绘图案例', 'Research Figure Examples')}</h2>
        <a href={collection(locale, format)} target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined}>
          {t('查看全部', 'View all')}<ArrowRight size={16} />
        </a>
      </div>
      <CaseGrid cards={cards} locale={locale} external={external} lazy />
    </section>
  );
}
