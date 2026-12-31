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

const platformLink = /<a class="fs-platform" href="([^"]+)"[^>]*>.*?<\/a>/gs;
const forbiddenQiewenSvg = /nano|banana|gemini|google|openai|gpt|claude|midjourney|dall-e|diffusion|vs-tracing|trademark|hrefLang="en"|社区|光路|beam-splitter|tool-figures/i;

function checkQiewenContent(html) {
  assert.doesNotMatch(html, forbiddenQiewenSvg);
  // Vite can name a shared converter bundle imageToPptx. No PPTX copy or links belong on the SVG pages.
  assert.doesNotMatch(html.replace(/(?:href|src)="\/assets\/[^"]+\.(?:js|css)"/g, ''), /pptx/i);
}

function checkQiewenSvg(html, path) {
  checkQiewenContent(html);
  assert.doesNotMatch(html.replace(platformLink, ''), /wispaper/i);
  const links = [...html.matchAll(platformLink)];
  assert.equal(links.length, path.includes('/examples/') ? 1 : 2);
  for (const [link, href] of links) {
    assert.equal(href, 'https://wispaper.ai' + path);
    assert.match(link, /aria-label="切换平台：前往WisPaper"/);
  }
}

test('desktop and mobile tool navigation match the brand and current page', async () => {
  for (const { host, locale } of editions) {
    const tools = ['idea-discovery', 'literature-review', 'paper-review', 'nsfc-proposal', 'image-to-svg'];
    for (const feature of tools) {
      const { html } = await fetchPage('/' + locale + '/' + feature, host);
      const header = html.match(/<header\b[^>]*class="fs-header"[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? '';
      const menus = [...header.matchAll(/<nav\b[^>]*>(.*?)<\/nav>/gs)];
      assert.equal(menus.length, 2);
      const peer = (host === 'qiewenpaper.com' ? 'https://wispaper.ai' : 'https://qiewenpaper.com') + '/zh/' + feature;
      assert.deepEqual([...header.matchAll(platformLink)].map(m => m[1]), [peer, peer]);
      for (const [, menu] of menus) {
        assert.deepEqual([...menu.matchAll(/href="\.\/([^"]+)"/g)].map(match => match[1]), tools);
        assert.deepEqual([...menu.matchAll(/href="\.\/([^"]+)" aria-current="page"/g)].map(match => match[1]), [feature]);
        assert.equal(menu.includes('href="/' + locale + '/examples"'), host === 'www.wispaper.ai');
      }
    }
  }
});

test('Vercel feature rewrites serve every built feature on each brand route', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const desktop = config.rewrites.find(({ source }) => source === '/:locale(en|zh)/desktop');
  assert.equal(desktop?.destination, '/source-pages/wispaper/:locale/desktop.html');
  const excludedHost = new RegExp('^' + desktop.missing.find(h => h.type === 'host').value + '$');
  assert.ok(excludedHost.test('qiewenpaper.com') && excludedHost.test('www.qiewenpaper.com'));
  assert.ok(!excludedHost.test('wispaper.ai') && !excludedHost.test('www.wispaper.ai'));
  for (const [prefix, destination] of [
    ['/zh/', '/feature-pages/qiewen/zh/:feature.html'],
    ['/:locale(en|zh)/', '/feature-pages/wispaper/:locale/:feature.html'],
    ['/qiewen/zh/', '/feature-pages/qiewen/zh/:feature.html'],
  ]) {
    const rule = config.rewrites.find(({ source }) => source.startsWith(prefix + ':feature('));
    assert.equal(rule?.destination, destination);
    const pattern = new RegExp('^(?:' + rule.source.slice((prefix + ':feature(').length, -1) + ')$');
    for (const slug of [...features, 'image-to-svg']) assert.ok(pattern.test(slug), prefix + slug);
  }
  for (const prefix of ['', '/qiewen']) {
    for (const [path, destination] of [
      ['/zh/image-to-svg/examples', '/feature-pages/qiewen/zh/image-to-svg/examples.html'],
      ['/zh/image-to-svg/examples/:id', '/feature-pages/qiewen/zh/image-to-svg/examples/:id.html'],
      ['/app/tools/png-to-svg', '/qiewen-svg.html'],
    ]) {
      const rule = config.rewrites.find(({ source }) => source === prefix + path);
      assert.equal(rule?.destination, destination);
      if (!prefix) {
        const host = new RegExp('^' + rule.has.find(h => h.type === 'host').value + '$');
        assert.ok(host.test('qiewenpaper.com') && !host.test('wispaper.ai'));
      }
    }
  }
});

for (const { host, locale, name } of editions) {
  test(host + ' /' + locale + ' serves crawlable HTML for every feature', async () => {
    const canonicalHost = feature => host === 'www.wispaper.ai' && feature === 'literature-review' ? 'wispaper.ai' : host;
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
      assert.ok(html.includes('<link rel="canonical" href="https://' + canonicalHost(feature) + path + '"'));
      assert.ok(html.includes('<html lang="' + (locale === 'zh' ? 'zh-CN' : 'en') + '"'));
      assert.ok(html.includes(name + '</title>'));
      assert.equal(/hrefLang="en"/i.test(html), host === 'www.wispaper.ai');
      assert.doesNotMatch(html, /content="noindex/i);
      assert.ok(html.slice(html.indexOf('<footer')).includes('href="./image-to-svg"'));
    }
    const sitemap = (await fetchPage('/sitemap-features.xml', host)).html;
    for (const feature of features) assert.ok(sitemap.includes('https://' + canonicalHost(feature) + '/' + locale + '/' + feature + '</loc>'));
    assert.equal((sitemap.match(/<loc>/g) || []).length, (host === 'www.wispaper.ai' ? 2 : 1) * (features.length + 1));
  });
}

test('SVG page is prerendered in both WisPaper languages with production facts and links', async () => {
  for (const locale of ['en','zh']) {
    const zh = locale === 'zh';
    const path = '/' + locale + '/image-to-svg';
    const {status,html} = await fetchPage(path, 'www.wispaper.ai');
    assert.equal(status,200);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    for (const term of ['Nano Banana 3','SVG','PNG','JPG','WisPaper']) assert.ok(title.includes(term), title);
    const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    assert.match(heading, /<span class="svg-model-name">[^<]*Nano Banana 3<\/span>/);
    assert.equal(heading.replace(/<[^>]*>/g, ''), zh
      ? '用 Nano Banana 3 把图片转成 SVG 矢量图'
      : 'Turn images into SVG vectors with Nano Banana 3');
    assert.ok(html.includes('Nano Banana 3') && html.includes('JPG') && html.includes('PNG'));
    assert.ok(html.includes('<link rel="canonical" href="https://wispaper.ai' + path + '"'));
    assert.equal((html.match(/<h1\b/g) || []).length,1);
    for (const [tag,lang] of [['en','en'],['zh-CN','zh'],['x-default','en']]) {
      assert.ok(html.toLowerCase().includes(('hreflang="'+tag+'" href="https://wispaper.ai/'+lang+'/image-to-svg"').toLowerCase()), tag);
    }
    // Production tool routes and upload limits.
    for (const href of ['/app/tools/png-to-pptx','/app/tools/excel-to-figure','/app/tools']) assert.ok(html.includes('href="'+href+'"'), href);
    assert.doesNotMatch(html, /\/app\/tools\/image-to-pptx|https:\/\/www\.wispaper\.ai\/app\/agent"|12 MB|8,192|2,400 万|24 megapixels/);
    assert.doesNotMatch(html, zh ? /演示|原型|模拟|只在浏览器|不调用|Credits/ : /\bdemo\b|prototype|simulat|in your browser|without calling/i);
    assert.ok(html.includes('16 MB') && html.includes(zh ? '1,200 万像素' : '12 megapixels'));
    assert.ok(html.includes('<meta property="og:image" content="https://wispaper.ai/feature-seo/image-to-svg.webp"'));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    const app = graph.find(n=>n['@type']==='WebApplication');
    assert.equal(app.applicationCategory,'DesignApplication');
    assert.ok(!app.offers);
    assert.doesNotMatch(html, /10,?000|积分|\bcredits\b|本页指南|On this page|svg-guide-(?:links|index)/i);
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.ok(description.includes('Nano Banana 3') && description.includes('SVG'));
    assert.equal(app.description,description);
    assert.equal(app.url,'https://wispaper.ai'+path);
    const howTo = graph.find(n=>n['@type']==='HowTo');
    assert.deepEqual(howTo.step.map(step=>step.name),zh
      ? ['截取论文中的流程图','上传并转换','预览核对并付费下载','编辑和调整']
      : ['Capture the flowchart','Upload and convert','Review, pay and download','Edit the downloaded SVG']);
    assert.ok(html.includes('id="steps-heading">'+howTo.name+'</h2>'));
    assert.deepEqual(app.featureList,howTo.step.map(step=>step.name));
    const org = graph.find(n=>n['@type']==='Organization');
    assert.equal(app.publisher['@id'],org['@id']);
    assert.equal(org.name,'WisPaper');
    const crumbs = graph.find(n=>n['@type']==='BreadcrumbList').itemListElement;
    assert.equal(crumbs[0].item,org.url);
    assert.equal(crumbs[1].item,app.url);
    assert.equal(app.name,org.name+' '+crumbs[1].name);
    for (const [key, value] of [['og:title',title], ['og:description',description], ['og:url',app.url]]) {
      assert.ok(html.includes('property="'+key+'" content="'+value+'"'), key);
    }
    for (const step of howTo.step) {
      const url = new URL(step.url);
      assert.equal(url.origin+url.pathname,app.url);
      assert.ok(html.includes('id="'+url.hash.slice(1)+'"><h3>'+step.name+'</h3><p>'+step.text+'</p>'), step.name);
    }
    const faq = graph.find(n=>n['@type']==='FAQPage');
    assert.equal(faq.mainEntity.length,5);
    assert.equal(faq.mainEntity[0].name, zh ? 'Nano Banana 生成的 PNG 或 JPG，怎么转成 SVG？' : 'How do I convert a PNG or JPG from Nano Banana to SVG?');
    assert.ok(html.includes(zh ? '如果能选中并调整需要修改的路径，就不用再转换。' : 'If you can select and edit the paths you need, there’s no need to convert it.'));
    assert.ok(html.includes(zh ? '可以上传原始 PNG 或 JPG 进行矢量化。' : 'upload the original PNG or JPG to vectorize it.'));
    assert.doesNotMatch(html, /Nano Banana 输出的是位图|不能直接输出矢量路径|Nano Banana produces bitmaps|does not output vector paths directly/i);
    // The browser shows a read-only preview. Editing happens after download.
    assert.ok(faq.mainEntity[1].name.includes(zh ? '期刊论文里的截图' : 'screenshot from a journal paper'));
    for (const term of zh ? ['组会汇报','预览仅供查看','常见扩散模型生图','期刊论文','注明出处'] : ['lab meeting','The preview is read-only','confirm payment','Typical diffusion image generation','journal paper','credit the source']) assert.ok(html.includes(term), term);
    assert.doesNotMatch(html, /色层|预览、改色|recolor layers|same layer|try colors in the preview/i);
    assert.doesNotMatch(JSON.stringify(graph), /演示|demo/i);
    for (const id of ['compare','examples','how-it-works','nano-banana-svg','vector-redraw-vs-diffusion','vs-tracing','image-guide','after-download','format-guide','svg-upload','fs-faq']) {
      assert.ok(html.includes('id="'+id+'"'), id);
    }
    assert.ok(html.includes('href="#svg-upload"'));
    const headings = zh ? ['如何把论文流程图转成 SVG','矢量重绘和扩散模型生成的位图有什么区别？','已经有 SVG，还需要转换吗？','哪些图片适合转成 SVG？','SVG 下载后怎么用？','该下载 SVG、转 PPTX，还是保留原图？'] :
      ['How to convert a flowchart from a paper to SVG','Vector redrawing vs. diffusion-generated bitmaps','Do I need to convert an existing SVG?','Which images work well as SVGs?','What to do with your SVG','Download an SVG, make a slide, or keep the original?'];
    for (const heading of headings) assert.ok(html.includes('>'+heading+'</h2>'), heading);
    const levels = [...html.split("<footer")[0].matchAll(/<h([1-6])\b/g)].map(m => Number(m[1]));
    assert.deepEqual(levels, [1, 2,3,3,3, 2,3,3,3,3, 2,2,2,2,2,2,2]);
    // The hero has a single upload area and loads no optical animation or poster.
    const hero = html.slice(html.indexOf('id="compare"'), html.indexOf('id="examples"'));
    assert.ok(hero.includes('id="fs-page-title"') && hero.includes('id="svg-upload"') && hero.includes('id="svg-compare-title"'));
    assert.equal(hero.match(/<\/h1>\s*<p>([^<]+)<\/p>/)?.[1], zh
      ? '上传图片，WisPaper 会按原图布局和配色重绘成可编辑的 SVG。'
      : 'Upload an image. WisPaper redraws the figure as an editable SVG using the original layout and colors.');
    assert.equal((hero.match(/type="file"/g) || []).length,1);
    assert.ok(hero.includes('accept=".png,.jpg,.jpeg,image/png,image/jpeg"'));
    assert.doesNotMatch(html, /<video\b|optical-path\.(?:mp4|webp)|svg-optical-example/);
    assert.doesNotMatch(hero, /svg-lens|lora-gralora|svg-hero-agent|href="\/app\/agent/);
    const sourceGuide = html.slice(html.indexOf('id="image-guide"'),html.indexOf('id="after-download"'));
    const start = html.indexOf('id="examples"');
    const gallery = html.slice(start, html.indexOf('class="svg-guide-body"'));
    assert.ok(gallery.includes(zh ? '科研绘图案例' : 'Research Figure Examples'));
    assert.doesNotMatch(gallery, /role="tab"|aria-pressed=|精选案例|Featured/);
    const titles = zh
      ? ['LoRA 与 GraLoRA', 'DailyClue 类别分布', '机器人训练流程']
      : ['LoRA vs. GraLoRA', 'DailyClue categories', 'Robot training'];
    ['lora-gralora', 'dailyclue', 'robot-training'].forEach((id, i) => {
      const figure = gallery.split('id="figure-' + id + '"')[1].split('</figure>')[0];
      assert.ok(figure.indexOf('<h3>' + titles[i] + '</h3>') >= 0);
      assert.ok(figure.includes('href="/' + (zh ? 'zh' : 'en') + '/image-to-svg/examples/' + id + '"'));
      assert.doesNotMatch(figure, /<button|download=|target="_blank"|ic-try/);
      const preview = '/svg-examples/' + id + (i === 0 ? '.svg' : '-preview.webp');
      assert.ok(gallery.includes('src="' + preview + '"'));
      if (i !== 0) assert.ok(!html.includes('src="/svg-examples/' + id + '.svg"'));
    });
    assert.equal((gallery.match(/<img\b[^>]*alt="[^"]+"[^>]*loading="lazy"/g) || []).length, 3);
    for (const term of zh ? ['200%','刻度','照片'] : ['200%','tick marks','Photos']) assert.ok(sourceGuide.includes(term));
    for (const app of ['Illustrator','Inkscape','Figma']) assert.ok(html.includes(app));
    assert.ok(html.indexOf('id="format-guide"') < html.indexOf('id="fs-faq"'));
    for(const q of faq.mainEntity) { assert.ok(html.includes('<summary>'+q.name)); assert.ok(html.includes('<p>'+q.acceptedAnswer.text+'</p>')); }
    assert.ok(html.includes(zh ? '与 Google 无隶属关系' : 'not affiliated with or endorsed by Google'));
    const footer = html.slice(html.indexOf('<footer'));
    assert.ok(footer.includes('href="./image-to-svg" aria-current="page"') && footer.includes('href="./image-to-pptx"'));
    assert.doesNotMatch(html, /class="svg-public-pair"|#image=|<meta name="robots" content="noindex"/);
    assert.ok((await fetchPage('/sitemap-features.xml','www.wispaper.ai')).html.includes('https://wispaper.ai'+path+'</loc>'));
  }
});

test('切问 SVG uses independent Chinese content, original figures and same-brand tool routes', async () => {
  const host = 'qiewenpaper.com';
  const path = '/zh/image-to-svg';
  const canonical = 'https://' + host + path;
  const { html, status } = await fetchPage(path, host);
  assert.equal(status, 200);
  assert.equal((await fetchPage('/qiewen' + path)).html, html);
  assert.equal((await fetchPage('/en/image-to-svg', host)).status, 404);
  assert.equal((await fetchPage('/qiewen/en/image-to-svg')).status, 404);
  checkQiewenSvg(html, path);
  const title = '图片转 SVG：PNG、JPG 科研插图在线转换｜切问学术';
  const description = '把已有的 PNG、JPG 论文配图转成 SVG。下载前对照原图核对箭头、数字和标注，下载后用矢量编辑器调整路径，为组会汇报添加重点说明。';
  assert.ok(html.includes('<title>' + title + '</title>'));
  assert.ok(html.includes('name="description" content="' + description + '"'));
  assert.ok(html.includes('rel="canonical" href="' + canonical + '"'));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.ok(html.includes('<h1 id="fs-page-title">把科研插图转成 SVG</h1>'));
  assert.ok(html.includes('上传 PNG 或 JPG，对照原图检查转换结果，确认后支付积分并下载 SVG。'));
  assert.ok(html.includes('哪些科研插图适合转成 SVG？'));
  assert.ok(html.includes('16 MB') && html.includes('1,200 万像素'));
  const hero = html.slice(html.indexOf('id="compare"'), html.indexOf('id="examples"'));
  assert.equal((hero.match(/type="file"/g) || []).length, 1);
  assert.doesNotMatch(hero, /Agent|<video|<form|5,?000|本页指南/i);
  assert.ok(html.slice(html.indexOf('<footer')).includes('href="./image-to-svg" aria-current="page"'));
  for (const [tag, value] of [['title',title], ['description',description], ['url',canonical], ['site_name','切问学术']])
    assert.ok(html.includes('property="og:' + tag + '" content="' + value + '"'), tag);
  assert.ok(html.includes('property="og:image" content="https://qiewenpaper.com/feature-seo/qiewen-image-to-svg.png"'));
  assert.equal((await fetchPage('/feature-seo/qiewen-image-to-svg.png', host)).status, 200);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  const node = type => graph.find(n => n['@type'] === type);
  assert.equal(node('Organization').name, '切问学术');
  assert.equal(node('BreadcrumbList').itemListElement[1].item, canonical);
  const app = node('WebApplication');
  assert.equal(app.url, canonical);
  assert.equal(app.description, description);
  const how = node('HowTo');
  assert.deepEqual(app.featureList, ['准备图片','上传转换','预览核对并付费下载','下载后编辑调整']);
  assert.deepEqual(how.step.map(s => s.name), app.featureList);
  for (const step of how.step) {
    const id = 'svg-step-' + step.position;
    assert.equal(step.url, canonical + '#' + id);
    assert.ok(html.includes('id="' + id + '"><h3>' + step.name + '</h3><p>' + step.text + '</p>'));
  }
  const faq = node('FAQPage').mainEntity;
  assert.equal(faq.length, 5);
  assert.deepEqual(faq.slice(0,3).map(q => q.name), ['论文里的流程图怎么转成 SVG？','组会汇报只想突出一条路线，需要重画整张图吗？','图片转成 SVG 后，为什么有些文字还是不能改？']);
  for (const q of faq) {
    assert.ok(html.includes('<summary>' + q.name));
    assert.ok(html.includes('<p>' + q.acceptedAnswer.text + '</p>'));
  }
  const sitemap = (await fetchPage('/sitemap-features.xml', host)).html;
  assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'));
  assert.doesNotMatch(sitemap, /\/en\/|\/qiewen\/|wispaper/);
  const tool = await fetchPage('/app/tools/png-to-svg?lang=zh', host);
  assert.equal(tool.status, 200);
  assert.match(tool.html, /<title>图片转 SVG｜切问学术<\/title>/);
  checkQiewenContent(tool.html);
  assert.doesNotMatch(tool.html, /wispaper/i);
  assert.equal((await fetchPage('/qiewen/app/tools/png-to-svg?lang=zh')).html, tool.html);
});

function checkFigureCards(html) {
  const cards = [...html.matchAll(/<figure class="ic-card"[^>]*>(.*?)<\/figure>/gs)];
  assert.ok(cards.length > 0);
  for (const [, card] of cards) {
    const format = card.match(/class="ic-art" data-format="(svg|pptx)"/)?.[1];
    assert.ok(format);
    assert.equal((card.match(/<a\b/g) ?? []).length, 1);
    const footer = card.split(/<\/h[23]>/).at(-1).replace(/<[^>]+>/g, '').trim();
    assert.equal(footer, format.toUpperCase());
    assert.doesNotMatch(card, /<button\b|\bdownload\b|免费下载|WisPaper 示例|切问学术示例|WisPaper example| · /i);
  }
}

function checkExampleWorkbench(html, path) {
  const format = path.includes('image-to-svg') ? 'svg' : 'pptx';
  const zh = path.startsWith('/zh/');
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, path);
  assert.match(html, /class="im-back" href="[^"]+"/);
  assert.equal((html.match(/class="im-complete"/g) ?? []).length, 2, path);
  assert.ok(html.includes('aria-current="step"') && html.includes((zh ? '生成 ' : 'Generate ') + format.toUpperCase()), path);
  assert.ok(html.includes(format.toUpperCase() + (zh ? ' 已生成' : ' is ready')), path);
  assert.match(html, /class="ic-canvas"[^>]*><div class="ic-sheet"><img src="[^"]+" alt="[^"]+"/);
  assert.match(html, /class="im-thumb"[^>]*><div class="ic-sheet"><img src="[^"]+"/);
  assert.ok(html.includes(format === 'svg' ? (zh ? '放大' : 'Zoom in') : (zh ? '开始放映' : 'Start slideshow')), path);
  const [link, ...others] = html.matchAll(/<a class="ic-convert[^"]*" href="([^"]+)".*?<\/a>/gs);
  assert.ok(link && link[0].includes(zh ? '转换我的图片' : 'Convert my image'), path);
  assert.equal(others.length, 0);
  assert.doesNotMatch(html, /ic-(?:prompt|related|credit|card)|<figcaption|is-(?:trial|controls|tools)|示例提示词|复制提示词|WisPaper 示例|切问学术示例|WisPaper example|下载|download|积分|credits|fs-start/i);
  return link[1];
}

test('切问 shares the three SVG cards, links only to its own collection and serves the same originals', async () => {
  const host = 'qiewenpaper.com';
  const origin = 'https://' + host;
  const landing = '/zh/image-to-svg';
  const group = landing + '/examples';
  const ids = ['lora-gralora','dailyclue','robot-training'];
  const paths = [group, ...ids.map(id => group + '/' + id)];
  const cards = html => [...html.matchAll(/<figure class="ic-card" id="figure-([^"]+)"><a href="([^"]+)"[^>]*>.*?<img src="([^"]+)" alt="([^"]+)"[^>]*>.*?<h[23]>([^<]+)<\/h[23]>/gs)]
    .map(([, id, href, poster, alt, title]) => ({ id, href, poster, alt, title }));
  const shared = cards((await fetchPage(landing)).html);
  assert.deepEqual(shared.map(c => c.id), ids);
  for (const path of [landing, ...paths]) {
    const { status, html } = await fetchPage(path, host);
    assert.equal(status, 200);
    checkQiewenSvg(html, path);
    assert.equal((await fetchPage('/qiewen' + path)).html, html);
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'));
    const preview = 'http://localhost/qiewen' + path;
    const linked = cards(html).map(card => ({ ...card, href: new URL(card.href, origin + path).pathname }));
    for (const card of cards(html)) assert.equal(new URL(card.href, preview).pathname, '/qiewen' + group + '/' + card.id);
    if (path === landing) {
      const all = html.match(/<a href="([^"]+)">查看全部/)[1];
      assert.equal(new URL(all, preview).pathname, '/qiewen' + group);
      assert.equal(new URL(all, origin + path).pathname, group);
    }
    const id = ids.find(id => path.endsWith('/' + id));
    assert.deepEqual(linked, id ? [] : shared);
    if (!id) {
      checkFigureCards(html);
      continue;
    }
    const src = '/svg-examples/' + id + '.svg';
    assert.ok(html.includes('src="' + shared.find(card => card.id === id).poster + '"'));
    const convert = checkExampleWorkbench(html, path);
    assert.equal(new URL(convert, preview).pathname, '/qiewen/app/tools/png-to-svg');
    assert.equal(new URL(convert, origin + path).pathname, '/app/tools/png-to-svg');
    const original = await fetchPage(src, host);
    assert.equal(original.status, 200);
    assert.equal(original.html, await readFile(new URL('../public' + src, import.meta.url), 'utf8'));
    const xml = original.html.replace(/data:image\/[^;]+;base64,[^"]+/g, '');
    assert.match(xml, /<svg\b[^>]*>[\s\S]*<path\b/);
    assert.doesNotMatch(xml, forbiddenQiewenSvg);
    assert.doesNotMatch(xml, /pptx/i);
  }
  const sitemap = (await fetchPage('/sitemap-examples.xml', host)).html;
  assert.ok((await fetchPage('/sitemap.xml', host)).html.includes(origin + '/sitemap-examples.xml'));
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), paths.map(path => origin + path));
  for (const path of paths) {
    const peer = origin + path;
    for (const lang of ['zh','en']) {
      const { html } = await fetchPage(path.replace('/zh/', '/' + lang + '/'));
      assert.deepEqual([...html.matchAll(platformLink)].map(m => m[1]), path === group ? [peer, peer] : [peer]);
    }
  }
  for (const path of ['/zh/examples', '/zh/image-to-pptx', '/zh/image-to-pptx/examples', group + '/optics', group + '?page=2']) {
    assert.equal((await fetchPage(path, host)).status, 404);
    assert.equal((await fetchPage('/qiewen' + path)).status, 404);
    assert.doesNotMatch((await fetchPage(path)).html, /class="fs-platform"/);
  }
  assert.equal((await fetchPage('/qiewen/en/image-to-svg/examples')).status, 404);
});

function caseSection(html) {
  const section = html.match(/<section\b[^>]+id="case-workbench"[\s\S]*?<div class="fs-guide">/)?.[0];
  assert.ok(section);
  return section;
}

test('the hero offers one input, one submit action and optional chips before the case steps', async () => {
  for (const { host, locale } of editions) {
    for (const slug of features) {
      const { html } = await fetchPage('/' + locale + '/' + slug, host);
      const caseStart = slug === 'literature-review' ? html.indexOf('<section class="l4 l4-proof"')
        : casePages.includes(slug) ? html.indexOf('<section class="v2-cases"') : html.indexOf(caseSection(html));
      assert.ok(caseStart > 0, slug);
      const main = html.slice(html.indexOf('<main>'), caseStart);
      assert.ok(main.includes('class="fs-hero"'));
      // The literature case browser is separate from the task composer.
      const hero = main.replace(/<dialog\b[\s\S]*?<\/dialog>/g, '').replace(/<div class="fs-hero-media">[\s\S]*$/, '');
      assert.equal((hero.match(/<(?:input|textarea)\b/g) || []).length, 1, slug);
      assert.equal((hero.match(/<button\b[^>]*type="submit"/g) || []).length, 1, slug);
      // Every other hero button is an example or task chip that fills the form without submitting it.
      const buttons = hero.match(/<button\b[^>]*>/g) || [];
      for (const button of buttons) assert.match(button, /type="(?:submit|button)"/, slug);
      // Four quick-start prompts; literature examples fill the topic before the user submits.
      const chips = buttons.filter(button => button.includes('fs-chip')).length;
      assert.equal(chips, slug === 'literature-review' ? 4 : 0, slug + ' chips');
      assert.match(hero, /class="fs-subtitle"/, slug);
      assert.doesNotMatch(hero, /<a\b|<img\b|<article\b|<fieldset\b|fs-reading-links/);
      if (slug === 'literature-review') {
        for (const label of (locale === 'zh'
          ? ['护理硕士论文选题', 'BERT 之后的必读论文']
          : ['Nursing master’s thesis topics', 'Key papers building on BERT'])) assert.ok(hero.includes(label), label);
        const picker = hero.match(/<select\b[^>]*name="skill"[^>]*>[\s\S]*?<\/select>/)?.[0];
        assert.ok(picker, 'review skill picker');
        assert.match(picker, /<option value="literature-review" selected="">(?:文献综述|Literature Review)<\/option>/);
      } else assert.doesNotMatch(hero, /<select\b/);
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
    for (const feature of features.filter(item => item !== 'literature-review')) {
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

test('切问 pages mention WisPaper only in the platform switch', async () => {
  for (const feature of features) {
    const { html } = await fetchPage('/zh/' + feature, 'qiewenpaper.com');
    const visible = html.replace(platformLink, '').replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/href="[^"]*"/g, '');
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

test('WisPaper footers share seven navigation groups and match header links in the first HTML response', async () => {
  for (const locale of ['zh', 'en']) {
    const zh = locale === 'zh';
    const titles = zh
      ? ['产品功能', '科研工具', '应用场景', '学术资源', '工具对比', '下载与使用', '关于我们']
      : ['Product', 'Tools', 'Use Cases', 'Resources', 'Compare', 'Apps', 'Company'];
    const product = zh
      ? ['学术 Agent', 'Harness', '文献检索', '灵感发现', '文献综述', '同行评审', '论文追踪', '我的文献库', '文献问答', '会员与定价']
      : ['AI Research Agent', 'Harness', 'Scholar Search', 'Idea Discovery', 'Literature Review', 'Peer Review', 'Research Feeds', 'My Library', 'Library Q&amp;A', 'Pricing'];
    const resources = zh
      ? ['研究问题', '论文解读', '综述库', '用户分享', '科研指南', '案例库', '常见问题']
      : ['Research Questions', 'Insights', 'Review Library', 'Community Papers', 'Research Guides', 'Example Gallery', 'FAQ'];
    const destinations = ['research', 'blog', 'survey', 'user-blog', 'learn', 'examples', 'faq'].map(slug =>
      (['survey', 'learn'].includes(slug) ? 'https://wispaper.ai' : '') + '/' + locale + '/' + slug);
    for (const slug of ['landing', 'home', 'desktop', 'literature-review', 'examples', 'research', 'blog', 'user-blog', 'faq']) {
      const path = slug === 'landing' ? '/landing?lang=' + locale : '/' + locale + '/' + slug;
      const { html } = await fetchPage(path);
      const links = html.match(/<nav class="wp-footer-links"[^>]*>(.*?)<\/nav>/s)?.[1] ?? '';
      assert.deepEqual([...links.matchAll(/<h2>(.*?)<\/h2>/g)].map(m => m[1]), titles, path);
      const groups = [...links.matchAll(/<ul>(.*?)<\/ul>/g)].map(m => [...m[1].matchAll(/<li>(.*?)<\/li>/g)].map(item => item[1]));
      assert.deepEqual(groups.map(group => group.length), [10, 4, 5, 7, 6, 3, 6], path);
      const labels = groups.flat().map(item => item.replace(/<[^>]+>/g, ''));
      assert.deepEqual(labels.slice(0, product.length), product, path);
      assert.deepEqual(groups[3].map(item => item.replace(/<[^>]+>/g, '')), resources, path);
      assert.deepEqual(groups[3].map(item => item.match(/href="([^"]+)"/)[1]), destinations, path);
      assert.ok(groups[5][1].includes('href="https://wispaper.ai/' + locale + '/download"'), path);
      const header = html.match(/<header\b[^>]*>(.*?)<\/header>/s)?.[1] ?? '';
      const anchors = [...header.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)]
        .map(([, href, label]) => [href, label.replace(/<[^>]+>/g, '').trim()]);
      const copies = ['landing', 'home'].includes(slug) ? 1 : 2; // Shared or separate desktop/mobile menus.
      const menu = destinations.map((href, i) => [href, resources[i]]);
      assert.deepEqual(anchors.filter(([href]) => destinations.includes(href)), copies === 1 ? menu : [...menu, ...menu], path);
      for (const [index, dest] of [[1, 'desktop'], [4, 'literature-review']]) {
        const entries = anchors.filter(([href, label]) => label === product[index] &&
          new URL(href, 'http://localhost' + path).href === 'http://localhost/' + locale + '/' + dest);
        assert.equal(entries.length, copies, path + ' ' + dest);
      }
      assert.equal(new Set(labels).size, labels.length, path);
      assert.doesNotMatch(links, /选题灵感|论文摘要|AI PDF Summarizer|href="#"/);
      for (const [index, dest] of [[1, 'desktop'], [3, 'idea-discovery'], [4, 'literature-review'], [5, 'paper-review']]) {
        const href = groups[0][index].match(/href="([^"]+)"/)[1];
        assert.equal(new URL(href, 'https://wispaper.ai' + path).pathname, '/' + locale + '/' + dest);
      }
    }
  }
  for (const slug of ['home', 'literature-review', 'image-to-svg/examples']) {
    const { status, html } = await fetchPage('/qiewen/zh/' + slug);
    assert.equal(status, 200);
    assert.doesNotMatch(html, /wp-footer-links/);
  }
});

test('preview home and source pages expose contextual links without JavaScript', async () => {
  for (const prefix of ['/en', '/zh', '/qiewen/zh']) {
    const home = (await fetchPage(prefix + '/home')).html;
    const header = home.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? '';
    assert.equal(header.includes('href="./desktop"'), prefix !== '/qiewen/zh', prefix + ' home Harness link');
    assert.equal(home.includes('href="' + prefix + '/examples"'), !prefix.startsWith('/qiewen/'));
    for (const slug of [...features, 'image-to-svg']) assert.ok(home.includes('href="./' + slug + '"'));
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

test('editorial directories prerender a local cover for every topic and FAQ links stay visible by task', async () => {
  for (const locale of ['en', 'zh']) {
    for (const section of ['research', 'user-blog', 'blog', 'faq']) {
      const path = '/' + locale + '/' + section;
      const { status, html } = await fetchPage(path);
      assert.equal(status, 200, path);
      const main = html.match(/<main class="journal".*?<\/main>/s)?.[0] ?? '';
      const links = [...main.matchAll(/<a class="(?:List_research-item|FAQList_faq-item)[^"]*" href="([^"]+)"[^>]*>.*?<\/a>/gs)];
      const count = section === 'research' ? 60 : section === 'blog' ? 33 : 30;
      assert.equal(links.length, count, path);
      assert.equal(new Set(links.map(([, href]) => href)).size, count, path);
      assert.ok(main.includes('action="' + path + '" method="get"') && main.includes(path + '?page=2'), path);
      const explore = main.match(/<nav id="explore-resources"[^>]*>(.*?)<\/nav>/s)?.[1] ?? '';
      assert.deepEqual([...explore.matchAll(/href="([^"]+)"/g)].map(m => m[1]),
        ['research', 'blog', 'user-blog', 'faq'].filter(slug => slug !== section).map(slug => '/' + locale + '/' + slug), path);
      assert.equal((explore.match(/class="explore-cover"/g) ?? []).length, 3, path);
      assert.ok(main.indexOf('id="explore-resources"') > main.lastIndexOf('</details>'), path);
      if (section !== 'faq') {
        const preview = main.match(/id="journal-results"(.*?)<details class="journal-more"><summary>.*?<\/summary>(.*?)<\/details>/s);
        assert.equal((preview?.[1].match(/<a class="List_research-item/g) ?? []).length, 5, path);
        assert.equal((preview?.[2].match(/<a class="List_research-item/g) ?? []).length, count - 9, path);
      }
      if (section === 'research') {
        const subtitle = locale === 'zh' ? '你关心的问题，研究怎么说？' : 'What does the evidence say?';
        assert.ok(main.includes('</h1><p class="journal-subtitle">' + subtitle + '</p>'), path);
        assert.ok(!html.includes('name="description" content="' + subtitle + '"'), path);
      }
      if (section === 'faq') {
        assert.doesNotMatch(main.split('<nav id="explore-resources"')[0], /<img|journal-lead|journal-picks/);
        for (const [, href] of links) {
          const { status, html: answer } = await fetchPage(href);
          assert.equal(status, 200, href);
          const title = answer.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1];
          assert.ok(main.includes('>' + title + '</span>') && answer.includes('title" content="' + title), href);
          assert.doesNotMatch(answer, /Open Access Button|bypass expensive paywalls|绕过昂贵的付费墙/i);
        }
        const tasks = JSON.parse(await readFile(new URL('../scripts/question-pages/directory/faq-tasks.json', import.meta.url), 'utf8'));
        const categories = main.match(/<nav class="faq-categories"[^>]*>(.*?)<\/nav>/s)?.[1] ?? '';
        assert.doesNotMatch(main, /<details|<summary/);
        assert.deepEqual([...categories.matchAll(/href="#([^"]+)"/g)].map(m => m[1]), tasks.map(t => t.id), path);
        const groups = [...main.matchAll(/<section id="([^"]+)"[^>]*>(.*?)<\/section>/gs)];
        assert.deepEqual(groups.map(m => m[1]), tasks.map(t => t.id), path);
        for (const [i, [, id, content]] of groups.entries()) {
          assert.ok(content.includes('<h2 id="' + id + '-title">' + tasks[i][locale] + '</h2>'), id);
          assert.deepEqual([...content.matchAll(/href="([^"]+)"/g)].map(m => m[1]),
            tasks[i].slugs.map(slug => path + '/' + slug), id);
        }
        assert.match(main, /class="faq-archive"><h2>[^<]+<\/h2><nav class="journal-pager"/);
        continue;
      }
      const config = JSON.parse(await readFile(new URL('../scripts/question-pages/directory/' + locale + '-' + section + '.json', import.meta.url), 'utf8'));
      if (section === 'blog') {
        assert.ok(html.includes('rel="canonical" href="https://wispaper.ai' + path + '"'));
        const local = new Set([config.lead, ...config.topics.flatMap(t => t.stories)].map(s => s.href));
        for (const [, href] of links) assert.ok(local.has(href) || href.startsWith('https://wispaper.ai' + path + '/'), href);
        const astronomy = config.topics.find(topic => topic.id === 'astronomy');
        assert.deepEqual(astronomy.stories.map(s => s.image), ['jwst', 'black-hole', 'lensing']);
        assert.equal(links[1][1], astronomy.stories[0].href);
        assert.ok(links.slice(1, 4).every(([tag]) => tag.includes('class="journal-cover"')));
      }
      if (section === 'user-blog') assert.ok(main.includes('href="/' + locale + '/blog" class="journal-trends"'));
      const more = links.slice(4);
      assert.ok(new Set(more.slice(0, 6).map(([link]) => link.match(/data-cluster="([^"]+)"/)?.[1])).size >= 3, path);
      const covers = new Set();
      for (const topic of config.topics) {
        const formats = new Set();
        assert.equal(topic.stories.length, 3);
        for (const story of topic.stories) {
          const [link] = links.find(([, href]) => href === story.href) ?? [];
          const image = '/question-pages/covers/' + story.image + '.webp';
          assert.ok(link?.includes('data-topic="' + topic.id + '"') && link.includes('src="' + image + '"'), story.href);
          const format = link.match(/data-format="(\w+)"/)?.[1];
          assert.ok(['art', 'edition', 'metric', 'chart'].includes(format), story.href);
          if (format === 'metric' || format === 'chart') assert.match(link, /data-source="https:\/\//, story.href);
          formats.add(format);
          assert.equal(covers.has(image), false, image);
          covers.add(image);
          const file = await readFile((process.env.FEATURE_TEST_OUT_DIR || 'build') + image);
          assert.equal(file.toString('ascii', 8, 12), 'WEBP', image);
        }
        assert.ok(formats.has('art') && formats.size >= 2, path + ' ' + topic.id);
        assert.doesNotMatch(main, /plate-flow|plate-operator|plate-pair/);
      }
    }
  }
});

test('reading metadata, illustrations and topic links follow the actual paper, not its list position', async () => {
  for (const locale of ['zh', 'en']) {
    const zh = locale === 'zh';
    for (const section of ['blog', 'user-blog']) {
      const path = '/' + locale + '/' + section;
      const { html: directory } = await fetchPage(path);
      const heading = section === 'blog'
        ? (zh ? '论文解读' : 'Research papers explained')
        : (zh ? '论文分享与阅读笔记' : 'Community papers and reading notes');
      const title = section === 'blog'
        ? (zh ? '论文解读：研究方法、实验与核心发现｜WisPaper' : 'Research papers explained: Methods, experiments and key findings | WisPaper')
        : (zh ? '跨学科论文分享与阅读笔记｜WisPaper' : 'Community papers and reading notes across disciplines | WisPaper');
      assert.ok(directory.includes('<title>' + title + '</title>'), path);
      assert.equal(directory.match(/<h1>(.*?)<\/h1>/)?.[1].replace(/<\/?span>/g, ''), heading);
      const intro = section === 'blog'
        ? (zh ? '读懂研究方法与关键发现。' : 'Explore the methods and key findings of each study.')
        : (zh ? '读者笔记带你换个角度看论文。' : 'Research through the eyes of fellow readers.');
      const schema = JSON.parse(directory.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
      assert.equal(schema.name, heading);
      assert.equal(schema.description, intro);
      assert.ok(directory.includes('</h1><p class="journal-subtitle">' + intro + '</p>'), path);
      for (const tag of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
        assert.ok(directory.includes(tag + ' content="' + intro + '"'), path);
      }
      if (section === 'blog') {
        assert.ok(schema.keywords.includes(zh ? '研究方法' : 'research methods'));
        assert.doesNotMatch(schema.keywords.join(' '), /AI\b|智能体|模型|agents?|models?/i);
      }
      assert.match(directory, /id="journal-picks".*data-agent-card=.*id="journal-library"/s);
      const config = JSON.parse(await readFile(new URL('../scripts/question-pages/directory/' + locale + '-' + section + '.json', import.meta.url), 'utf8'));
      for (const story of [config.lead, ...config.topics.flatMap(t => t.stories)]) {
        const { html } = await fetchPage(story.href);
        const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
        assert.equal(schema.description, story.deck);
        assert.equal(schema.citation['@type'], 'ScholarlyArticle');
        assert.ok(html.includes('href="' + schema.citation.url + '"'), story.href);
        assert.ok(html.includes(zh ? '在 WisPaper 查看解读' : 'Read the article on WisPaper'));
        assert.doesNotMatch(html, /LE SSMIM IC|11 种致命安全漏洞|实验结果对比"|需替换为架构对比图/);
        assert.ok(schema.image.includes('/' + story.image + '.'), story.href);
        const title = html.match(/<title>(.*?)<\/title>/s)[1];
        assert.ok(html.includes('property="og:title" content="' + title + '"'));
        assert.ok(html.includes('name="twitter:title" content="' + title + '"'));
        assert.ok(html.includes('name="twitter:image" content="' + schema.image + '"'));
        assert.ok(html.includes('property="og:image" content="' + schema.image + '"'));
        assert.ok(html.includes('name="keywords" content="' + schema.keywords.join(', ').replaceAll('&', '&amp;') + '"'));
        assert.equal((html.match(/#journal-curation"/g) ?? []).length, 2, story.href);
        if (story.image === 'skyreels') {
          assert.match(title, /SkyReels-V4/);
          assert.doesNotMatch(html, /Search-R1/);
        }
      }
    }
  }
});

test('WisPaper question indexes link to crawlable answers, references and translations', async () => {
  for (const locale of ['en', 'zh']) {
    for (const [section, slug] of [
      ['research', 'are-diffusion-language-models-better-than-autoregressive-models-for-text-generat'],
      ['faq', 'how-to-access-academic-articles-to-ensure-clarity'],
    ]) {
      const list = '/' + locale + '/' + section;
      const detail = list + '/' + slug;
      const index = await fetchPage(list);
      assert.equal(index.status, 200);
      assert.ok(index.html.includes('href="' + detail + '"'));
      assert.equal((index.html.match(/class="(?:List_research-item|FAQList_faq-item)__/g) || []).length, section === 'research' ? 60 : 30);
      assert.ok(index.html.includes('action="' + list + '" method="get"'));
      assert.ok(index.html.includes('href="' + list + '?page=2"'));
      assert.ok(!index.html.includes('data-agent-card'));
      const sitemap = await fetchPage(list + '/sitemap.xml');
      assert.ok(sitemap.html.includes('<loc>https://wispaper.ai' + detail + '</loc>'));
      const { status, html } = await fetchPage(detail);
      assert.equal(status, 200);
      assert.ok(html.includes('rel="canonical" href="https://wispaper.ai' + detail + '"'));
      assert.ok(html.includes('href="https://wispaper.ai/' + (locale === 'en' ? 'zh' : 'en') + '/' + section + '/' + slug + '"'));
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      assert.equal((html.match(/data-agent-card=/g) || []).length, 1);
      const card = html.match(/<a data-agent-card="([^"]+)" href="\/app\/agent">(.*?)<\/a>/s);
      assert.equal(card?.[1], section);
      assert.ok(card[2].includes(locale === 'zh' ? '找相关论文，核对关键结论' : 'Find related papers and check the evidence'));
      assert.ok(card[2].includes(locale === 'zh' ? '用 WisPaper Agent 探索' : 'Explore with WisPaper Agent'));
      assert.doesNotMatch(card[2], /<(?:input|button|a)\b|DOI/);
      assert.doesNotMatch(html, /__next_f|\/base-ssr\/|wq-answer/);
      assert.equal((await fetchPage(list + '/-invalid-question')).status, 404);
      if (section === 'research') {
        assert.match(html, /2026-05-25.*93\.4%.*3\.3%.*36\.1%.*0\.2%/s);
        assert.doesNotMatch(html, /ResearchPage_(?:hero-tools|assistant-box|ask-box)__|提出更深入的问题|Ask a sharper follow-up|aria-label="Ask WisPaper"/);
        assert.match(html, /id="global-ask-ai-trigger"/);
        assert.match(html, /128.*href="#paper-4".*id="paper-4".*2509\.20624v4.*2603\.16077v4/s);
        assert.equal((html.match(/id="paper-\d+"/g) || []).length, 5);
        assert.match(html, /<aside [^>]*aria-label="Research navigation".*data-agent-card="research".*href="#sources".*href="#related"/s);
      } else {
        assert.match(html, /(?:April 20, 2026|2026年4月20日).*FAQDetailPage_article-content__.*doi\.org.*Unpaywall.*FAQDetailPage_sidebar__.*data-agent-card="faq".*FAQDetailPage_related-list__/s);
      }
    }
  }
});

test('featured reading pages preserve each edition, local figures, anchors and source links', async () => {
  const assets = new Set();
  for (const locale of ['zh', 'en']) {
    for (const section of ['user-blog', 'blog']) {
      const directory = new URL('../scripts/question-pages/directory/' + locale + '-' + section + '.json', import.meta.url);
      const { lead, topics } = JSON.parse(await readFile(directory, 'utf8'));
      const { html: map } = await fetchPage('/' + locale + '/' + section + '/sitemap.xml');
      for (const { href, image } of [lead, ...topics.flatMap(topic => topic.stories)]) {
        assert.ok(map.includes('<loc>https://wispaper.ai' + href + '</loc>'), href);
        for (const ui of ['zh', 'en']) {
          const path = '/' + ui + href.slice(3);
          const { status, html } = await fetchPage(path);
          assert.equal(status, 200, path);
          assert.ok(html.includes('rel="canonical" href="https://wispaper.ai' + path + '"'), path);
          assert.ok(html.includes('class="blog-original" href="https://wispaper.ai' + href + '"'), path);
          assert.ok(html.includes('data-agent-card="' + section + '"'), path);
          assert.ok(html.includes('href="#study-figure"') && html.includes('data-image="' + image + '"'), path);
          assert.equal((html.match(/id="study-figure"/g) ?? []).length, 1, path);
          assert.equal(html.includes('blog-credit'), section === 'user-blog', path);
          assert.equal(html.includes('uuQA_rcAAAAJ'), image === 'watermark', path);
          assert.doesNotMatch(html, /kui-ren-068a9414/, path);
          assert.doesNotMatch(html, /scholar\.google\.com\/scholar\?/);
          if (image === 'hallucination') assert.ok(html.includes('citations?user=gRxBNZoAAAAJ'), path);
          const article = html.match(/<article .*?<\/article>/s)?.[0] ?? '';
          assert.doesNotMatch(article.match(/<p class="blog-credit".*?<\/p>/s)?.[0] ?? '', /linkedin/i, path);
          if (image === 'leaf-cell') assert.ok(article.includes('citations?user=VAJubfIAAAAJ'), path);
          assert.doesNotMatch(article, /原图已失效|Original caption \(image unavailable\)|cdn\.atominnolab\.com\/wisdoc\/jobs\//, path);
          if (image === 'vgg') assert.ok(article.includes('vgg-table' + (locale === 'zh' ? 2 : 4) + '.png'), path);
          if (image === 'buoy') assert.ok(article.includes('class="source-note"') && article.includes('10.1175/jtech-d-19-0091.1'), path);
          assert.ok(article.includes('lang="' + (locale === 'zh' ? 'zh-CN' : 'en') + '"'), path);
          if (section === 'blog') {
            const source = new URL('../scripts/question-pages/user-blog/articles/en-' + image + '.json', import.meta.url);
            const { paper } = JSON.parse(await readFile(source, 'utf8'));
            assert.ok(article.includes('>' + paper.replaceAll('&', '&amp;') + '</a>'), path);
          }
          assert.match(article, /blog-panorama.*blog-panels.*blog-body.*study-note/s, path);
          for (const [, url] of article.matchAll(/<img [^>]*src="([^"]+)"/g)) {
            assert.ok(url.startsWith('/question-pages/'), path);
            assets.add(url);
          }
        }
      }
    }
  }
  for (const url of assets) assert.ok((await readFile((process.env.FEATURE_TEST_OUT_DIR || 'build') + url)).length, url);
});

test('user-blog preserves post language and credits the cited paper, not the blog author', async () => {
  const chinese = '/aigc-watermarking-role-future-gen-ai-era-20260225/zho';
  const english = '/low-volatility-anomaly-adaptive-multi-factor-model-20260225/eng';
  const profile = 'https://scholar.google.com/citations?user=uuQA_rcAAAAJ';
  const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  for (const locale of ['zh', 'en']) {
    const path = '/' + locale + '/user-blog';
    const home = await fetchPage('/' + locale + '/home');
    assert.ok(home.html.includes('href="' + path + '"'));
    const list = await fetchPage(path);
    assert.equal(list.status, 200);
    assert.equal(schema(list.html)['@type'], 'CollectionPage');
    assert.equal((list.html.match(/class="List_research-item__/g) || []).length, 30);
    assert.ok(list.html.includes('href="' + path + (locale === 'zh' ? chinese : english) + '"'));
    assert.ok(list.html.includes('action="' + path + '" method="get"'));
    assert.ok(list.html.includes('href="' + path + '?page=2"'));
    const sitemap = await fetchPage(path + '/sitemap.xml');
    assert.ok(sitemap.html.includes('<loc>https://wispaper.ai' + path + chinese + '</loc>'));

    const post = await fetchPage(path + chinese + '?author=NotACredit&linkedin=https://example.org');
    assert.equal(post.status, 200);
    const { html } = post;
    assert.ok(html.includes('rel="canonical" href="https://wispaper.ai' + path + chinese + '"'));
    assert.ok(html.includes('href="' + profile + '" target="_blank" rel="noopener noreferrer"'));
    assert.ok(html.includes(locale === 'zh' ? '论文第一作者' : 'First author of the paper'));
    assert.match(html, /<h1[^>]*>\[SoK\].*供应链安全<\/h1>.*blog-credit.*Kui Ren.*Google Scholar.*TL;DR/s);
    assert.equal((html.match(/type="radio"/g) || []).length, 6);
    assert.equal((html.match(/<figcaption>/g) || []).length, 2);
    assert.equal((html.match(/href="#section-/g) || []).length, 10);
    assert.equal((html.match(/data-agent-card="user-blog"/g) || []).length, 1);
    assert.doesNotMatch(html, /__next_f|\/base-ssr\/|NotACredit|example\.org/);
    const article = schema(html);
    assert.equal(article['@type'], 'BlogPosting');
    assert.equal(article.inLanguage, 'zh-CN');
    assert.equal(article.author, undefined);
    assert.equal(article.datePublished, undefined);
    assert.equal(article.citation['@type'], 'ScholarlyArticle');
    assert.equal(article.citation.url, 'https://arxiv.org/abs/2411.11478');
    assert.deepEqual(article.citation.author.sameAs, [profile]);

    const other = await fetchPage(path + english + '?author=Kui%20Ren');
    assert.equal(other.status, 200);
    assert.equal(schema(other.html).inLanguage, 'en');
    assert.equal(schema(other.html).citation.author.name, 'Robert A. Jarrow');
    assert.deepEqual(schema(other.html).citation.author.sameAs, ['https://scholar.google.com/citations?user=8-Nx8DcAAAAJ']);
    assert.doesNotMatch(other.html, /Kui Ren|kui-ren-068a9414|uuQA_rcAAAAJ|2411\.11478/);
  }
});

test('the Chinese low-volatility archive entry links the same study as the English reading', async () => {
  const path = '/zh/user-blog/low-volatility-anomaly-adaptive-multi-factor-model-20260225/zho';
  const { html: index } = await fetchPage('/zh/user-blog');
  const { html } = await fetchPage(path);
  const subject = html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];
  assert.ok(subject && index.includes('>' + subject + '</span>'));
  assert.doesNotMatch(html, /Journal of Finance/);
  assert.match(html, /10\.1142\/s0219024923500206.*8-Nx8DcAAAAJ.*0\.973.*0\.951.*0\.982/s);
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
    for (const feature of features.filter(item => item !== 'literature-review')) {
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
    for (const feature of features.filter(item => item !== 'literature-review')) {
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

test('other feature pages do not show the review taxonomy', async () => {
  for (const feature of ['idea-discovery', 'paper-review', 'nsfc-proposal']) {
    assert.doesNotMatch((await fetchPage('/zh/' + feature)).html, /class="cap-tax"/, feature);
  }
});

test('the literature review page opens source-backed case excerpts in the hero and leads with real references', async () => {
  for (const { host, locale } of editions) {
    const brand = host === 'qiewenpaper.com' ? 'qiewen' : 'wispaper';
    const path = '/' + locale + '/literature-review';
    const { html } = await fetchPage(path, host);
    const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '';
    assert.match(h1, locale === 'zh' ? /每一篇文献都真实可查/ : /every paper is real/, path + ' h1');
    const hero = html.slice(html.indexOf('<section class="fs-hero"'), html.indexOf('<section class="l4 l4-proof"'));
    assert.doesNotMatch(hero, /<video|lv-hv-frame/, path + ' no hero player');
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    assert.ok(!graph.some(node => node['@type'] === 'VideoObject'), path + ' no video metadata');
    const cases = graph.find(node => node['@type'] === 'ItemList');
    if (brand === 'wispaper') {
      const expected = [
        ['sleep', 'wrist/literature.md', 'evidence_table.csv', 'a7f01cb9-f86c-471f-b307-d79f9d839dea'],
        ['distillation', 'distillation/survey.md', 'research-dialogue.md', 'e60bed7d-e235-4fbd-920b-510d4784dbff'],
        ['clouds', 'marine/literature.md', 'mcb_evidence_overview_v2.svg', '8f681472-691e-42da-bc4a-7adb4ab4ec01'],
      ];
      assert.equal((hero.match(/role="tab" id="lh-tab-/g) || []).length, expected.length);
      assert.equal((hero.match(/class="lh-tools" role="tablist"/g) || []).length, expected.length);
      assert.equal(cases.itemListElement.length, expected.length);
      assert.match(hero, /class="lh-panel"><div class="lh-case-list"[^>]+aria-orientation="vertical"/);
      const mobile = hero.match(/class="lh-case-picker"><select[^>]*>([\s\S]*?)<\/select>/)?.[1];
      assert.equal((mobile?.match(/<option /g) || []).length, expected.length);
      for (const [index, [id, file, auxiliary, uuid]] of expected.entries()) {
        const url = 'https://www.wispaper.ai/app/agent/' + uuid;
        const tab = hero.match(new RegExp('<button[^>]*id="lh-tab-' + id + '"[^>]*>[\\s\\S]*?</button>'))?.[0];
        assert.ok(tab?.includes('aria-controls="lh-panel-' + id + '"') && tab.includes('aria-selected="' + (index === 0) + '"'));
        const panel = hero.split('id="lh-panel-' + id + '"')[1]?.split('</article>')[0];
        for (const tool of ['files', 'search', 'plan', 'preview']) {
          assert.ok(panel.includes('data-tool="' + tool + '"'), path + ' case tool ' + tool);
        }
        const source = '/feature-seo/review-documents/' + file;
        const filename = file.split('/').at(-1);
        const original = await readFile(new URL('../public' + source, import.meta.url), 'utf8');
        assert.ok(panel?.includes('href="' + url + '"') && panel.includes('href="' + source + '" download="' + filename + '"'), path + ' replay and original');
        assert.ok(panel.includes(original.split('\n')[0].slice(2)), path + ' document title from the original Markdown');
        assert.ok(panel.includes('aria-expanded="false" aria-controls="lh-reader-' + id + '"'), path + ' full text control');
        const downloaded = await fetchPage(source, host);
        assert.equal(downloaded.status, 200);
        assert.equal(downloaded.html, original);
        const auxSource = source.slice(0, source.lastIndexOf('/') + 1) + auxiliary;
        const auxDownload = await fetchPage(auxSource, host);
        assert.equal(auxDownload.status, 200);
        assert.equal(auxDownload.html, await readFile(new URL('../public' + auxSource, import.meta.url), 'utf8'));
        assert.equal(cases.itemListElement[index].url, url);
        assert.ok(tab.includes(cases.itemListElement[index].name), path + ' visible case name matches metadata');
      }
      assert.ok(hero.indexOf('class="lh-cases"') > hero.indexOf('class="fs-chip'), path + ' case browser after task examples');
    } else {
      assert.match(hero, /录屏制作中/);
      assert.doesNotMatch(hero, /class="lh-cases"|lh-panel-/);
      assert.equal(cases, undefined);
    }
    // The case window and its heading are gone; the page is still.
    assert.doesNotMatch(html, /class="v2-cases"|class="flow"|class="fx-output sp"|看一篇综述如何写成|See how a review comes together/, path + ' case window removed');
    assert.match(html, /class="fs-page fs-literature-review"[^>]*data-still="true"/, path + ' still');
    // Order after the hero; the scenarios were folded into the cards and the after section.
    const order = ['l4 l4-proof', 'l4 l4-caps', 'v2-advantages', 'l4 l4-after', 'l4 l4-howto'].map(name => html.indexOf('<section class="' + name + '"'));
    assert.doesNotMatch(html, /class="lv lv-scenarios"|付费墙/, path + ' merged, no paywall wording');
    order.forEach((at, i) => assert.ok(at > 0 && (i === 0 || at > order[i - 1]), path + ' order ' + i));
    assert.ok(html.indexOf('id="fs-faq"') > order.at(-1) && html.indexOf('<section class="fx-closing"') > html.indexOf('id="fs-faq"'), path + ' faq and closing last');
    const proof = html.match(/<section class="l4 l4-proof"[\s\S]*?<\/section>/)?.[0] || '';
    assert.match(proof, /id="citation-reader"/, path + ' deep link');
    for (const [number, doi, author, journal, year] of [
      [2, '10.1029/2019AV000111', 'Diamond', 'AGU Advances', 2020],
      [3, '10.1126/science.abd3980', 'Glassmeier', 'Science', 2021],
    ]) {
      const current = number === 3;
      assert.ok(proof.includes('aria-pressed="' + current + '" aria-controls="citation-source">[' + number + ']</button>'));
      const record = proof.split('class="l4-source-page" aria-hidden="' + !current + '">')[1]?.split('</a>')[0];
      assert.ok(record?.includes('href="https://doi.org/' + doi + '"'), path + ' original paper');
      assert.ok(record.includes(author) && record.includes(journal) && record.includes(year), path + ' publication details');
      const labels = [...record.matchAll(/<dt>([^<]+)<\/dt>/g)].map(match => match[1]);
      assert.deepEqual(labels, locale === 'zh' ? ['作者', '年份', '期刊', 'DOI'] : ['Authors', 'Year', 'Journal', 'DOI']);
    }
    for (const pattern of locale === 'zh' ? [/多维拆解搜索/, /符合学科惯用的综述结构/, /精读全文/, /框架主图/] : [/sub-questions/, /A review structured for your field/, /Reads the full text/, /framework figure/])
      assert.match(html, pattern, path + ' ' + pattern);
    assert.doesNotMatch(html, /name="robots"/, path + ' indexable');
  }
});

test('current literature reviews show a six-part discipline-specific outline and three comparison rows', async () => {
  for (const { host, locale } of editions) {
    const { html } = await fetchPage('/' + locale + '/literature-review', host);
    const caps = html.match(/<section class="l4 l4-caps"[\s\S]*?<\/section>/)[0];
    const tree = caps.match(/<ol class="l4-search-tree">([\s\S]*?)<\/ol>/)[1];
    const branches = [...tree.matchAll(/<li><span>(\d+)<\/span>([^<]+)<\/li>/g)].map(([, number, title]) => [number, title]);
    assert.deepEqual(branches, locale === 'zh'
      ? [['01', '船迹与卫星观测'], ['02', '气候模型与效应估计'], ['03', '样本偏差与不确定性']]
      : [['01', 'Ship tracks and satellite observations'], ['02', 'Climate models and cooling estimates'], ['03', 'Sampling bias and uncertainty']]);
    assert.doesNotMatch(caps, /<button\b|<a\b|l4-w-count/);
    assert.match(caps, /id="review-structure"/);
    assert.match(caps, /<li data-on="true"><span>03<\/span>/);
    assert.ok(caps.includes(locale === 'zh' ? '来源：全文' : 'Source: full text'));
    const outline = caps.match(/<ol class="l4-w-toc">([\s\S]*?)<\/ol>/)[1];
    const sections = [...outline.matchAll(/<li[^>]*><span>\d+<\/span>([^<]+)<\/li>/g)].map(match => match[1]);
    assert.deepEqual(sections, locale === 'zh'
      ? ['研究背景：海洋低云与气候', '分类框架：观测与模拟', '增亮效应的证据比较', '挑战与局限：船迹样本偏差', '未来方向：长期观测', '结论']
      : ['Background: marine clouds', 'Framework: data and models', 'Comparing cooling estimates', 'Limits of ship-track evidence', 'Future work: longer records', 'Conclusions']);
    assert.doesNotMatch(caps, /l4-retry|下载权限|换条路|Finds another way|Publisher PDF|Europe PMC/);
    const comparison = html.match(/<table class="fx-compare"[\s\S]*?<\/table>/)[0];
    const rows = [...comparison.matchAll(/<th scope="row">([^<]+)<\/th>/g)].map(match => match[1]);
    assert.deepEqual(rows, locale === 'zh' ? ['文献真实性', '检索范围', '写完之后'] : ['Real references', 'Search coverage', 'After the review']);
    assert.equal((comparison.match(/<td /g) || []).length, 6);
  }
});

test('literature review copy qualifies citations and gives a paper count only in the current search step', async () => {
  for (const { host, locale } of editions) {
    for (const version of ['', '?v=3']) {
      const { html } = await fetchPage('/' + locale + '/literature-review' + version, host);
      assert.match(html, locale === 'zh' ? /近乎零幻觉/ : /near-zero hallucinations/i);
      assert.match(html, locale === 'zh' ? /关键文献/ : /key papers/i);
      assert.doesNotMatch(html, /(?:近乎){2}|(?<!近乎)(?:零|0)\s*幻觉|(?<!near-)\bzero hallucinat|流派/i);
      let otherCopy = html;
      if (!version) {
        const howto = html.match(/<section class="l4 l4-howto"[\s\S]*?<\/section>/)[0];
        const steps = [...howto.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(match => match[1]);
        assert.equal(steps.length, 5);
        assert.match(howto, /id="l4-howto-title"/);
        const subtitle = locale === 'zh'
          ? '看清已有研究的共识、分歧和空白。'
          : 'See where studies agree, where they differ, and what remains unanswered.';
        assert.ok(howto.includes('<p>' + subtitle + '</p>'), host + ' ' + locale + ' how-to subtitle');
        const count = locale === 'zh' ? '20 篇以上' : '20 or more papers';
        assert.ok(steps[1].includes(count));
        otherCopy = html.replace(howto, howto.replace(steps[1], steps[1].replace(count, '')));
        assert.deepEqual([...howto.matchAll(/<dt>[\s\S]*?<\/svg>([^<]+)<\/dt>/g)].map(match => match[1]),
          locale === 'zh' ? ['快速模式', '标准模式'] : ['Quick mode', 'Standard mode']);
        assert.doesNotMatch(howto, /<button\b|role="button"/);
      }
      assert.doesNotMatch(otherCopy, /[3三]\s*(?:到|至|[–—~\-]|to)\s*[5五]\s*(?:篇|papers?)|20\s*(?:篇以上|\+\s*papers?|or more papers)/i);
    }
  }
});

test('literature review prerenders six closed FAQs with examples, contextual links and matching answers in structured data', async () => {
  for (const { host, locale } of editions) {
    const path = '/' + locale + '/literature-review';
    const { html } = await fetchPage(path, host);
    const faqHtml = html.match(/<section\b[^>]*id="fs-faq"[^>]*>([\s\S]*?)<\/section>/)[1];
    const decode = text => text.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#x27;/g, "'");
    const rows = [...faqHtml.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)];
    const expected = locale === 'zh'
      ? ['开题报告里的国内外研究现状怎么写？', 'AI 写文献综述会编造参考文献吗？怎么核实？', '怎么查我的论文选题有没有人做过？',
        '怎么限定文献综述的范围，只看近五年的研究？', '写文献综述时找不到论文全文，只有摘要能引用吗？', '写文献综述，该选快速综述还是深度综述？']
      : ['How do I compare research from my country and abroad in a thesis proposal?', 'Can AI invent references in a literature review? How do I check them?',
        'How can I find out whether someone has already studied my thesis topic?', 'How do I limit my literature review to studies from the past five years?',
        'Can I cite an abstract in a literature review if I cannot get the full paper?', 'Should I choose a quick review or a deep review?'];
    assert.equal(rows.length, 6);
    assert.equal((faqHtml.match(/<a\s/g) || []).length, 2, 'no duplicate links below the list');
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const entities = ld['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity;
    assert.equal(entities.length, rows.length);
    rows.forEach(([, attrs, body], i) => {
      assert.doesNotMatch(attrs, /\bopen\b/);
      const question = decode(body.match(/<summary>([^<]+)<svg/)[1]);
      assert.equal(question, expected[i]);
      const answer = [...body.matchAll(/<(p|a)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m => decode(m[2].replace(/<[^>]*>/g, ''))).join('\n\n');
      assert.ok(answer.length > 0);
      assert.equal(entities[i].name, question);
      assert.equal(entities[i].acceptedAnswer.text, answer);
      const links = [...body.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
      assert.deepEqual(links, i === 0 ? ['./survey'] : i === 2 ? ['./scholar-search'] : []);
    });
    if (locale === 'zh') {
      assert.match(rows[0][2], /请梳理生成式 AI 反馈对大学生英语写作的影响，比较国内外研究如何衡量写作进步，并列出每项结论对应的论文。/);
      assert.match(rows[3][2], /只看近五年发表、以大学生为对象的实证研究，排除面向中小学生的研究。/);
    }
  }
});

test('the third-round literature review page stays available at ?v=3, out of the index', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const edition of ['qiewen/zh', 'wispaper/:locale']) {
    const archive = '/feature-pages/' + edition + '/literature-review.v3.html';
    const rules = config.rewrites.filter(rule => rule.destination === archive);
    assert.equal(rules.length, edition.startsWith('qiewen') ? 2 : 1);
    for (const rule of rules) {
      assert.ok(rule.has.some(item => item.type === 'query' && item.key === 'v' && item.value === '3'));
      assert.ok(config.rewrites.indexOf(rule) < config.rewrites.findIndex(item => item.destination.endsWith('/:feature.html')));
    }
  }
  for (const { host, locale } of editions) {
    const path = '/' + locale + '/literature-review';
    const { status, html } = await fetchPage(path + '?v=3', host);
    assert.equal(status, 200, path);
    assert.match(html, /<meta name="robots" content="noindex"/, path + ' noindex');
    assert.match(html, /<link rel="canonical" href="[^"]*\/literature-review"/, path + ' canonical to live page');
    assert.match(html, /class="v2-cases"/, path + ' case window kept');
    assert.match(html, /<section class="flow"/, path + ' timeline kept');
    assert.doesNotMatch(html, /data-still|class="lv-hero-video"/, path + ' third-round layout');
  }
});

test('advantages and audience come before the FAQ and closing input, with search-friendly headings', async () => {
  const headings = {
    'literature-review': { zh: /为什么用 ?(?:WisPaper|切问) ?写文献综述/, en: /Why use WisPaper for your literature review/ },
    'paper-review': { zh: /为什么用 ?(?:WisPaper|切问) ?做投稿前 AI 审稿/, en: /Why use WisPaper for pre-submission peer review/ },
  };
  for (const { host, locale } of editions) {
    for (const feature of features.filter(item => item !== 'literature-review')) {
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

test('research figure details prerender one result workbench, with locale-specific uploads and crawl paths', async () => {
  const origin = 'https://wispaper.ai';
  const sitemap = (await fetchPage('/sitemap-examples.xml')).html;
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok((await fetchPage('/sitemap.xml')).html.includes(origin + '/sitemap-examples.xml'));
  assert.doesNotMatch(sitemap, /\/share\/|page=1\b|\/my-shares|\/mock\//);
  for (const lang of ['zh', 'en']) {
    const prefix = '/' + lang;
    const all = prefix + '/examples';
    const svg = prefix + '/image-to-svg/examples';
    const pptx = prefix + '/image-to-pptx/examples';
    const page = async path => {
      const { status, html } = await fetchPage(path);
      assert.equal(status, 200, path);
      assert.ok(html.includes('<link rel="canonical" href="' + origin + path + '"'), path);
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1, path);
      assert.ok(urls.includes(origin + path), path);
      if (!path.includes('/examples/')) {
        const header = html.match(/<header\b[^>]*class="fs-header"[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? '';
        const selected = [...header.matchAll(/<a href="([^"]+)" aria-current="page"/g)];
        assert.deepEqual(selected.map(match => match[1]), [all, all], path);
        const resources = header.match(/<details class="fs-resources">([\s\S]*?)<\/details>/)?.[1] ?? '';
        assert.ok(resources.includes(lang === 'zh' ? '<summary>资源' : '<summary>Resources'), path);
        assert.ok(resources.includes('href="' + all + '"'), path);
        assert.ok(resources.includes(lang === 'zh' ? '案例库' : 'Example Gallery'), path);
      }
      assert.doesNotMatch(html, /社区案例|Community examples|同意公开|shared with permission/i);
      for (const locale of ['en', 'zh']) {
        assert.ok(html.includes('rel="alternate" hrefLang="' + (locale === 'en' ? 'en' : 'zh-CN') +
          '" href="' + origin + path.replace(prefix + '/', '/' + locale + '/') + '"'), path);
      }
      return html;
    };
    const links = html => [...html.matchAll(/<figure class="ic-card"[^>]*><a href="([^"]+)"/g)].map(m => m[1]);
    const pages = async (path, counts) => {
      const ids = [];
      for (const [i,count] of counts.entries()) {
        const html = await page(path + (i ? '?page=' + (i+1) : ''));
        checkFigureCards(html);
        assert.equal(links(html).length, count);
        assert.equal(html.includes('class="ic-pager"'), counts.length > 1);
        assert.equal((html.match(/<img src="[^"]+" alt="[^"]+" loading=/g) ?? []).length, count);
        if (i+1 < counts.length) assert.ok(html.includes('href="' + path + '?page=' + (i+2) + '"'));
        ids.push(...links(html));
      }
      assert.equal(new Set(ids).size,ids.length);
      return ids;
    };
    const cards = await pages(all, [12,5]);
    assert.deepEqual(new Set(cards),new Set([...await pages(svg,[12,1]),...await pages(pptx,[4])]));
    for (const path of cards) {
      const html = await page(path);
      const format = path.includes('image-to-svg') ? 'svg' : 'pptx';
      assert.equal(checkExampleWorkbench(html, path), '/app/tools/png-to-' + format + '?lang=' + lang);
      assert.ok(html.includes('class="im-back" href="' + (format === 'svg' ? svg : pptx) + '"'));
    }
    for (const id of ['fusion','cells','benchmark','lora','corpus','signaling','network','matrix','optics']) {
      const path = pptx + '/' + id;
      const { status, html } = await fetchPage(path);
      assert.equal(status, 200);
      assert.match(html, /name="robots" content="noindex"/);
      assert.equal(checkExampleWorkbench(html, path), '/app/tools/png-to-pptx?lang=' + lang);
    }
    for (const path of [svg, pptx]) {
      const landing = (await fetchPage(path.slice(0,-9))).html;
      const picks = path === svg ? ['lora-gralora','dailyclue','robot-training'] : ['pipeline','expression','curves'];
      checkFigureCards(landing);
      assert.deepEqual(links(landing), picks.map(id => path + '/' + id));
      assert.ok(landing.includes('id="examples"') && landing.includes('href="' + path + '"'));
    }
    assert.equal((await fetchPage(all + '?page=1')).status,308);
    for (const path of [all + '?page=3',pptx + '?page=2',svg + '/unknown']) {
      assert.equal((await fetchPage(path)).status,404,path);
    }
  }
});

test('resource rewrites preserve edition, query states and branded first responses', async () => {
  const { rewrites } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const routes = rewrites.filter(row => row.source.includes(':section('));
  const [front, filtered, sitemap, insights, questions, community] = routes;
  assert.equal(front.source, filtered.source);
  assert.deepEqual(front.missing.filter(h => h.type === 'query').map(h => h.key), ['q', 'page', 'topic']);
  assert.equal(front.destination, '/feature-pages/wispaper/:locale/:section.html');
  assert.equal(filtered.destination, '/api/resources?resource=/:locale/:section');
  assert.equal(sitemap.destination, '/feature-pages/wispaper/:locale/:section/sitemap.xml');
  assert.equal(insights.destination, '/feature-pages/wispaper/:locale/:section/:slug/:language.html');
  assert.equal(questions.destination, '/api/resources?resource=/:locale/:section/:slug');
  assert.equal(community.destination, '/api/resources?resource=/:locale/:section/:slug/:language');
  for (const route of routes) {
    const pattern = new RegExp('^' + route.missing.find(h => h.type === 'host').value + '$');
    assert.ok(pattern.test('qiewenpaper.com') && !pattern.test('wispaper.ai'));
  }

  const { renderResource } = await import('../.resource-server/render.mjs');
  const host = 'wispaper.ai';
  for (const locale of ['zh', 'en']) {
    for (const [section, count] of [['research', 60], ['faq', 30]]) {
      const base = '/' + locale + '/' + section;
      const html = await renderResource(base, host, new URLSearchParams('page=2'));
      assert.equal((html.match(/data-order="/g) ?? []).length, count);
      assert.ok(html.includes('data-number="2"') && !html.includes('class="journal-more"'));
      const href = html.match(/<a class="(?:List_research-item|FAQList_faq-item)[^"]*" href="([^"]+)"/)[1];
      const detail = await renderResource(href, host, new URLSearchParams());
      assert.ok(detail.includes('data-source="object"'));
      assert.ok(detail === (await fetchPage(href)).html, href);
    }
  }
  for (const [path, domain] of [['/zh/blog', 'qiewenpaper.com'], ['/zh/research/-bad', host], ['/en/faq/sitemap.xml', host]]) {
    assert.equal(await renderResource(path, domain, new URLSearchParams()), null);
  }
});
