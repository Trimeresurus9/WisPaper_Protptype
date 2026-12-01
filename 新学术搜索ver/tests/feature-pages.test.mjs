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
      for (const section of ['case-workbench', 'fs-faq']) {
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
      const caseHtml = caseSection(html);
      const main = html.slice(html.indexOf('<main>'), html.indexOf(caseHtml));
      assert.ok(main.includes('class="fs-hero"'));
      const hero = main.replace(/<dialog\b[\s\S]*?<\/dialog>/g, '');
      assert.equal((hero.match(/<(?:input|textarea)\b/g) || []).length, 1, slug);
      assert.equal((hero.match(/<button\b[^>]*type="submit"/g) || []).length, 1, slug);
      // Every other hero button is an example or task chip that fills the form without submitting it.
      const buttons = hero.match(/<button\b[^>]*>/g) || [];
      for (const button of buttons) assert.match(button, /type="(?:submit|button)"/, slug);
      assert.ok(buttons.filter(button => button.includes('fs-chip')).length >= 2, slug + ' chips');
      assert.match(hero, /class="fs-subtitle"/, slug);
      assert.doesNotMatch(hero, /<a\b|<img\b|<article\b|<select\b|<fieldset\b|fs-reading-links/);
    }
  }
});

test('case steps cite the selected replay and identify its source in each edition', async () => {
  const wpAgent = 'https://www.wispaper.ai/app/agent/';
  const qwAgent = 'https://qiewenpaper.com/app/agent/';
  for (const { host, locale } of editions) {
    const qiewen = host === 'qiewenpaper.com';
    const sources = {
      'idea-discovery': qiewen ? qwAgent + '7a75c20c-a673-44ac-bde2-ecf4da142216' : wpAgent + '317b7d5f-f51d-4898-ae60-ab3a1a511b1d',
      'literature-review': qiewen ? qwAgent + '3f001d71-68ac-4613-9903-ba71705828ed' : wpAgent + '8f681472-691e-42da-bc4a-7adb4ab4ec01',
      'paper-review': wpAgent + 'fb73c55c-6502-4251-8832-5f4d5e993708',
    };
    for (const [feature, source] of Object.entries(sources)) {
      const { html } = await fetchPage('/' + locale + '/' + feature, host);
      const steps = caseSection(html);
      assert.ok(steps.includes('href="' + source + '"'), host + ' ' + feature);
      // 切问 pages never name the sister brand; its review case is labelled by language only.
      const origin = locale === 'en' ? 'WisPaper replay' : source.startsWith(qwAgent) ? '切问 · 中文回放' : qiewen ? '英文原始回放' : 'WisPaper · 英文回放';
      assert.ok(steps.includes(origin));
      assert.doesNotMatch(steps, /aria-haspopup="dialog"/);
    }
    const { html } = await fetchPage('/' + locale + '/nsfc-proposal', host);
    const materials = caseSection(html);
    assert.doesNotMatch(materials, /aria-haspopup="dialog"/);
    const related = qiewen ? qwAgent + 'ea004b93-b949-40ad-bd80-54168385b2a5' : wpAgent + '6d35a223-2ee2-42c6-bddd-5a58852d63b5';
    assert.ok(materials.includes('href="' + related + '"'));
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
    for (const slug of features) {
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
      const steps = caseSection(html);
      assert.match(steps, /<ol\b/);
      assert.equal((steps.match(/<li class="cwb-step"/g) || []).length, 3);
      assert.equal((steps.match(/<div class="cwb-example"/g) || []).length, 3);
      assert.doesNotMatch(steps, /\shidden(?:=|[\s>])|aria-pressed=/);
      const links = html.match(/<div class="fs-guide-links">([\s\S]*?)<\/div>/)?.[1];
      assert.ok(links, path);
      for (const [, relative] of links.matchAll(/href="(\.\/[^"]+)"/g)) {
        const destination = new URL(relative, 'https://' + host + path);
        assert.equal((await fetchPage(destination.pathname, host)).status, 200, destination.href);
      }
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
