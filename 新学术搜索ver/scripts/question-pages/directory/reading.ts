import type { QuestionPage } from '../../../src/components/questions/routes';
import zhCommunity from './zh-user-blog.json';
import enCommunity from './en-user-blog.json';
import zhInsights from './zh-blog.json';
import enInsights from './en-blog.json';

const issues = {
  zh: { blog: zhInsights, 'user-blog': zhCommunity },
  en: { blog: enInsights, 'user-blog': enCommunity },
};
const mastheads = {
  zh: {
    blog: {
      seoTitle: '论文解读：研究方法、实验与核心发现｜WisPaper',
      heading: ['论文', '解读', ''],
      intro: '读懂研究方法与关键发现。',
      keywords: ['论文解读', '学术论文', '研究问题', '研究方法', '研究发现'],
    },
    'user-blog': {
      seoTitle: '跨学科论文分享与阅读笔记｜WisPaper',
      heading: ['论文分享与', '阅读笔记', ''],
      intro: '读者笔记带你换个角度看论文。',
    },
  },
  en: {
    blog: {
      seoTitle: 'Research papers explained: Methods, experiments and key findings | WisPaper',
      heading: ['Research papers ', 'explained', ''],
      intro: 'Explore the methods and key findings of each study.',
      keywords: ['Research papers explained', 'academic papers', 'research questions', 'research methods', 'research findings'],
    },
    'user-blog': {
      seoTitle: 'Community papers and reading notes across disciplines | WisPaper',
      heading: ['Community papers and ', 'reading notes', ''],
      intro: 'Research through the eyes of fellow readers.',
    },
  },
};

// A reading trail groups three of the existing illustrated stories. The lead
// can point into a trail but is never repeated directly below its own cover.
type Trail = [id: string, label: string, images: string[], include?: string[]];
const insights = (zh: boolean): Trail[] => [
  ['tools', zh ? '智能体工作流' : 'Agent workflows', ['tool-description', 'skillorchestra', 'aletheia'], ['chaos']],
  ['planning', zh ? '机器人规划' : 'Robot planning', ['lessmimic', 'geoworld', 'wog']],
  ['reasoning', zh ? '多步推理' : 'Multi-step reasoning', ['aletheia', 'search-r1', 'imagination']],
  ['generation', zh ? '多模态生成' : 'Multimodal generation', ['skyreels', 'physicedit', 'wog']],
  ['geometry', zh ? '空间几何' : 'Spatial geometry', ['vgg', 'geoworld', 'lessmimic']],
  ['physics', zh ? '物理一致性' : 'Physical consistency', ['consistency', 'physicedit', 'geoworld']],
  ['efficiency', zh ? '计算效率' : 'Computational efficiency', ['distributed', 'dualpath', 'vgg']],
  ['architecture', zh ? '模型架构' : 'Model architecture', ['interleaved', 'skyreels', 'vgg']],
  ['imaging', zh ? '成像与重建' : 'Image reconstruction', ['jwst', 'vgg', 'physicedit']],
  ['theory', zh ? '理论建模' : 'Theoretical models', ['black-hole', 'lensing', 'consistency']],
];
const community: Record<QuestionPage['locale'], Trail[]> = {
  zh: [
    ['generation', '生成式 AI', ['hallucination', 'tutor', 'code-tools'], ['watermark']],
    ['evaluation', '模型评估', ['extraction', 'tutor', 'planning'], ['hallucination']],
    ['domain', '大模型应用', ['leaf-cell', 'extraction', 'tutor']],
    ['learning', '机器学习', ['optical-flakes', 'crystal-layers', 'leaf-cell']],
    ['flux', '海气热通量', ['buoy', 'typhoon', 'monsoon']],
    ['weather', '大气过程', ['cold-air', 'typhoon', 'monsoon'], ['buoy']],
    ['microscopy', '光学显微成像', ['channels', 'lattice', 'optical-flakes'], ['crystal-layers']],
    ['structured', '结构化信息', ['repo-graph', 'extraction', 'code-tools']],
    ['reliability', 'AI 可靠性', ['hallucination', 'extraction', 'tutor'], ['watermark']],
  ],
  en: [
    ['prediction', 'Predictive models', ['coronary', 'clinical-mining', 'tokens'], ['factors']],
    ['analysis', 'Data analysis', ['clinical-mining', 'courses', 'coronary'], ['factors']],
    ['communication', 'Communication', ['care', 'emotion', 'opinion']],
    ['networks-study', 'Network analysis', ['opinion', 'influence', 'device-sharing']],
    ['generation', 'Text generation', ['hallucination', 'emotion', 'team']],
    ['learning', 'Machine learning', ['tokens', 'lesion', 'clinical-mining'], ['hallucination']],
    ['sharing', 'Sharing information', ['metro', 'device-sharing', 'library']],
    ['access', 'Access to information', ['library', 'literacy', 'device-sharing']],
    ['resources', 'Learning resources', ['courses', 'library', 'literacy']],
  ],
};

export function readingIssue(locale: QuestionPage['locale'], section: QuestionPage['section']) {
  if (section !== 'blog' && section !== 'user-blog') return;
  const issue = issues[locale][section];
  const masthead = mastheads[locale][section];
  const trails = section === 'blog' ? insights(locale === 'zh') : community[locale];
  const stories = issue.topics.flatMap(t => t.stories);
  return {
    ...masthead, ...issue,
    // The front-page selection spans topics without cloning their article records.
    highlights: section === 'blog'
      ? ['jwst', 'skyreels', 'aletheia'].map(image => stories.find(story => story.image === image)!)
      : undefined,
    stories: [issue.lead, ...stories, ...('archive' in issue ? issue.archive : [])],
    keywords: section === 'blog' ? mastheads[locale].blog.keywords
      : [subject(issue.lead.image, locale), ...issue.topics.slice(1).map(t => t.label)],
    trail(id?: string | null) {
      const trail = trails.find(t => t[0] === id);
      if (!trail) return;
      const [key, label, images] = trail;
      return { id: key, label, stories: images.map(image => stories.find(story => story.image === image)!) };
    },
    related(image: string) {
      const topic = issue.topics.find(t => t.id !== 'picks' && t.stories.some(s => s.image === image));
      const primary = topic ?? issue.topics.find(t =>
        (image === 'chaos' && t.id === 'agents') || (image === 'care' && t.id === 'health'));
      const links = primary ? [{ id: primary.id, label: primary.label }] : [];
      for (const [id, label, images, include] of trails) {
        if (images.includes(image) || include?.includes(image)) links.push({ id, label });
      }
      return links.slice(0, 2);
    },
  };
}

// The paper's own subject is more specific than the linked reading trails.
const subjects: Record<string, [string, string]> = {
  jwst: ['韦布望远镜数据融合', 'JWST data fusion'],
  'black-hole': ['黑洞蒸发', 'Black hole evaporation'],
  lensing: ['引力波透镜效应', 'Gravitational wave lensing'],
  factors: ['低波动率异常', 'Low-volatility anomaly'],
  chaos: ['自主智能体安全', 'Autonomous agent safety'],
  skyreels: ['SkyReels-V4 音视频生成', 'SkyReels-V4 audio and video generation'],
  lessmimic: ['人形机器人交互', 'Humanoid robot interaction'],
  aletheia: ['Aletheia 数学证明', 'Aletheia mathematical proofs'],
  'search-r1': ['深度搜索', 'Deep research agents'],
  skillorchestra: ['技能路由', 'Skill routing'],
  'tool-description': ['工具描述优化', 'Tool descriptions'],
  geoworld: ['GeoWorld 长程规划', 'GeoWorld long-horizon planning'],
  wog: ['机器人动作生成', 'Robot action generation'],
  consistency: ['世界模型评测', 'World model evaluation'],
  vgg: ['三维重建', '3D reconstruction'],
  physicedit: ['图像编辑', 'Image editing'],
  imagination: ['视觉表征', 'Visual representations'],
  dualpath: ['推理缓存', 'Inference caching'],
  distributed: ['分布式训练', 'Distributed training'],
  interleaved: ['多头注意力', 'Multi-head attention'],
  hallucination: ['大模型幻觉', 'Language model hallucinations'],
};
const communitySubjects: Record<string, string> = {
  watermark: 'AIGC 水印', 'leaf-cell': '植物单细胞基因组学', buoy: '相对风速', 'optical-flakes': '纳米薄片',
  extraction: 'PDF 信息提取', tutor: '教育对话', typhoon: '台风登陆', 'cold-air': '北极云层', monsoon: '南海季风',
  channels: 'WSe₂ 层数识别', 'crystal-layers': '随机森林', lattice: '二维异质结',
  planning: 'MagicAgent 规划', 'repo-graph': '代码仓库图谱', 'code-tools': '代码生成',
  care: 'Clinical intuition', opinion: 'Opinion dynamics',
  tokens: 'Token importance', team: 'LLM agents', emotion: 'Emotional response generation',
  lesion: 'Brain lesion synthesis', coronary: 'Coronary plaque progression', 'clinical-mining': 'Clinical data mining',
  'device-sharing': 'Offline media sharing', metro: 'Mobile caching', influence: 'Twitter communities',
  literacy: 'Information literacy', library: 'Public libraries', courses: 'Course visualization',
};

export function subject(image: string, locale: QuestionPage['locale']) {
  return communitySubjects[image] ?? subjects[image][locale === 'zh' ? 0 : 1];
}
