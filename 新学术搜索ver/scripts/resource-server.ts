import { matchQuestionPage } from '../src/components/questions/routes';
import { serveQuestions } from './render-questions';

// Replaced during the client build, not a user-supplied script URL.
declare const RESOURCE_CLIENT: string;

export async function renderResource(path: string, host: string, params: URLSearchParams) {
  const page = matchQuestionPage(path, host);
  if (!page || page.slug === 'sitemap.xml') return null;
  return serveQuestions(page, params, RESOURCE_CLIENT);
}
