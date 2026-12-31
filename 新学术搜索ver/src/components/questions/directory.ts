import { questionPath, type QuestionPage } from './routes';

function setupPicks(directory: HTMLElement) {
  const buttons = Array.from(directory.querySelectorAll<HTMLButtonElement>('[data-pick]'));
  if (!buttons.length) return;
  const picks = directory.querySelector('#journal-picks');
  const index = directory.querySelector('#journal-results')!;
  const remainder = directory.querySelector('.journal-more .journal-index');
  const previewCount = index.children.length;
  const pages = directory.querySelectorAll<HTMLAnchorElement>('.journal-pager a');
  const stories = Array.from(directory.querySelectorAll<HTMLElement>('[data-order]'))
    .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));

  // Move rather than clone links. The server's mixed order remains the
  // tie-breaker when a particular subject is brought to the front.
  const select = (button: HTMLButtonElement) => {
    const id = button.dataset.pick!;
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    const members = button.dataset.selection;
    const selected = members ? members.split(' ').map(order => stories.find(item => item.dataset.order === order)!)
      : stories.filter(story => story.dataset.topic === id)
        .sort((a, b) => Number(a.dataset.rank) - Number(b.dataset.rank));
    picks?.replaceChildren(...selected);
    const archive = stories.filter(story => !selected.includes(story));
    const preferred = button !== buttons[0] && !members;
    if (preferred) archive.sort((a, b) => Number(b.dataset.cluster === id) - Number(a.dataset.cluster === id));
    if (remainder) {
      index.replaceChildren(...archive.slice(0, previewCount));
      remainder.replaceChildren(...archive.slice(previewCount));
    } else index.replaceChildren(...archive);
    for (const link of pages) {
      const page = new URL(link.href);
      if (preferred) page.searchParams.set('topic', id);
      else page.searchParams.delete('topic');
      link.href = page.pathname + page.search + page.hash;
    }
  };

  const url = new URL(location.href);
  const saved = buttons.find(button => button.dataset.pick === url.searchParams.get('topic'));
  if (saved && saved.getAttribute('aria-pressed') !== 'true') select(saved);
  for (const button of buttons) button.addEventListener('click', event => {
    event.preventDefault();
    if (button.getAttribute('aria-pressed') === 'true') return;
    select(button);
    url.hash = location.hash;
    if (button === buttons[0]) url.searchParams.delete('topic');
    else url.searchParams.set('topic', button.dataset.pick!);
    history.replaceState(history.state, '', url);
  });
}

// Some archive results only carry a URL-derived title or upload ID. Update
// those from their own H1 as they enter view, never fetch an entire catalog.
function resolveHeadlines(directory: HTMLElement) {
  const pending = new Set<HTMLAnchorElement>();
  const headlines: Record<string, string> = history.state?.headlines ?? {};
  // Restore resolved line lengths before the browser restores the reading position.
  window.addEventListener('pagehide', () => history.replaceState({ ...history.state, headlines }, ''));
  let active = 0;
  async function next() {
    const link = pending.values().next().value;
    if (!link || active >= 2) return;
    pending.delete(link);
    observer.unobserve(link);
    active++;
    try {
      const response = await fetch(link.href);
      if (!response.ok) return;
      const heading = (await response.text()).match(/<h1\b[^>]*>.*?<\/h1>/s)?.[0];
      if (!heading) return;
      const doc = new DOMParser().parseFromString(heading, 'text/html');
      const title = doc.querySelector('h1')?.textContent;
      if (title) {
        headlines[link.pathname] = title;
        link.querySelector('.journal-story-title')!.textContent = title;
      }
    } catch {
      // Keep the original searchable title and ordinary link if offline.
    } finally {
      active--;
      void next();
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const link = target as HTMLAnchorElement;
      if (isIntersecting) pending.add(link);
      else pending.delete(link);
    }
    void next();
    void next();
  });
  directory.querySelectorAll<HTMLAnchorElement>('[data-headline]').forEach(link => {
    const cached = headlines[link.pathname];
    if (cached) link.querySelector('.journal-story-title')!.textContent = cached;
    else observer.observe(link);
  });
}

// The server sends a table of contents and six complete sections. Upgrade
// the same links to tabs without navigating to (and scrolling to) a fragment.
function setupFaqCategories(directory: HTMLElement) {
  const list = directory.querySelector<HTMLElement>('.faq-categories');
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll('a'));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1))!);
  const compact = matchMedia('(max-width: 800px)');
  const orient = () => list.setAttribute('aria-orientation', compact.matches ? 'horizontal' : 'vertical');
  list.setAttribute('role', 'tablist');
  orient();
  compact.addEventListener('change', orient);

  function select(index: number) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      panels[i].hidden = !active;
    });
  }
  function activate(index: number) {
    select(index);
    history.replaceState(history.state, '', tabs[index].hash);
  }
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      activate(index);
    });
    tab.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const stride = compact.matches ? 2 : 1;
      let next = index;
      switch (event.key) {
        case 'ArrowUp': next -= stride; break;
        case 'ArrowDown': next += stride; break;
        case 'ArrowLeft': next--; break;
        case 'ArrowRight': next++; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        case ' ': break;
        default: return;
      }
      event.preventDefault();
      next = (next + tabs.length) % tabs.length;
      activate(next);
      tabs[next].focus();
    });
  });
  const restore = () => select(Math.max(0, tabs.findIndex(tab => tab.hash === location.hash)));
  restore();
  window.addEventListener('hashchange', restore);
}

function setupQuestionPanels(directory: HTMLElement) {
  const groups = Array.from(directory.querySelectorAll<HTMLDetailsElement>('.journal-more'));
  if (!groups.length) return;
  const key = (group: HTMLDetailsElement) => group.parentElement!.getAttribute('aria-labelledby')!;
  const saved: string[] | undefined = history.state?.questionPanels;
  function remember() {
    const questionPanels = groups.filter(group => group.open).map(key);
    history.replaceState({ ...history.state, questionPanels }, '');
  }
  window.addEventListener('pagehide', remember);
  for (const group of groups) {
    if (saved) group.open = saved.includes(key(group));
    else if (location.hash === '#journal-results' && group.classList.contains('journal-more')) group.open = true;
    group.addEventListener('toggle', remember);
  }
}

export function setupDirectory(page: QuestionPage) {
  const directory = document.querySelector<HTMLElement>('.journal');
  if (!directory) {
    // Respect the original breadcrumb on direct visits and in new tabs.
    const path = questionPath({ ...page, slug: undefined });
    const referring = document.referrer && new URL(document.referrer);
    if (!location.hash && referring && referring.origin === location.origin && referring.pathname === path && history.length > 1) {
      const trail = document.querySelector<HTMLAnchorElement>(
        '[class*="_breadcrumb"] a[href="' + path + '"]');
      trail?.addEventListener('click', event => {
        if (location.hash || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        history.back();
      });
    }
    return;
  }

  const language = document.querySelector<HTMLAnchorElement>('header .blog-language');
  language?.addEventListener('click', () => { language.search = location.search; });
  if (page.section === 'faq') setupFaqCategories(directory);
  else setupQuestionPanels(directory);
  setupPicks(directory);
  const loading = directory.querySelector<HTMLElement>('.journal-loading')!;
  const form = directory.querySelector('form')!;
  const input = form.querySelector('input')!;
  form.addEventListener('submit', () => {
    input.value = input.value.trim();
    loading.hidden = false;
  });
  directory.querySelector('.journal-clear')!.addEventListener('click', event => {
    if (directory.dataset.term) return;
    event.preventDefault();
    input.value = '';
    input.focus();
  });
  directory.querySelector<HTMLElement>('.journal-pager')?.addEventListener('click', event => {
    if ((event.target as Element).closest('a') && !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
      loading.hidden = false;
    }
  });
  window.addEventListener('pageshow', () => { loading.hidden = true; });
  if (directory.querySelector('[data-headline]')) resolveHeadlines(directory);
}
