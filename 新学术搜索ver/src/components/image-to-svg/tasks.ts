import { localTasks, type LocalTask } from '../conversion/localTasks';
import type { Brand } from '../feature-seo/content';
import type { VectorDrawing } from './vectorize';

export interface SvgTask extends LocalTask {
  drawing?: VectorDrawing;
}
export type SvgSurface = 'landing' | 'tools' | 'agent';

// The fragment identifies a draft on this browser only. No image or private task
// ID is included in a request to the public page, canonical URL, or sitemap.
export function taskIdFromHash() {
  return new URLSearchParams(location.hash.slice(1)).get('image');
}
export function taskLink(href: string, id?: string) {
  return href + (id ? '#image=' + encodeURIComponent(id) : '');
}
export const svgTasks = localTasks<SvgTask>('svg');
// Both brands share one origin in local previews, but never share upload history.
const qiewenTasks = localTasks<SvgTask>('svg', {
  name: 'qiewen-local-svg', table: 'tasks', fragment: 'image', read: task => task, write: task => task,
});
export const svgStore = (brand: Brand) => brand === 'qiewen' ? qiewenTasks : svgTasks;
export const saveSvgTask = svgTasks.save;
export const loadSvgTask = svgTasks.get;
export const svgAgentPath = (locale: string) => '/app/agent?tool=image-to-svg&lang=' + locale;
export { pptxToolPath as pptxPath, svgToolPath } from './content';
