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
        const { renderFeature } = await renderer.ssrLoadModule(renderEntry);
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
          for (const name of crawlFiles) {
            this.emitFile({ type: 'asset', fileName: 'feature-pages/' + brand + '/' + name, source: crawlFileContent(brand, name) });
          }
        }
      } finally { await renderer.close(); }
    },
  }];
}
