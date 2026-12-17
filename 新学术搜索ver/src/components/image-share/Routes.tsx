import React, { useEffect } from 'react';
import { Detail } from './Detail';
import { nameOf } from './api';
import type { Format, Locale } from './types';

// Public examples and both landing pages use the feature SSR entry.
export function imageRoute() {
  const { pathname } = location;
  const match = pathname.match(/^\/(zh|en)\/image-to-(svg|pptx)\/share\/([\w-]+)\/?$/);
  if (!match) return null;
  return <LinkPage locale={match[1] as Locale} format={match[2] as Format} id={match[3]} />;
}

function LinkPage({ locale, format, id }: { locale: Locale; format: Format; id: string }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = nameOf(format, locale) + ' · WisPaper';
  }, [locale, format]);
  return <Detail locale={locale} format={format} id={id} />;
}
