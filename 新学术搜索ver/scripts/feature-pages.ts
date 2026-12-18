import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer, type EnvironmentModuleNode, type Plugin, type ResolvedConfig, type ViteDevServer } from 'vite';
import type { OutputBundle, OutputChunk } from 'rollup';
import { featurePath, featureRoutes, featureVariant, isQiewenHost, matchFeatureRoute, type FeatureBrand, type PublicFeatureRoute } from '../src/components/feature-seo/routes';
import { markets, matchMarketHome, matchSourceRoute, sourcePath, sourceRoutes, type SourceRoute } from '../src/components/feature-seo/sourceRoutes';
import { reviewDocuments } from './review-documents';
import { crawlFileContent, crawlFiles } from './feature-search-files';

const renderEntry = '/scripts/render-feature.tsx';
const sourceRenderEntry = '/src/components/feature-seo/sourceRender.tsx';
const clientEntry = '/src/components/feature-seo/feature-client.tsx';

function staticPath(route: PublicFeatureRoute) {
  return 'feature-pages/' + route.brand + featurePath(route) + (route.variant ? '.' + route.variant : '') + '.html';
}

function sourceStaticPath(route: SourceRoute) {
  return 'source-pages/' + route.brand + sourcePath(route) + '.html';
}

function cssForBuild(chunk: OutputChunk, bundle: OutputBundle, seen = new Set<string>()): string[] {
  if (seen.has(chunk.fileName)) return [];
  seen.add(chunk.fileName);
  const styles = chunk.imports.flatMap(filename => {
    const dependency = bundle[filename];
    return dependency?.type === 'chunk' ? cssForBuild(dependency, bundle, seen) : [];
  });
  return [...styles, ...Array.from(chunk.viteMetadata?.importedCss ?? [], filename => '/' + filename)];
}

async function cssForDev(server: ViteDevServer) {
  const root = await server.environments.ssr.moduleGraph.getModuleByUrl(renderEntry);
  const seen = new Set<EnvironmentModuleNode>();
  const styles: string[] = [];
  function visit(node: EnvironmentModuleNode) {
    if (seen.has(node)) return;
    seen.add(node);
    if (node.url.endsWith('.css')) styles.push(node.url);
    else node.importedModules.forEach(visit);
  }
  if (root) visit(root);
  return styles;
}

function communityFile(url: URL, brand: FeatureBrand) {
  const root = 'feature-pages/' + brand;
  if (url.pathname === '/sitemap-examples.xml') return root + url.pathname;
  return root + url.pathname + (url.searchParams.has('page') ? '.' + url.searchParams.get('page') : '') + '.html';
}

// Route the local brand prefix and the Chinese site to the same tool shell.
function qiewenSvgTool(req: IncomingMessage) {
  const path = new URL(req.url || '/', 'http://localhost').pathname;
  return path === '/qiewen/app/tools/png-to-svg' ||
    (path === '/app/tools/png-to-svg' && isQiewenHost(req.headers.host || ''));
}

function communityRequest(req: IncomingMessage, res: ServerResponse) {
  if (!req.url || !['GET','HEAD'].includes(req.method || '')) return;
  const url = new URL(req.url, 'http://localhost');
  const prefix = url.pathname.startsWith('/qiewen/') ? '/qiewen' : '';
  const brand: FeatureBrand = prefix || isQiewenHost(req.headers.host || '') ? 'qiewen' : 'wispaper';
  url.pathname = url.pathname.slice(prefix.length);
  if (!/^\/(?:zh|en)\/(?:(?:image-to-(?:svg|pptx)\/)?examples(?:\/|$)|image-to-pptx\/?$)/.test(url.pathname)
    && url.pathname !== '/sitemap-examples.xml') return;
  res.setHeader('Cache-Control','no-store');
  const page = url.searchParams.get('page');
  if (!/^\/(?:sitemap-examples\.xml|(?:zh|en)\/(?:examples|image-to-pptx|image-to-(?:svg|pptx)\/examples(?:\/[\w-]+)?)\/?)$/.test(url.pathname)
    || (page !== null && (!/^[1-9]\d{0,8}$/.test(page) || url.searchParams.getAll('page').length !== 1 || !/\/examples\/?$/.test(url.pathname)))) {
    res.writeHead(404).end();
    return;
  }
  if (url.pathname.endsWith('/') || page === '1') {
    if (page === '1') url.searchParams.delete('page');
    res.writeHead(308,{Location:prefix + url.pathname.replace(/\/$/,'') + url.search}).end();
    return;
  }
  return { url, brand };
}

function resolveRequest(req: IncomingMessage, res: ServerResponse) {
  if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) return;
  const url = new URL(req.url, 'http://localhost');
  const host = req.headers.host ?? '';
  const route = matchFeatureRoute(url.pathname, host);
  const source = matchSourceRoute(url.pathname, host);
  const home = matchMarketHome(url.pathname, host);
  if (route || source || home) {
    if (url.pathname.endsWith('/')) {
      res.writeHead(308, { Location: url.pathname.slice(0, -1) + url.search }).end();
      return;
    }
    if (route) { const variant = featureVariant(url.search, route); const r = variant && route.feature === 'literature-review' ? { ...route, variant } : route; return { route: r, file: staticPath(r) }; }
    if (source) return { source, file: sourceStaticPath(source) };
    if (home) return { home, file: 'source-pages/' + home.brand + '/' + home.locale + '/home.html' };
  }
  const prefix = url.pathname.startsWith('/qiewen/') ? '/qiewen/' : '/';
  const filename = url.pathname.slice(prefix.length);
  const brand: FeatureBrand = prefix === '/qiewen/' || isQiewenHost(host) ? 'qiewen' : 'wispaper';
  const searchFile = crawlFiles.find(name => name === filename);
  if (searchFile) return { brand, searchFile, file: 'feature-pages/' + brand + '/' + searchFile };
  if (brand === 'qiewen' && matchFeatureRoute(url.pathname.replace(/^\/qiewen\//, '/'))?.locale === 'en') {
    res.writeHead(404).end();
  }
}

export function featurePages(): Plugin[] {
  let config: ResolvedConfig;
  return [reviewDocuments(), {
    name: 'public-feature-pages',
    enforce: 'post',
    configResolved(value) { config = value; },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          if (qiewenSvgTool(req)) {
            req.url = '/qiewen-svg.html';
            return next();
          }
          const url = new URL(req.url || '/', 'http://localhost');
          const tool = url.pathname.match(/^\/app\/tools\/png-to-(svg|pptx)$/);
          const intake = tool && url.searchParams.get('variant') !== 'pre';
          if (['GET','HEAD'].includes(req.method || '') && (intake || url.pathname === '/landing')) {
            const locale = url.searchParams.get('lang') === 'en' ? 'en' : 'zh';
            const { renderEntry } = await server.ssrLoadModule('/scripts/render-image-entry.tsx');
            const body = renderEntry(locale,tool?.[1]);
            const styles = '<link rel="stylesheet" href="/src/index.css">' +
              (tool ? '<link rel="stylesheet" href="/src/components/image-share/gallery.css">' : '');
            const template = await readFile(path.join(config.root, 'index.html'), 'utf8');
            const html = template.replace('<html lang="en">', '<html lang="' + locale + '">')
              .replace('</head>', styles + '</head>')
              .replace('<div id="root"></div>', () => '<div id="root">' + (tool ? '<noscript>' + body + '</noscript>' : body) + '</div>');
            const rendered = await server.transformIndexHtml('/index.html',html,req.url);
            res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
            return res.end(req.method === 'HEAD' ? undefined : rendered);
          }
          const community = communityRequest(req, res);
          if (res.writableEnded) return;
          if (community) {
            const renderer = await server.ssrLoadModule(renderEntry);
            const { url, brand } = community;
            if (url.pathname === '/sitemap-examples.xml') {
              res.setHeader('Content-Type','application/xml; charset=utf-8');
              return res.end(req.method === 'HEAD' ? undefined : renderer.communitySitemap(brand));
            }
            const model = renderer.communityModel(url.pathname + url.search, brand);
            if (!model) return res.writeHead(404,{'X-Robots-Tag':'noindex'}).end();
            const html = renderer.renderCommunity(model,clientEntry,await cssForDev(server));
            const body = await server.transformIndexHtml(req.url!,html);
            res.setHeader('Content-Type','text/html; charset=utf-8');
            return res.end(req.method === 'HEAD' ? undefined : body);
          }
          const target = resolveRequest(req, res);
          if (res.writableEnded) return;
          if (!target) return next();
          if (target.searchFile) {
            res.setHeader('Content-Type', target.searchFile.endsWith('.xml') ? 'application/xml; charset=utf-8' : 'text/plain; charset=utf-8');
            res.end(req.method === 'HEAD' ? undefined : crawlFileContent(target.brand, target.searchFile));
            return;
          }
          let html: string;
          if (target.route) {
            const { renderFeature } = await server.ssrLoadModule(renderEntry);
            html = renderFeature(target.route, clientEntry, await cssForDev(server));
          } else {
            const { renderHome, renderSource } = await server.ssrLoadModule(sourceRenderEntry);
            html = target.source ? renderSource(target.source, clientEntry) : renderHome(target.home, clientEntry);
          }
          const body = await server.transformIndexHtml(req.url!, html);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(req.method === 'HEAD' ? undefined : body);
        } catch (error) { next(error); }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (qiewenSvgTool(req)) {
          req.url = '/qiewen-svg.html';
          return next();
        }
        const community = communityRequest(req, res);
        if (res.writableEnded) return;
        if (community) {
          const file = communityFile(community.url, community.brand);
          if (!existsSync(path.resolve(config.root, config.build.outDir, file))) return res.writeHead(404).end();
          req.url = '/' + file;
          return next();
        }
        const target = resolveRequest(req, res);
        if (res.writableEnded) return;
        if (target) req.url = '/' + target.file;
        next();
      });
    },
    async generateBundle(_options, bundle) {
      const client = Object.values(bundle).find((entry): entry is OutputChunk =>
        entry.type === 'chunk' && entry.facadeModuleId === path.join(config.root, clientEntry));
      if (!client) this.error('Feature page client entry missing from the build');
      const styles = [...new Set(cssForBuild(client, bundle))];
      // Only load the public feature tree. The workspace contains browser-only editors.
      const renderer = await createServer({
        configFile: false, root: config.root, appType: 'custom', publicDir: false, plugins: [reviewDocuments()],
        esbuild: { jsx: 'automatic' }, resolve: { alias: config.resolve.alias },
        optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      });
      try {
        const { renderFeature, renderCommunity, communityPaths, communityModel, communitySitemap } = await renderer.ssrLoadModule(renderEntry);
        for (const route of featureRoutes) {
          this.emitFile({ type: 'asset', fileName: staticPath(route), source: renderFeature(route, '/' + client.fileName, styles) });
          // The archived third-round literature review page, for side-by-side comparison.
          if (route.feature === 'literature-review') {
            const v3 = { ...route, variant: 'v3' as const };
            this.emitFile({ type: 'asset', fileName: staticPath(v3), source: renderFeature(v3, '/' + client.fileName, styles) });
          }
        }
        const { renderHome, renderSource } = await renderer.ssrLoadModule(sourceRenderEntry);
        for (const market of markets) {
          this.emitFile({
            type: 'asset', fileName: 'source-pages/' + market.brand + '/' + market.locale + '/home.html',
            source: renderHome(market, '/' + client.fileName),
          });
        }
        for (const source of sourceRoutes) {
          this.emitFile({ type: 'asset', fileName: sourceStaticPath(source), source: renderSource(source, '/' + client.fileName) });
        }
        for (const brand of ['wispaper', 'qiewen'] as const) {
          this.emitFile({type:'asset',fileName:'feature-pages/' + brand + '/sitemap-examples.xml',source:communitySitemap(brand)});
          for (const route of communityPaths(true, brand)) {
            const model = communityModel(route, brand);
            this.emitFile({type:'asset',fileName:communityFile(new URL(route,'http://localhost'), brand),
              source:renderCommunity(model, '/' + client.fileName, styles)});
          }
          for (const name of crawlFiles) {
            this.emitFile({ type: 'asset', fileName: 'feature-pages/' + brand + '/' + name, source: crawlFileContent(brand, name) });
          }
        }
      } finally { await renderer.close(); }
    },
  }];
}
