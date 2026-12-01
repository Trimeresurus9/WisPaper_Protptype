import { BookOpenText, PanelTop, PanelsTopLeft, SquarePen, TextQuote } from 'lucide-react';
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
    note: '首屏依次是功能标签、含主关键词的标题、副标题、输入框、示例或任务胶囊和可信度说明。提交按钮放在框内。',
    files: ['FeatureLandingLayout.tsx', 'FeatureSeoPage.tsx', 'FeatureTaskForm.tsx', 'landingContent.ts', 'feature-seo.css', 'feature-task-form.css'],
    primitives: ['field', 'textarea', 'button'],
  },
  form: {
    name: '任务输入', component: 'FeatureTaskForm', icon: SquarePen,
    note: '灵感、综述和申请书从输入主题或文本开始，评审从选择 PDF 开始。',
    files: ['FeatureTaskForm.tsx', 'feature-task-form.css', 'featureTask.tsx'],
    primitives: ['field', 'label', 'textarea', 'button'],
  },
  steps: {
    name: '案例步骤', component: 'CaseWorkbench', icon: BookOpenText,
    note: '第二部分按顺序展示三个步骤。可逐步阅读选题过程、综述依据、评审意见或申请材料。',
    files: ['CaseWorkbench.tsx', 'FeatureWalkthrough.tsx', 'IdeaWalkthrough.tsx', 'LiteratureWalkthrough.tsx', 'ReviewWalkthrough.tsx', 'ProposalWalkthrough.tsx', 'case-workbench.css', 'content.ts', 'proposalContent.ts'],
    primitives: ['button'],
  },
  guide: {
    name: '使用问答', component: 'FeatureDecisionGuide', icon: TextQuote,
    note: '方法说明与问答共用布局。展开问题、查看相关研究资源时，使用当前品牌和语言的内容。',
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
