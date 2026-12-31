import { renderResource } from '../.resource-server/render.mjs';

// Vercel sends the public path as a rewrite parameter. Never accept an origin
// from the browser: the renderer only matches known locale + section routes.
export default async function handler(request, response) {
  const url = new URL(request.url, 'http://localhost');
  const path = url.pathname === '/api/resources' ? url.searchParams.get('resource') : url.pathname;
  response.setHeader('Cache-Control', 'private, no-store');
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.setHeader('Allow', 'GET, HEAD');
    return response.writeHead(405).end();
  }
  try {
    const html = path && await renderResource(path, request.headers.host, url.searchParams);
    if (!html) return response.writeHead(404, { 'X-Robots-Tag': 'noindex' }).end();
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(request.method === 'HEAD' ? undefined : html);
  } catch {
    response.writeHead(502, { 'X-Robots-Tag': 'noindex' }).end();
  }
}
