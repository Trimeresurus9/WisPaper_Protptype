import React from 'react';
import {
  Activity, ArrowRight, BookOpen, Box, ChartColumn, CircleCheck, Clock, Cloud, Code, Compass,
  Database, Eye, FileText, Film, Fingerprint, Heart, Image, Layers, Leaf, ListChecks,
  MessageCircle, Move, Network, Palette, Radio, Search, Split, Target, Text, Users,
  Waves, Wifi, Wind, Workflow, type LucideIcon,
} from 'lucide-react';
import { studies, type NodeLabel } from './studies';

const symbols: Record<string, LucideIcon> = {
  activity: Activity, book: BookOpen, box: Box, chart: ChartColumn, check: CircleCheck,
  clock: Clock, cloud: Cloud, code: Code, compass: Compass, database: Database,
  eye: Eye, file: FileText, film: Film, fingerprint: Fingerprint, heart: Heart, image: Image,
  layers: Layers, leaf: Leaf, list: ListChecks, message: MessageCircle, move: Move,
  network: Network, palette: Palette, radio: Radio, search: Search, split: Split,
  target: Target, text: Text, tree: Workflow, users: Users, waves: Waves, wifi: Wifi, wind: Wind,
};

function Node({ data: [symbol, label, detail] }: { data: NodeLabel }) {
  const Icon = symbols[symbol];
  return <div className="study-node">
    <Icon aria-hidden="true" size={31} strokeWidth={1.45}/>
    <div><strong>{label}</strong>{detail}</div>
  </div>;
}

// A drawing of the sampling pattern, not generated video samples.
function Frames({ zh }: { zh: boolean }) {
  const track = (sparse: boolean) => <div className="frame-strip" aria-hidden="true">
    {[0, 1, 2, 3, 4, 5, 6].map(i =>
      <svg viewBox="0 0 60 38" key={i} fill="currentColor" opacity={sparse && i % 3 ? 0.09 : 1}>
        <rect width="60" height="38" opacity=".11"/>
        <circle cx={8 + i * 7} cy={15 - Math.sin(i * Math.PI / 6) * 8} r="5"/>
        <path d="M0 29 18 14 38 28 50 20 60 25 V38 H0Z" opacity=".42"/>
        <path d="M0 32 12 25 27 32 42 26 60 35 V38 H0Z" opacity=".84"/>
      </svg>)}
  </div>;
  return <div className="frame-plan">
    <div><strong>{zh ? '低分辨率全序列' : 'Full sequence · low resolution'}</strong>{track(false)}</div>
    <div><strong>{zh ? '高分辨率关键帧' : 'Keyframes · high resolution'}</strong>{track(true)}</div>
    <div className="frame-out">
      <strong>{zh ? '超分辨率与插帧' : 'Super-resolution and interpolation'}</strong>
      {zh ? '最高 1080p · 32 帧/秒 · 最长 15 秒' : 'Up to 1080p · 32 fps · up to 15 s'}
    </div>
  </div>;
}

function Accuracy() {
  const rows = [['总体', 96.0], ['衬底', 97.0], ['单层', 73.7], ['多层', 75.8]] as const;
  return <div className="study-accuracy">
    <div>2D U-Net · 归一化预处理 · 像素分类准确率</div>
    {rows.map(([label, pct]) => <div className="accuracy-row" key={label}>
      {label}<div aria-hidden="true"><div style={{ width: pct + '%' }}/></div><strong>{pct.toFixed(1)}%</strong>
    </div>)}
  </div>;
}

function Outcomes({ zh }: { zh: boolean }) {
  const labels = zh ? ['正确', '错误', '弃答'] : ['Correct', 'Incorrect', 'Abstained'];
  return <div className="study-outcomes">
    {Object.entries({ 'gpt-5-thinking-mini': [22, 26, 52], 'OpenAI o4-mini': [24, 75, 1] }).map(([name, rates]) =>
      <div key={name}>
        <strong>{name}</strong>
        <div className="outcome-strip" aria-hidden="true">
          {rates.map((rate, i) => <span key={i} style={{ width: rate + '%' }}/>)}
        </div>
        <div className="outcome-legend">{labels.map((label, i) =>
          <span key={label}>{label} {rates[i]}%</span>)}</div>
      </div>)}
  </div>;
}

export function coverPath(image: string) {
  if (['watermark', 'skyreels', 'optical-flakes'].includes(image)) return '/question-pages/user-blog/banners/' + image + '.webp';
  return '/question-pages/covers/' + image + (image === 'factors' ? '.svg' : '.webp');
}

export function Illustration({ id, article, paper }: { id: string; article: string; paper?: string }) {
  const zh = id.startsWith('zh-');
  const study = studies[id];
  const { title, kind } = study;
  const [href, source] = kind === 'accuracy'
    ? ['https://pmc.ncbi.nlm.nih.gov/articles/PMC11560962/#Tab4', 'Scientific Reports · 表 4']
    : kind === 'outcomes' ? ['https://openai.com/index/why-language-models-hallucinate/', 'OpenAI · SimpleQA']
    : paper?.startsWith('https://arxiv.org/') ? [paper, 'arXiv:' + paper.split('/').pop()]
    : paper ? [paper, zh ? '论文来源' : 'Source paper']
    : [article, zh ? 'WisPaper 解读' : 'WisPaper article'];
  return <figure id="study-figure" aria-labelledby="study-title">
    <div className={'study-plate ' + kind} data-image={id.slice(3)}>
      <div id="study-title">{title}</div>
      {kind === 'frames' ? <Frames zh={zh}/> : kind === 'accuracy' ? <Accuracy/> :
        kind === 'outcomes' ? <Outcomes zh={zh}/> :
        'nodes' in study && <div className="study-grid">
          {study.nodes.map((node, i) => <React.Fragment key={node[0] + i}>
            {kind === 'steps' && i > 0 && <ArrowRight size={24} strokeWidth={1.5} aria-hidden="true"/>}
            {kind === 'fusion' && i === 2 && <svg className="study-confluence" viewBox="0 0 60 120" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M2 2C35 2 15 60 42 60M2 118C35 118 15 60 42 60H58M50 52L58 60L50 68"/>
            </svg>}
            <Node data={node}/>
          </React.Fragment>)}
        </div>}
    </div>
    <figcaption className="study-note">
      {kind === 'accuracy' || kind === 'outcomes' ? (zh ? '数据来源' : 'Data') : (zh ? '示意图依据' : 'Diagram based on')}{' '}
      <a href={href} target="_blank" rel="noopener noreferrer">{source} ↗</a>
    </figcaption>
  </figure>;
}
