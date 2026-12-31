import { openQuestionDraft } from './draft';
import { matchQuestionPage } from './routes';
import { setupDirectory } from './directory';

const page = matchQuestionPage(location.pathname, location.hostname)!;
const { locale } = page;
setupDirectory(page);
const card = document.querySelector<HTMLElement>('[data-agent-card]');
const heading = document.querySelector('h1')!.innerText;
const url = 'https://wispaper.ai' + location.pathname;

card?.addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  openQuestionDraft(locale, page.slug ? [heading, url].join('\n') : '', 'reading');
  event.preventDefault();
});

const related = document.querySelector('.blog-similar');
if (related) {
  const search = (query: string) => openQuestionDraft(locale, [query.trim(), heading, url].join('\n'), 'reading');
  related.querySelector('form')?.addEventListener('submit', event => {
    event.preventDefault();
    const term = related.querySelector('input')!.value;
    if (term.trim()) search(term);
  });
  related.querySelectorAll('a').forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    search(link.innerText);
  }));
}

const contents = document.querySelector<HTMLDetailsElement>('[aria-label="Research navigation"] details, details[data-blog-nav]');
if (contents) {
  const narrow = matchMedia('(max-width: 960px)');
  const arrange = () => { contents.open = !narrow.matches; };
  narrow.addEventListener('change', arrange);
  arrange();

  const chapters = Array.from(contents.querySelectorAll('a'), link => ({
    link, section: document.getElementById(link.hash.slice(1)),
  }));
  let currentChapter: HTMLAnchorElement | undefined;
  function markChapter() {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    let active = chapters[0];
    for (const chapter of chapters) {
      if (chapter.section && (atEnd || chapter.section.getBoundingClientRect().top <= 148)) active = chapter;
    }
    if (active?.link === currentChapter) return;
    currentChapter?.removeAttribute('aria-current');
    currentChapter = active?.link;
    currentChapter?.setAttribute('aria-current', 'location');
  }
  markChapter();
  window.addEventListener('scroll', markChapter, { passive: true });
  window.addEventListener('resize', markChapter);
}

document.getElementById('global-ask-ai-trigger')?.addEventListener('click', () => {
  openQuestionDraft(locale, [heading, url].join('\n'));
});

// The public pages are standalone HTML; only bind local interactions, not
// production account, analytics or next-router scripts.
if (navigator.platform.startsWith('Mac')) document.documentElement.classList.add('os-mac');
const header = document.querySelector('header')!;
const surface = header.firstElementChild as HTMLElement;
const controls = header.querySelectorAll<HTMLElement>('[aria-controls]');
let current: HTMLElement | null = null;
function menu(trigger: HTMLElement | null) {
  current = trigger;
  for (const button of controls) {
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!;
    const selected = trigger === button;
    button.setAttribute('aria-expanded', String(selected));
    panel.hidden = !selected;
    button.classList.toggle('HomeHeader_active__DLpxC', selected && !!button.closest('nav'));
    if (selected && button.closest('nav')) {
      surface.style.setProperty('--dropdown-height', panel.firstElementChild!.scrollHeight + 'px');
    }
  }
  header.classList.toggle('HomeHeader_header-expanded___k0nh', !!trigger?.closest('nav'));
  document.body.classList.toggle('menu-open', trigger?.getAttribute('aria-controls') === 'menu-mobile');
}
for (const button of controls) {
  if (button.closest('nav')) button.addEventListener('mouseenter', () => menu(button));
  button.addEventListener('click', () => menu(current === button && !button.matches('nav button:hover') ? null : button));
  if (button.role === 'button') button.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); menu(button); }
  });
}
header.addEventListener('mouseleave', () => { if (current?.closest('nav')) menu(null); });
header.querySelectorAll('nav > a').forEach(a => a.addEventListener('mouseenter', () => menu(null)));
header.querySelector('[aria-label="Close menu"]')?.addEventListener('click', () => menu(null));
header.querySelector('[aria-label="Go to home"]')?.addEventListener('click', () => location.assign('/' + locale + '/home'));
document.addEventListener('click', e => {
  if (current && (e.target === header || !header.contains(e.target as Node))) menu(null);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { current?.focus(); menu(null); } });
header.querySelectorAll('[class^="AuthButtons_sign-in"]').forEach(button => {
  button.addEventListener('click', () => location.assign('/app/home'));
});
header.querySelectorAll('#menu-language [lang]').forEach(item => {
  item.parentElement!.addEventListener('click', () => {
    location.assign('/' + item.getAttribute('lang') + location.pathname.slice(3) + location.search + location.hash);
  });
});
