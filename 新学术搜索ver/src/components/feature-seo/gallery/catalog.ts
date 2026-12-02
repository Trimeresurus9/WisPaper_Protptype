import { AppWindow, LayoutGrid, PanelTop, PanelsTopLeft, SquarePen, TextQuote } from 'lucide-react';
import type { Brand, Feature, Locale } from '../content';

export const features: Feature[] = ['idea-discovery', 'literature-review', 'paper-review', 'nsfc-proposal'];
export { featureIcons } from '../featureIcons';
export const editions = {
  'wp-zh': { brand: 'wispaper', locale: 'zh', label: 'WisPaper 中文' },
  'wp-en': { brand: 'wispaper', locale: 'en', label: 'WisPaper English' },
  'qw-zh': { brand: 'qiewen', locale: 'zh', label: '切问中文' },
} as const satisfies Record<string, { brand: Brand; locale: Locale; label: string }>;

export const modules = {
  frame: {
    name: '导航与页脚', component: 'FeaturePageFrame', icon: PanelTop,
    note: '根据品牌和语言生成导航，当前功能保持选中。页脚复用同一品牌入口。',
    files: ['FeatureLandingLayout.tsx', 'feature-seo.css'],
    primitives: ['button', 'separator'],
  },
  hero: {
    name: '首屏', component: 'FeatureHero', icon: PanelsTopLeft,
    note: '首屏依次是功能标签、含主关键词的标题、一句话副标题和输入框。提交按钮放在框内。',
    files: ['FeatureLandingLayout.tsx', 'FeatureSeoPage.tsx', 'FeatureTaskForm.tsx', 'content.ts', 'feature-seo.css', 'feature-task-form.css'],
    primitives: ['field', 'textarea', 'button'],
  },
  form: {
    name: '任务输入', component: 'FeatureTaskForm', icon: SquarePen,
    note: '灵感、综述和申请书从输入主题或文本开始，评审从选择 PDF 开始。',
    files: ['FeatureTaskForm.tsx', 'feature-task-form.css', 'featureTask.tsx'],
    primitives: ['field', 'label', 'textarea', 'button'],
  },
  steps: {
    name: '案例窗口', component: 'FeatureCaseStudio', icon: AppWindow,
    note: '左侧是真实案例的标题，右侧每个案例依次播放：提出任务、Agent 工作中、交付成果。窗口右上角是当前案例的回放链接。进入视野后播放一轮，悬停时停住，所有状态下高度不变。',
    files: ['FeatureCaseStudio.tsx', 'feature-case-studio.css', 'landingContent.ts'],
    primitives: [],
  },
  capabilities: {
    name: '产物演示', component: 'FeatureCapabilities', icon: LayoutGrid,
    note: '四张卡片各演示一项产物，进入视野时逐步出现一次，之后保持完成状态。次要信息用骨架条代替，突出每张卡的要点。',
    files: ['FeatureCapabilities.tsx', 'feature-capabilities.css', 'landingContent.ts'],
    primitives: [],
  },
  guide: {
    name: '使用问答', component: 'FeatureDecisionGuide', icon: TextQuote,
    note: '落地页只显示常见问题，站内资源链接放在问题下方。展开问题时使用当前品牌和语言的内容。',
    files: ['FeatureDecisionGuide.tsx', 'feature-guide.css', 'content.ts', 'proposalContent.ts'],
    primitives: ['card', 'button'],
  },
} as const;

export type ModuleId = keyof typeof modules;
export type Edition = keyof typeof editions;
export type Selection = { module: ModuleId; feature: Feature | 'all'; edition: Edition };
export const initialSelection: Selection = { module: 'form', feature: 'all', edition: 'wp-zh' };

export function readSelection(): Selection {
  const params = new URLSearchParams(location.search);
  const requestedModule = params.get('module');
  const module = requestedModule === 'preview' || requestedModule === 'workbench' ? 'steps' : requestedModule as ModuleId;
  const feature = params.get('feature') as Feature;
  const edition = params.get('edition') as Edition;
  return {
    module: Object.prototype.hasOwnProperty.call(modules, module) ? module : initialSelection.module,
    feature: features.includes(feature) ? feature : initialSelection.feature,
    edition: Object.prototype.hasOwnProperty.call(editions, edition) ? edition : initialSelection.edition,
  };
}

export function selectionHref(selection: Selection) {
  const params = new URLSearchParams();
  if (selection.module !== initialSelection.module) params.set('module', selection.module);
  if (selection.feature !== 'all') params.set('feature', selection.feature);
  if (selection.edition !== initialSelection.edition) params.set('edition', selection.edition);
  const query = params.toString();
  return location.pathname + (query ? '?' + query : '');
}
