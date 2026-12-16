import type { Locale } from '../feature-seo/content';
export type { Locale } from '../feature-seo/content';
export type Format = 'svg' | 'pptx';
export type TextBox = {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: string;
  fontSize: number;
  bold: boolean;
  align: 'left' | 'center' | 'right';
};

// Finished artwork only. A PPTX preview can also expose one editable text box.
export type Preview = {
  width: number;
  height: number;
  base: string;
  poster: string;
  text?: TextBox;
};
export type Status = 'link' | 'pending' | 'published' | 'returned';
export type Card = {
  format: Format;
  id: string;
  title: string;
  byline: string;
  poster: string;
  locale?: Locale;
  caption?: string;
  alt?: string;
};
export type Shared = Omit<Card, 'poster'> & { preview: Preview; revision: number };
export type Managed = Shared & {
  work: string;
  status: Status;
  reason: string;
  reports: string[];
  views: number;
  trials: number;
};
export type ReviewItem = Pick<Managed, 'id' | 'format' | 'title' | 'byline' | 'locale' | 'caption' | 'status' | 'reports' | 'preview'>;
