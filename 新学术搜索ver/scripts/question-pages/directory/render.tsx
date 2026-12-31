import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown, ChevronLeft, ChevronRight, FilePenLine, FileSearch, Landmark, Languages, Radio, Search, UsersRound, X } from 'lucide-react';
import { academicResources } from '../../../src/components/feature-seo/academicResources';
import { imageFeatureOrigin } from '../../../src/components/feature-seo/routes';
import { questionPath, type QuestionPage } from '../../../src/components/questions/routes';
import { readList, type DirectoryList } from './read';
import zhResearch from './zh-research.json';
import zhFaq from './zh-faq.json';
import zhBlog from './zh-user-blog.json';
import enResearch from './en-research.json';
import enFaq from './en-faq.json';
import enBlog from './en-user-blog.json';
import zhInsights from './zh-blog.json';
import enInsights from './en-blog.json';
import english from './en-index.json';
import headlines from './titles.json';
import insightHeadlines from './blog-titles.json';
import { Artwork } from './Artwork';
import { questionHead } from '../metadata';
import { answers, cachedList } from '../oss/library';
import { readingOrder } from './order';
import { readingIssue } from './reading';
import { ReadingAction } from '../ReadingAction';
import faqTasks from './faq-tasks.json';

const editions = {
  zh: { research: zhResearch, faq: zhFaq, 'user-blog': zhBlog, blog: zhInsights },
  en: { research: enResearch, faq: enFaq, 'user-blog': enBlog, blog: enInsights },
};

export function directoryTitle({ locale, section }: QuestionPage) {
  return editions[locale][section].title;
}

// Prefix changes switch the site language, not the edition of a paper.
// The same article can also appear in the archive, search and other topics.
export const localPosts = new Map<string, { id: string; image: string; href: string }>();
for (const [locale, edition] of Object.entries(editions)) {
  for (const issue of [edition.blog, edition['user-blog']]) {
    const { lead, topics } = issue;
    const { archive = [] }: { lead: typeof lead; archive?: typeof zhBlog.archive } = issue;
    for (const { image, href } of [lead, ...topics.flatMap(t => t.stories), ...archive]) {
      localPosts.set(href.slice(3), { id: locale + '-' + image, image, href });
    }
  }
}

// The Chinese index paired some original paper titles with adjacent links.
// The English index agrees with the matching articles on all featured slugs.
// Bind a search hit by exact paper title, never by ordinal or inferred keywords.
const insightPapers = new Map(english.posts.map(({ href, title }) =>
  [href.replace('/en/blog/', '/zh/blog/').replace(/\/eng$/, '/zho'), title] as const));
const insightLinks = new Map([...insightPapers].map(([href, title]) => [title, href]));

function correctSearchLink(post: DirectoryList['posts'][number]) {
  const href = insightLinks.get(post.title);
  if (!href || href === post.href || !insightPapers.has(post.href)) return post;
  return localPosts.has(href.slice(3)) || localPosts.has(post.href.slice(3)) ? { ...post, href } : post;
}

const directoryLabels = {
  research: { all: ['全部问题', 'All questions'], more: ['更多问题', 'More questions'], search: ['搜索研究问题', 'Search research questions'] },
  'user-blog': { all: ['全部分享', 'All papers'], more: ['更多分享', 'More papers'], search: ['搜索用户分享', 'Search community papers'] },
  blog: { all: ['全部解读', 'All insights'], more: ['更多解读', 'More insights'], search: ['搜索论文解读', 'Search insights'] },
  faq: { all: ['全部问题', 'All questions'], search: ['搜索问题或关键词', 'Search questions or keywords'] },
};

// H1 snapshots keyed by exact href, not by position in the upstream list.
// The /blog index sometimes pairs a paper title with its neighbor's URL;
// the actual article heading is authoritative for the pinned cover and link.
// No article fan-out when rendering, searching or compiling the directory.
const titles = new Map<string, string>();
for (const [language, edition] of Object.entries(editions)) {
  for (const { lead } of [edition.research, edition.blog, edition['user-blog']]) titles.set(lead.href, lead.headline.join(''));
}
for (const [href, title] of Object.entries({ ...headlines, ...insightHeadlines })) titles.set(href, title);

// The object-backed edition supersedes archived H1s, including for search.
for (const [language, edition] of Object.entries(answers)) {
  for (const section of ['research', 'faq'] as const) {
    for (const answer of Object.values(edition[section])) {
      titles.set('/' + language + '/' + section + '/' + answer.slug, answer.title);
    }
  }
}

export type DirectoryRequest = { term: string; number: string; topic?: string | null; failed?: boolean; paged?: boolean };
type Props = { page: QuestionPage; list: DirectoryList; request?: DirectoryRequest };

function Pager({ pages, zh }: { pages: DirectoryList['pages']; zh: boolean }) {
  if (!pages.length) return null;
  return <nav className="journal-pager" aria-label="Pagination">
    {pages.map(({ href, title, active }, i) => {
      const prev = title === '‹' || title === '←';
      const next = title === '›' || title === '→';
      const label = prev ? (zh ? '上一页' : 'Previous page') : next ? (zh ? '下一页' : 'Next page') : undefined;
      const content = prev ? <ChevronLeft size={19}/> : next ? <ChevronRight size={19}/> : title;
      return href
        ? <a key={i} href={href} rel={next ? 'next' : prev ? 'prev' : undefined} aria-label={label}
            aria-current={active ? 'page' : undefined}>{content}</a>
        : <span key={i} aria-current={active ? 'page' : undefined} aria-hidden={!active}>{content}</span>;
    })}
  </nav>;
}

type Story = ReturnType<typeof readingOrder>[number];

const taskIcons = {
  access: FileSearch, language: Languages, writing: FilePenLine,
  collaboration: UsersRound, reach: Radio, funding: Landmark,
};

const resourceArt = {
  research: ['butterfly.webp', '查阅研究问题', 'Explore research questions'],
  blog: ['aletheia.webp', '读懂论文方法与发现', 'Explore paper insights'],
  'user-blog': ['writing.webp', '浏览读者笔记', 'Browse community papers'],
  faq: ['lens.svg', '查找常见问题解答', 'Find answers in the FAQ'],
} as const;
const previewCount = 5;

function ExploreResources({ locale, section }: QuestionPage) {
  const links = academicResources(locale).filter(({ slug }) => slug !== section && slug in resourceArt);
  return <nav id="explore-resources" className="journal-explore" aria-labelledby="explore-title">
    <h2 id="explore-title">{locale === 'zh' ? '探索更多资源' : 'Explore more resources'}</h2>
    {links.map(({ href, slug }) => {
      const [cover, zh, en] = resourceArt[slug as keyof typeof resourceArt];
      return <a key={href} href={href}>
        <span className="explore-cover"><img src={'/question-pages/covers/' + cover} alt="" loading="lazy"/></span>
        <span>{locale === 'zh' ? zh : en}</span>
        <ArrowRight size={21} strokeWidth={1.7} aria-hidden="true"/>
      </a>;
    })}
  </nav>;
}

function FaqIndex({ locale, articles, entry }: {
  locale: QuestionPage['locale']; articles: Story[]; entry: (article: Story) => React.ReactElement;
}) {
  const questions = new Map(articles.map(article => [article.href, article]));
  const tasks = faqTasks.map(({ id, zh, en, slugs }) => {
    const rows = slugs.flatMap(slug => {
      const href = '/' + locale + '/faq/' + slug;
      const question = questions.get(href);
      if (!question) return [];
      questions.delete(href);
      return [question];
    });
    return { id, title: locale === 'zh' ? zh : en, rows };
  }).filter(task => task.rows.length);
  if (questions.size) tasks.push({
    id: 'other', title: locale === 'zh' ? '其他问题' : 'Other questions', rows: [...questions.values()],
  });
  return <div className="faq-tasks">
    <nav className="faq-categories" aria-label={locale === 'zh' ? '问题分类' : 'Question categories'}>
      {tasks.map(({ id, title }) => {
        const Icon = taskIcons[id as keyof typeof taskIcons] ?? BookOpen;
        return <a key={id} id={'faq-tab-' + id} href={'#' + id}>
          <Icon size={22} strokeWidth={1.7} aria-hidden="true"/>{title}
        </a>;
      })}
    </nav>
    <div className="faq-answers">
      {tasks.map(({ id, title, rows }) =>
        <section id={id} key={id} aria-labelledby={id + '-title'}>
          <h2 id={id + '-title'}>{title}</h2>
          <div className="journal-index">{rows.map(entry)}</div>
        </section>)}
    </div>
  </div>;
}

export function Directory({ page, list, request }: Props) {
  const { section, locale } = page;
  const zh = locale === 'zh';
  const counterpart: QuestionPage = { locale, section: section === 'user-blog' ? 'blog' : 'user-blog' };
  const insights = section === 'blog';
  const faq = section === 'faq';
  const path = questionPath(page);
  const destination = (href: string) => insights && !localPosts.has(href.slice(3)) ? imageFeatureOrigin + href : href;
  const { title } = editions[locale][section];
  const issue = readingIssue(locale, section);
  const feature = section === 'faq' ? null : editions[locale][section];
  const { term, number, failed: offline } = request ?? { term: list.term, number: '1' };
  const front = !offline && !term && number === '1' && !request?.paged;
  const intro = section === 'research'
    ? (zh ? '你关心的问题，研究怎么说？' : 'What does the evidence say?')
    : issue?.intro;
  const subtitle = front && intro && <p className="journal-subtitle">{intro}</p>;
  const labels = directoryLabels[section];
  const all = labels.all[zh ? 0 : 1];
  const search = labels.search[zh ? 0 : 1];
  const itemClass = faq ? 'FAQList_faq-item__0c_7r' : 'List_research-item__Jo7jB';
  const query = term.trim().toLowerCase();
  // The public search indexes paper names / URL words, not necessarily the
  // localized headlines. Keep every remote result and its original pagination.
  const headlineMatches = query && number === '1' && (offline || !list.posts.length || (faq && !list.pages.length))
    ? [...titles].filter(([href, text]) => href.startsWith(path + '/') && text.toLowerCase().includes(query))
        .map(([href, title]) => ({ href, title })) : [];
  const failed = offline && !headlineMatches.length;
  const remote = offline ? [] : query && zh && insights ? list.posts.map(correctSearchLink) : list.posts;
  // The pinned issue includes papers beyond the public index snapshot. Merge
  // local editions by permalink, preserving every upstream page and its pager.
  const posts = [...headlineMatches, ...remote.filter(post => !headlineMatches.some(hit => hit.href === post.href))];
  if (insights && issue && number === '1' && !failed) {
    for (const { href } of issue.stories) {
      const title = titles.get(href);
      if (title && (!query || title.toLowerCase().includes(query)) && !posts.some(post => post.href === href)) {
        posts.push({ href, title });
      }
    }
  }
  const lead = front && feature ? feature.lead : null;
  const topics = feature && !failed && !term && posts.length ? feature.topics : [];
  const selection = new Map(topics.flatMap(({ id, stories }) =>
    stories.map(({ href, deck, image }, rank) => [href, { id, deck, image, rank }] as const)));
  const trail = front ? issue?.trail(request?.topic) : undefined;
  const current = trail ?? topics.find(({ id }) => id === request?.topic) ?? topics[0];
  const articles = readingOrder(posts.map(({ href, title }) => ({ href, title: titles.get(href) || title })),
    section, query, selection);
  const overview = front ? issue?.highlights : undefined;
  const select = (stories: { href: string }[]) => stories.map(({ href }) => articles.find(a => a.href === href)!);
  const picks = current && front ? select(current === topics[0] && overview ? overview : current.stories) : [];
  const index = articles.filter(a => a.href !== lead?.href && !picks.includes(a));
  const topic = current && current !== topics[0] ? current.id : undefined;
  if (topic) index.sort((a, b) => Number(b.cluster === topic) - Number(a.cluster === topic));
  const fold = front && !faq && index.length > previewCount;
  const pages = list.pages.map(page => {
    if (!page.href) return page;
    let href = page.href;
    if (number !== '1' && !term && !faq && href === path) href += '?page=1';
    if (topic && !trail) href += (href.includes('?') ? '&' : '?') + 'topic=' + topic;
    return { ...page, href };
  });
  const choices = (trail ? [...topics, trail] : topics).map(({ id, label }) =>
    <button key={id} type={issue ? 'submit' : 'button'} data-pick={id}
      name={issue ? 'topic' : undefined} value={issue ? id : undefined}
      data-selection={id === trail?.id ? picks.map(pick => pick.order).join(' ')
        : id === 'picks' && overview ? select(overview).map(pick => pick.order).join(' ') : undefined}
      aria-controls={front ? 'journal-picks journal-results' : 'journal-results'}
      aria-pressed={id === current.id}>{!front && id === 'picks' && !zh ? 'All topics' : label}</button>);
  const controls = issue
    ? <form className="journal-topics" action={path + (front ? '#journal-curation' : '#journal-library')}
        method="get" aria-label={zh ? '主题' : 'Topics'}>
        {!front && <input type="hidden" name="page" value={number}/>}
        {choices}
      </form>
    : <div className="journal-topics" role="group" aria-label={zh ? '主题' : 'Topics'}>{choices}</div>;

  function entry({ href, title, order, cluster }: Story) {
    const pick = front && selection.get(href);
    return <a key={href} className={itemClass} href={destination(href)} data-order={order} data-cluster={cluster}
      data-headline={!faq && !insights && !titles.has(href) ? '' : undefined}
      data-topic={pick ? pick.id : undefined} data-rank={pick ? pick.rank : undefined}>
      {pick && <Artwork image={pick.image} locale={locale}/>}
      <span className="journal-story-title">{title}</span>
      {pick && <span className="journal-deck">{pick.deck}</span>}
      <ArrowUpRight size={17} strokeWidth={1.6} aria-hidden="true"/>
    </a>;
  }

  const heading = front && 'more' in labels ? labels.more[zh ? 0 : 1]
    : headlineMatches.length && !remote.length ? (zh ? '目录标题匹配' : 'Matching headlines')
    : term ? (zh ? '搜索结果' : 'Search results') : (zh ? '第 ' + number + ' 页' : 'Page ' + number);
  const reset = !front && <a href={path}>{all}<ArrowRight size={16} aria-hidden="true"/></a>;
  const results = !(front && faq) && !failed && articles.length > 0 && <>
    {!front && topics.length > 0 && controls}
    <div id="journal-results" className="journal-index">
      {(fold ? index.slice(0, previewCount) : index).map(entry)}
    </div>
    {fold && <details className="journal-more">
      <summary>
        <span>{zh ? '展开全部 ' + index.length + ' 条' : 'Show all ' + index.length}</span>
        <span>{zh ? '收起' : 'Show less'}</span>
        <ChevronDown size={18} aria-hidden="true"/>
      </summary>
      <div className="journal-index">{index.slice(previewCount).map(entry)}</div>
    </details>}
    {!headlineMatches.length && <Pager pages={pages} zh={zh}/>}
  </>;

  return <main className="journal" data-section={section} data-number={number} data-term={term}>
    <div className="journal-masthead">
      {issue ? <div className="journal-edition">
        <div className="journal-name">
          <a href={path} aria-current="page">{title}</a>
          <a href={questionPath(counterpart)} className="journal-trends">
            {directoryTitle(counterpart)}<ArrowUpRight size={15} aria-hidden="true"/>
          </a>
        </div>
        <h1>{issue.heading[0]}<span>{issue.heading[1]}</span>{issue.heading[2]}</h1>
        {subtitle}
      </div> : <div className="journal-name"><h1>{title}</h1>{subtitle}</div>}
      <form className="journal-search" action={path} method="get" role="search">
        <button type="submit" aria-label={zh ? '搜索' : 'Search'}><Search size={19} strokeWidth={1.7}/></button>
        <input type="search" name="q" placeholder={search} aria-label={search} defaultValue={term}/>
        <a href={path} className="journal-clear" aria-label={zh ? '清除搜索' : 'Clear search'}><X size={18}/></a>
      </form>
    </div>
    <div className="journal-loading" role="status" hidden>{zh ? '正在加载…' : 'Loading…'}</div>
    {lead && <>
      <a className={itemClass + ' journal-lead'} href={destination(lead.href)}>
        <div className="journal-intro">
          {lead.theme && <span className="journal-theme">{lead.theme}</span>}
          <h2>{lead.headline.map((part, i) =>
            <span key={i} className={!lead.theme && i === 0 ? 'journal-theme' : undefined}>{part}</span>)}</h2>
          <p>{lead.deck}</p>
          <span className="journal-read">{zh ? '阅读全文' : 'Read more'}<ArrowRight size={20} strokeWidth={1.7} aria-hidden="true"/></span>
        </div>
        <Artwork image={lead.image} locale={locale} lead={insights ? 'webp' : 'svg'}/>
      </a>
      <section className="journal-curation" aria-labelledby="journal-curation">
        <div className="journal-bar">
          <h2 id="journal-curation">{zh ? '主题精选' : 'Editor’s picks'}</h2>
          {controls}
        </div>
        <div className="journal-picks" id="journal-picks" aria-live="polite">{picks.map(entry)}</div>
      </section>
      {issue && <ReadingAction {...page}/>}
    </>}
    {front && faq && <>
      <FaqIndex locale={locale} articles={articles} entry={entry}/>
      {list.pages.length > 0 && <div className="faq-archive">
        <h2>{all}</h2>
        <Pager pages={list.pages} zh={zh}/>
      </div>}
    </>}
    {results && <section className="journal-library" aria-labelledby="journal-library">
      <div className="journal-bar"><h2 id="journal-library">{heading}</h2>{reset}</div>
      {results}
    </section>}
    {(failed || !articles.length) && <div className="journal-notice" role={failed ? 'alert' : 'status'}>
      <h2>{failed ? (zh ? '暂时无法加载，稍后再试' : 'Couldn’t load this page')
        : (zh ? '没有找到匹配的内容' : 'No results found')}</h2>
      {failed && <a href={path + '?' + new URLSearchParams({ q: term, page: number })}>{zh ? '重试' : 'Retry'}</a>}
      <a href={path}>{all}<ArrowRight size={16} aria-hidden="true"/></a>
    </div>}
    <ExploreResources {...page}/>
  </main>;
}

// Live search and pagination keep the same editorial description as the front page.
export function renderDirectory(page: QuestionPage, fragment: string, request?: DirectoryRequest) {
  const list = request?.failed ? cachedList(page)
    : (request?.term ? undefined : cachedList(page, request?.number)) ?? readList(fragment, page);
  if (!list) return null;
  const zh = page.locale === 'zh';
  const meta = page.section === 'faq'
    ? questionHead(page,
        zh ? '学术研究常见问题：文献检索、阅读与写作' : 'Research FAQ: Finding, reading and writing papers',
        zh ? '按任务查找解答：获取论文全文、阅读外文文献、使用学术数据库、解释术语、撰写论文和开展国际合作。'
          : 'Find answers about full-text access, reading papers in another language, academic databases, terminology, writing and international collaboration.',
        zh ? ['学术研究', '文献检索', '论文阅读', '学术写作'] : ['Research FAQ', 'literature search', 'reading papers', 'academic writing'], request)
    : questionHead(page,
        zh ? '研究问题与循证解答' : 'Research questions and evidence-based answers',
        zh ? '按主题查找研究问题，比较不同研究的结论与实验条件，回到原始文献核对证据。'
          : 'Browse research questions by topic, compare findings and study conditions, and check the evidence in the original papers.',
        zh ? ['研究问题', '循证解答', '论文证据'] : ['Research questions', 'evidence', 'research findings'], request);
  return meta + renderToStaticMarkup(
    <div className="List_container__5WzOT">
      <div className="List_header-wrapper__S5jh9"><header/><div className="Header_header-spacer__Uhs11" aria-hidden="true"/></div>
      <div className="List_content__QxMEB"><Directory page={page} list={list} request={request}/></div>
      <footer/>
    </div>
  );
}
