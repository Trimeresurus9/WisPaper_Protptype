// Run after npm run build. FEATURE_TEST_OUT_DIR can point to an isolated build.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { request } from 'node:http';
import { after, before, test } from 'node:test';
import { preview } from 'vite';

let server;
let port;
before(async () => {
  server = await preview({
    build: { outDir: process.env.FEATURE_TEST_OUT_DIR || 'build' },
    preview: { host: '127.0.0.1', port: 0, open: false },
    logLevel: 'error',
  });
  port = server.httpServer.address().port;
});
after(() => new Promise(resolve => server.httpServer.close(resolve)));

function fetchPage(path, host = 'localhost') {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, path, headers: { Host: host } }, response => {
      response.setEncoding('utf8');
      const parts = [];
      response.on('data', part => parts.push(part));
      response.on('end', () => resolve({ status: response.statusCode, html: parts.join('') }));
    });
    req.on('error', reject);
    req.end();
  });
}

const features = ['paper-review', 'idea-discovery', 'literature-review', 'nsfc-proposal'];
// Pages moved to the conversion-first template (case wall, tutorial, closing input).
const casePages = [...features];
// Pages still on the step-by-step case template.
const walkthroughPages = features.filter(feature => !casePages.includes(feature));
const editions = [
  { host: 'www.wispaper.ai', locale: 'zh', name: 'WisPaper' },
  { host: 'www.wispaper.ai', locale: 'en', name: 'WisPaper' },
  { host: 'qiewenpaper.com', locale: 'zh', name: '切问学术' },
];

test('Vercel feature rewrites serve every built feature on each brand route', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const [prefix, destination] of [
    ['/zh/', '/feature-pages/qiewen/zh/:feature.html'],
    ['/:locale(en|zh)/', '/feature-pages/wispaper/:locale/:feature.html'],
    ['/qiewen/zh/', '/feature-pages/qiewen/zh/:feature.html'],
  ]) {
    const rule = config.rewrites.find(({ source }) => source.startsWith(prefix + ':feature('));
    assert.equal(rule?.destination, destination);
    const pattern = new RegExp('^(?:' + rule.source.slice((prefix + ':feature(').length, -1) + ')$');
    for (const slug of features) assert.ok(pattern.test(slug), prefix + slug);
  }
});

for (const { host, locale, name } of editions) {
  test(host + ' /' + locale + ' serves crawlable HTML for every feature', async () => {
    for (const feature of features) {
      const path = '/' + locale + '/' + feature;
      const { status, html } = await fetchPage(path, host);
      assert.equal(status, 200, path);
      assert.match(html, /<h1[ >]/);
      assert.match(html, /<form[ >]/);
      assert.match(html, /<summary[ >]/);
      for (const section of [casePages.includes(feature) ? 'fs-cases' : 'case-workbench', 'fs-faq']) {
        assert.ok(html.includes('id="' + section + '"'), path + '#' + section);
      }
      assert.ok(html.includes('<link rel="canonical" href="https://' + host + path + '"'));
      assert.ok(html.includes('<html lang="' + (locale === 'zh' ? 'zh-CN' : 'en') + '"'));
      assert.ok(html.includes(name + '</title>'));
      assert.equal(/hrefLang="en"/i.test(html), host === 'www.wispaper.ai');
      assert.doesNotMatch(html, /content="noindex/i);
    }
    const sitemap = (await fetchPage('/sitemap-features.xml', host)).html;
    for (const feature of features) assert.ok(sitemap.includes('https://' + host + '/' + locale + '/' + feature + '</loc>'));
    assert.equal((sitemap.match(/<loc>/g) || []).length, features.length * (host === 'www.wispaper.ai' ? 2 : 1));
  });
}

function caseSection(html) {
  const section = html.match(/<section\b[^>]+id="case-workbench"[\s\S]*?<div class="fs-guide">/)?.[0];
  assert.ok(section);
  return section;
}

test('the hero offers one input, one submit action and optional chips before the case steps', async () => {
  for (const { host, locale } of editions) {
    for (const slug of features) {
      const { html } = await fetchPage('/' + locale + '/' + slug, host);
      const caseStart = casePages.includes(slug) ? html.indexOf('<section class="v2-cases"') : html.indexOf(caseSection(html));
      assert.ok(caseStart > 0, slug);
      const main = html.slice(html.indexOf('<main>'), caseStart);
      assert.ok(main.includes('class="fs-hero"'));
      const hero = main.replace(/<dialog\b[\s\S]*?<\/dialog>/g, '');
      assert.equal((hero.match(/<(?:input|textarea)\b/g) || []).length, 1, slug);
      assert.equal((hero.match(/<button\b[^>]*type="submit"/g) || []).length, 1, slug);
      // Every other hero button is an example or task chip that fills the form without submitting it.
      const buttons = hero.match(/<button\b[^>]*>/g) || [];
      for (const button of buttons) assert.match(button, /type="(?:submit|button)"/, slug);
      // On the case-wall template the cases replace the chips.
      const chips = buttons.filter(button => button.includes('fs-chip')).length;
      assert.ok(casePages.includes(slug) ? chips === 0 : chips >= 2, slug + ' chips');
      assert.match(hero, /class="fs-subtitle"/, slug);
      assert.doesNotMatch(hero, /<a\b|<img\b|<article\b|<select\b|<fieldset\b|fs-reading-links/);
    }
  }
});

test('case walls cite verified replays and label their source in each edition', async () => {
  const wp = 'https://www.wispaper.ai/app/agent/';
  const qw = 'https://qiewenpaper.com/app/agent/';
  const expected = {
    wispaper: {
      'literature-review': ['e60bed7d-e235-4fbd-920b-510d4784dbff', 'a7f01cb9-f86c-471f-b307-d79f9d839dea', '8f681472-691e-42da-bc4a-7adb4ab4ec01'],
      'idea-discovery': ['0ea48e0e-f18f-4f5f-b783-6b67a764e2be', '317b7d5f-f51d-4898-ae60-ab3a1a511b1d', 'e4257c81-10dc-422c-b857-a93793601661'],
      'paper-review': ['fb73c55c-6502-4251-8832-5f4d5e993708', 'a7f01cb9-f86c-471f-b307-d79f9d839dea'],
      'nsfc-proposal': ['6d35a223-2ee2-42c6-bddd-5a58852d63b5'],
    },
    qiewen: {
      'literature-review': ['3f001d71-68ac-4613-9903-ba71705828ed', 'cb94fd9d-7f64-45f6-b8fb-4bcc4f3fcef0'],
      'idea-discovery': ['e1943646-356b-4c46-b5dd-70dd5837c448', '7b392c44-b0c3-45e1-9688-5c09bbd69038', '2a4ccfc4-d11a-4147-bcff-ec23a1719547'],
      'paper-review': [wp + 'fb73c55c-6502-4251-8832-5f4d5e993708'],
      'nsfc-proposal': ['ea004b93-b949-40ad-bd80-54168385b2a5'],
    },
  };
  for (const { host, locale } of editions) {
    const brand = host === 'qiewenpaper.com' ? 'qiewen' : 'wispaper';
    for (const feature of features) {
      const path = '/' + locale + '/' + feature;
      const { html } = await fetchPage(path, host);
      const wall = html.match(/<section class="v2-cases"[\s\S]*?<\/section>/)?.[0];
      assert.ok(wall, path);
      assert.ok((wall.match(/<li class="v2-case"/g) || []).length >= 2, path + ' cards');
      for (const ref of expected[brand][feature]) {
        const url = ref.startsWith('https://') ? ref : (brand === 'qiewen' ? qw : wp) + ref;
        assert.ok(wall.includes('href="' + url + '"'), path + ' ' + ref);
      }
      // Chinese WisPaper pages point to English replays and say so; 切问 never names the sister brand.
      if (locale === 'zh' && wall.includes(wp)) assert.match(wall, /查看英文(?:原始)?回放/, path);
      for (const button of wall.match(/<button\b[^>]*>/g) || []) assert.match(button, /type="button"/, path);
    }
  }
});

test('case photos are served as local WebP assets and attached to the matching case', async () => {
  for (const name of ['hydrangea', 'marine-clouds', 'industrial']) {
    const response = await fetchPage('/feature-seo/cases/' + name + '.webp');
    assert.equal(response.status, 200);
    assert.ok(response.html.startsWith('RIFF') && response.html.slice(0, 16).includes('WEBP'), name);
  }
  for (const { host, locale } of editions) {
    const qiewen = host === 'qiewenpaper.com';
    for (const slug of walkthroughPages) {
      const { html } = await fetchPage('/' + locale + '/' + slug, host);
      let expected;
      if (slug === 'idea-discovery') expected = qiewen ? 'industrial' : 'hydrangea';
      if (slug === 'literature-review' && !qiewen) expected = 'marine-clouds';
      const photo = caseSection(html).match(/<img\b[^>]+src="\/feature-seo\/cases\/([^"]+)"/)?.[1];
      assert.equal(photo, expected && expected + '.webp', host + '/' + locale + '/' + slug);
    }
  }
});

test('public copy explains each case without internal workflow filenames', async () => {
  const internalFilename = /\b(?:SKILL\.md|[a-z\d]+(?:_[a-z\d]+)+\.(?:md|csv))\b/i;
  for (const { host, locale } of editions) {
    for (const slug of [...features, 'survey', 'scholar-search', 'learn/research-topic-ideas']) {
      const path = '/' + locale + '/' + slug;
      const { status, html } = await fetchPage(path, host);
      assert.equal(status, 200, host + path);
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
      assert.ok(main, host + path);
      // Include dialog copy, collapsed questions and the pre-rendered case sections.
      const copy = main.replace(/<[^>]+>/g, ' ');
      assert.doesNotMatch(copy, internalFilename, host + path);
    }
  }
});

test('literature review offers quick AI Survey and deep mode in the next step', async () => {
  for (const { host, locale } of editions) {
    for (const feature of features) {
      const { html } = await fetchPage('/' + locale + '/' + feature, host);
      const settings = html.match(/<dialog\b[^>]*id="fs-task-settings"[^>]*>[\s\S]*?<\/dialog>/)?.[0] || '';
      const radios = settings.match(/<input\b[^>]*name="reviewMode"[^>]*>/g) || [];
      if (feature !== 'literature-review') {
        assert.equal(radios.length, 0);
        continue;
      }
      assert.equal(radios.length, 2);
      const quick = radios.find(input => input.includes('value="quick"'));
      const deep = radios.find(input => input.includes('value="deep"'));
      assert.ok(quick && deep);
      assert.match(quick, /\bchecked\b/);
      assert.doesNotMatch(deep, /\bchecked\b/);
      assert.match(settings, /AI Survey/);
    }
  }
});

test('NSFC proposal starts from a topic without requiring a manuscript', async () => {
  for (const { host, locale } of editions) {
    const { html } = await fetchPage('/' + locale + '/nsfc-proposal', host);
    const form = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/)?.[0];
    assert.ok(form);
    assert.match(form, /<textarea\b[^>]*id="fs-topic"/);
    assert.doesNotMatch(form, /type="file"|name="reviewMode"/);
    const settings = html.match(/<dialog\b[^>]*id="fs-task-settings"[^>]*>[\s\S]*?<\/dialog>/)?.[0];
    assert.ok(settings);
    for (const scope of ['draft', 'chapter', 'abstract', 'length']) {
      assert.ok(settings.includes('<option value="' + scope + '"'), scope);
    }
  }
});

test('local Qiewen preview uses the same canonical as the public host', async () => {
  const path = '/zh/paper-review';
  const local = await fetchPage('/qiewen' + path);
  const hosted = await fetchPage(path, 'qiewenpaper.com');
  assert.equal(local.status, 200);
  assert.equal(local.html, hosted.html);
  assert.equal((await fetchPage('/en/paper-review', 'qiewenpaper.com')).status, 404);
});

test('切问 pages do not mention WisPaper in crawlable copy or metadata', async () => {
  for (const feature of features) {
    const { html } = await fetchPage('/zh/' + feature, 'qiewenpaper.com');
    const visible = html.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/href="[^"]*"/g, '');
    assert.doesNotMatch(visible, /WisPaper/i, feature);
  }
});

test('each page carries structured data and social preview tags', async () => {
  for (const { host, locale } of editions) {
    for (const feature of features) {
      const { html } = await fetchPage('/' + locale + '/' + feature, host);
      const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
      assert.ok(json, feature);
      const types = JSON.parse(json)['@graph'].map(node => node['@type']);
      for (const type of ['Organization', 'WebApplication', 'BreadcrumbList', 'FAQPage']) assert.ok(types.includes(type), feature + ' ' + type);
      assert.match(html, /<meta property="og:image" content="https:\/\//);
      assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
    }
  }
});

test('search engines retain each brand’s crawl rules', async () => {
  const wis = (await fetchPage('/robots.txt', 'www.wispaper.ai')).html;
  const qiewen = (await fetchPage('/robots.txt', 'qiewenpaper.com')).html;
  assert.match(wis, /User-agent: Baiduspider\nDisallow: \/\n/);
  assert.match(qiewen, /User-agent: Googlebot\nDisallow: \/\n/);
  assert.match(qiewen, /Disallow: \/zh\/faq\//);
});

test('preview home and source pages expose contextual links without JavaScript', async () => {
  for (const prefix of ['/en', '/zh', '/qiewen/zh']) {
    const home = (await fetchPage(prefix + '/home')).html;
    for (const slug of features) assert.ok(home.includes('href="./' + slug + '"'));
    for (const [path, destination] of [
      ['scholar-search', './literature-review'],
      ['survey', './literature-review'],
      ['learn/research-topic-ideas', '../idea-discovery'],
    ]) {
      assert.ok(home.includes('href="./' + path + '"'));
      const source = await fetchPage(prefix + '/' + path);
      assert.equal(source.status, 200);
      assert.ok(source.html.includes('href="' + destination + '"'));
    }
  }
});

test('all three case steps and their evidence can be read in order before hydration', async () => {
  for (const { host, locale } of editions) {
    for (const feature of features) {
      const path = '/' + locale + '/' + feature;
      const { html } = await fetchPage(path, host);
      assert.equal((html.match(/<h1\b/g) || []).length, 1, path);
      if (!casePages.includes(feature)) {
        const steps = caseSection(html);
        assert.match(steps, /<ol\b/);
        assert.equal((steps.match(/<li class="cwb-step"/g) || []).length, 3);
        assert.equal((steps.match(/<div class="cwb-example"/g) || []).length, 3);
        assert.doesNotMatch(steps, /\shidden(?:=|[\s>])|aria-pressed=/);
      }
      const links = html.match(/<div class="fs-guide-links">([\s\S]*?)<\/div>/)?.[1];
      assert.ok(links, path);
      for (const [, relative] of links.matchAll(/href="(\.\/[^"]+)"/g)) {
        const destination = new URL(relative, 'https://' + host + path);
        assert.equal((await fetchPage(destination.pathname, host)).status, 200, destination.href);
      }
    }
  }
});

test('the case window replays each case as a workspace: request, agent steps, answer and the side panel', async () => {
  // Papers shown in each replay's search-results panel, read from the replay itself.
  const papers = {
    'literature-review': { wispaper: 'A performance validation of six commercial wrist-worn wearable sleep-tracking devices', qiewen: 'FedHPD: Heterogeneous Federated Reinforcement Learning via Policy Distillation' },
    'paper-review': { wispaper: 'Reversible Instance Normalization for Accurate Time-Series Forecasting', qiewen: 'Reversible Instance Normalization for Accurate Time-Series Forecasting' },
  };
  for (const { host, locale } of editions) {
    const brand = host === 'qiewenpaper.com' ? 'qiewen' : 'wispaper';
    for (const feature of features) {
      const path = '/' + locale + '/' + feature;
      const { html } = await fetchPage(path, host);
      const studio = html.match(/<section class="v2-cases"[\s\S]*?<\/section>/)?.[0];
      assert.ok(studio, path);
      const tabs = (studio.match(/role="tab"/g) || []).length;
      const panels = (studio.match(/class="v2-case-panel"/g) || []).length;
      const soon = (studio.match(/data-soon="true"/g) || []).length;
      assert.equal(panels, tabs - soon, path + ' panels');
      // Every case carries all three parts in the static HTML, shown finished.
      for (const part of ['v2-msg v2-msg-user', 'v2-msg v2-msg-agent', 'v2-msg v2-msg-answer']) {
        assert.equal((studio.match(new RegExp('class="' + part + '"', 'g')) || []).length, panels, path + ' ' + part);
      }
      assert.equal((studio.match(/data-stage="2"/g) || []).length, panels, path + ' finished');
      assert.equal((studio.match(/class="v2-case-panel"[^>]*hidden/g) || []).length, panels - 1, path + ' hidden panels');
      // The agent name matches the brand; 切问 pages never show WisPaper.
      assert.match(studio, new RegExp('</span>' + (brand === 'qiewen' ? '切问学术' : 'WisPaper') + '</p>'), path + ' agent name');
      // Side panels show the replay's own search results or plan.
      assert.ok((studio.match(/class="v2-ws-panel"/g) || []).length >= 1, path + ' side panel');
      if (papers[feature]) assert.ok(studio.includes(papers[feature][brand]), path + ' real paper');
      // The tab shows only the case title; the panel has no heading of its own; replay links live in the bar.
      assert.doesNotMatch(studio, /v2-case-tag|v2-case-soon|v2-panel-head|<h3/, path + ' titles only');
      const bar = studio.match(/<div class="v2-window-bar">[\s\S]*?<\/div><div class="v2-studio-body">/)?.[0] || '';
      assert.equal((bar.match(/class="v2-case-replay"/g) || []).length, (studio.match(/class="v2-case-replay"/g) || []).length, path + ' replay in bar');
      assert.doesNotMatch(studio, /v2-stage-nav|v2-stage-label|v2-stage-controls|v2-play|第 \d+ \/ 3 步|Step \d of 3/, path + ' no step UI');
      assert.doesNotMatch(studio, /v2-window-title|(?:WisPaper|切问学术) · /, path + ' no window title');
    }
  }
});

test('case-wall pages show capability demos, the how-to module and a closing input', async () => {
  for (const { host, locale } of editions) {
    for (const feature of features) {
      const path = '/' + locale + '/' + feature;
      const { html } = await fetchPage(path, host);
      // Both output views are in the static HTML, one panel hidden until selected.
      const output = html.match(/<section class="fx-output cap-section"[\s\S]*?<\/section>/)?.[0] || '';
      // Four capability demos, each rendered in its finished state for readers without JavaScript.
      assert.equal((output.match(/<article class="cap-card"/g) || []).length, 4, path + ' capabilities');
      assert.doesNotMatch(output, /data-armed|cap-pause/, path);
      // Supporting detail is drawn as skeleton bars; each card still states its point in text.
      assert.ok((output.match(/class="cap-sk"/g) || []).length >= 4, path + ' skeletons');
      assert.doesNotMatch(html, /aria-label="(?:暂停|播放|Pause|Play)/, path + ' no playback buttons');
      assert.doesNotMatch(html, /v2-case-try/, path + ' try button removed');
      // "How to use" and the tutorial are one module: three steps beside a log of every tutorial step.
      assert.doesNotMatch(html, /class="v2-tutorial"|class="fx-how"/, path + ' merged');
      const flow = html.match(/<section class="flow"[\s\S]*?<\/section>/)?.[0];
      assert.ok(flow, path);
      // Step text · a line with a node per step · content, with no card or controls around the content.
      assert.equal((flow.match(/<h3>/g) || []).length, 3, path + ' three steps');
      assert.equal((flow.match(/class="flow-node ilo-pop"/g) || []).length, 3, path + ' three nodes');
      assert.ok((flow.match(/class="flow-row flow-row-say ilo-item"/g) || []).length >= 5, path + ' tutorial steps');
      assert.match(flow, /class="flow-bubble ilo-item"/, path + ' request');
      assert.match(flow, /class="flow-deliver"/, path + ' deliverable');
      assert.doesNotMatch(flow, /flow-panel|<button/, path + ' no panel or controls');
      // The static HTML is not armed, so readers without JavaScript see the finished timeline.
      assert.doesNotMatch(flow, /data-armed|data-inview/, path + ' not armed');
      const closing = html.match(/<section class="fx-closing"[\s\S]*?<\/section>/)?.[0];
      assert.ok(closing, path);
      if (feature === 'paper-review') assert.match(closing, /<button\b[^>]*type="button"[^>]*v2-closing-upload|v2-closing-upload[^>]*type="button"/, path);
      else {
        assert.match(closing, /<textarea\b[^>]*id="fs-topic-closing"/, path);
        assert.match(closing, /type="submit"/, path);
      }
    }
  }
});

test('the quick-review card on the literature review page shows a public survey taxonomy', async () => {
  const expected = {
    wispaper: { root: 'Hypothesis Generation: Methods, Systems, Applications, and Evaluation', branch: 'Knowledge Graphs and Temporal Graph Methods', url: '/survey/hypothesis-generation-20260210' },
    qiewen: { root: 'Vision-Language and Multimodal AI for Ultrasound Imaging and Medical Robotics', branch: 'Ultrasound Benchmarks, Datasets, and Training Pipelines', url: 'https://qiewenpaper.com/zh/survey/survey-on-ultrasound-vla-and-vlm-articles-20260228' },
  };
  for (const { host, locale } of editions) {
    const brand = host === 'qiewenpaper.com' ? 'qiewen' : 'wispaper';
    const path = '/' + locale + '/literature-review';
    const { html } = await fetchPage(path, host);
    assert.doesNotMatch(html, /<section class="tax"/, path + ' no separate section');
    const cards = [...html.matchAll(/<article class="cap-card"[\s\S]*?<\/article>/g)].map(m => m[0]);
    const second = cards[1] || '';
    assert.match(second, /快速综述 · AI Survey|Quick review · AI Survey/, path + ' second card');
    assert.match(second, /class="cap-tax"/, path + ' taxonomy in card');
    for (const text of [expected[brand].root, expected[brand].branch, expected[brand].url]) assert.ok(second.includes(text), path + ' ' + text);
  }
  for (const feature of ['idea-discovery', 'paper-review', 'nsfc-proposal']) {
    assert.doesNotMatch((await fetchPage('/zh/' + feature)).html, /class="cap-tax"/, feature);
  }
});

test('advantages and audience come before the FAQ and closing input, with search-friendly headings', async () => {
  const headings = {
    'literature-review': { zh: /为什么用 ?(?:WisPaper|切问) ?写文献综述/, en: /Why use WisPaper for your literature review/ },
    'paper-review': { zh: /为什么用 ?(?:WisPaper|切问) ?做投稿前 AI 审稿/, en: /Why use WisPaper for pre-submission peer review/ },
  };
  for (const { host, locale } of editions) {
    for (const feature of features) {
      const path = '/' + locale + '/' + feature;
      const { html } = await fetchPage(path, host);
      const at = name => html.indexOf('<section class="' + name);
      // How-to → advantages → audience → FAQ → closing input.
      const faq = html.indexOf('id="fs-faq"');
      assert.ok(at('v2-advantages') > at('flow') && at('fx-audience') > at('v2-advantages') && faq > at('fx-audience') && at('fx-closing') > faq, path + ' order');
      const advantages = html.match(/<section class="v2-advantages"[\s\S]*?<\/section>/)?.[0] || '';
      assert.match(advantages, /<h3 class="v2-compare-title"/, path + ' comparison heading');
      if (headings[feature]) assert.match(advantages, headings[feature][locale], path + ' heading');
      assert.doesNotMatch(advantages, /我们的优势|Why WisPaper</, path + ' generic heading replaced');
      assert.doesNotMatch(html, /为什么用 切问 /, path + ' spacing');
    }
  }
});

test('the component gallery has its own built entry and is linked from the prototype resource index', async () => {
  const path = '/feature-components.html';
  const { status, html } = await fetchPage(path + '?module=preview&edition=qw-zh');
  assert.equal(status, 200);
  assert.ok(html.includes('id="feature-components-root"'));
  assert.match(html, /<meta name="robots" content="noindex"/);
  const script = html.match(/<script[^>]*type="module"[^>]*src="([^"]+)"/)?.[1];
  assert.ok(script);
  const entry = await fetchPage(script);
  assert.equal(entry.status, 200);
  assert.ok(!entry.html.startsWith('<!doctype'), 'module must resolve to the built client');
  for (const prefix of ['/zh', '/en', '/qiewen/zh']) {
    assert.ok((await fetchPage(prefix + '/home')).html.includes('href="' + path + '"'));
    assert.ok(!(await fetchPage(prefix + '/paper-review')).html.includes('href="' + path + '"'));
  }
});
