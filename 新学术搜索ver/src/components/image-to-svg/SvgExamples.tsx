import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Maximize2, Scan, X, ZoomIn } from 'lucide-react';
import type { Locale } from '../feature-seo/content';
import './svg-examples.css';

const examples = [
  {
    id: 'lora-gralora', width: 1200, height: 600, preview: 'lora-gralora.svg', focus: [0.56, 0.55],
    zh: {
      name: 'LoRA 与 GraLoRA', title: 'LoRA 与 GraLoRA：模型结构对照',
      caption: '放大看矩阵的边线和箭头：它们是矢量形状，公式中的字母与下标是文本。',
      alt: 'LoRA 和 GraLoRA 的工作流并列展示，右侧用色块对比两种权重更新方式；整图由矢量形状和文字组成。',
    },
    en: {
      name: 'LoRA vs. GraLoRA', title: 'LoRA and GraLoRA: model architecture comparison',
      caption: 'Zoom in on the matrices and arrows: their edges are vector shapes, while the letters and subscripts are text.',
      alt: 'Side-by-side LoRA and GraLoRA workflows with color-coded weight updates on the right, drawn entirely in vector shapes and text.',
    },
  },
  {
    id: 'dailyclue', width: 1400, height: 600, preview: 'dailyclue-preview.webp', focus: [0.27, 0.48],
    zh: {
      name: 'DailyClue 类别分布', title: 'DailyClue：类别分布图',
      caption: '放大环形图：扇区由矢量路径绘成，百分比是文本，圆心的放大镜图标则是内嵌位图。',
      alt: 'DailyClue 数据集的多层环形图标出四大类别及其占比，右侧列出子类、数据来源和题型。中心图标为位图。',
    },
    en: {
      name: 'DailyClue categories', title: 'DailyClue category distribution',
      caption: 'Look at the ring: the wedges are vector paths, the percentages are text, and the magnifying glass at the center is an embedded bitmap.',
      alt: 'A concentric DailyClue chart shows four category shares beside lists of subcategories, sources and question types. The center icon is a bitmap.',
    },
  },
  {
    id: 'robot-training', width: 1280, height: 600, preview: 'robot-training-preview.webp', focus: [0.23, 0.27],
    zh: {
      name: '机器人训练流程', title: '从机器人示范到模型训练',
      caption: '放大机械臂和中间的箭头：场景截图保留为位图，箭头是矢量形状。',
      alt: '机械臂前后状态的截图与矢量箭头串起三个步骤：采集示范、生成选择题、用奖励训练模型。',
    },
    en: {
      name: 'Robot training', title: 'From robot demonstrations to model training',
      caption: 'Look at the robot arm and the arrow between frames. The scene images are bitmaps; the connecting arrow is a vector shape.',
      alt: 'Robot-arm screenshots and vector arrows connect three stages: recording demonstrations, creating multiple-choice questions and training a model with rewards.',
    },
  },
] as const;


type Example = typeof examples[number];

function FigureFileLinks({item, locale}: {item: Example; locale: Locale}) {
  const filename = item.id + '.svg';
  const href = '/svg-examples/' + filename;
  const zh = locale === 'zh';
  const download = zh ? '下载 SVG' : 'Download SVG';
  const open = zh ? '打开原件' : 'Open original';
  const title = item[locale].title;
  return <>
    <a href={href} download={filename} aria-label={download + ' — ' + title}>
      <Download size={15} aria-hidden="true"/>{download}
    </a>
    <a href={href} target="_blank" rel="noopener" aria-label={open + ' — ' + title}>
      {open}<ArrowUpRight size={14} aria-hidden="true"/>
    </a>
  </>;
}

function ExampleFigure({ item, locale, zoomed, onZoom }: {
  item: Example; locale: Locale; zoomed: boolean; onZoom: (zoom: boolean) => void;
}) {
  const zh = locale === 'zh';
  const { id, width, height, preview } = item;
  const { title, alt, caption } = item[locale];
  const href = '/svg-examples/' + id + '.svg';
  const zoom = zh ? '放大细节' : 'Zoom in';
  const fit = zh ? '适应画布' : 'Fit to view';
  const viewport = useRef<HTMLDivElement>(null);
  const zoomControl = useRef<HTMLButtonElement>(null);
  const point = useRef<readonly number[]>(item.focus);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  function enterZoom(event?: React.MouseEvent<HTMLButtonElement>) {
    point.current = item.focus;
    if (event?.detail) {
      const rect = event.currentTarget.getBoundingClientRect();
      point.current = [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
    }
    onZoom(true);
  }

  useEffect(() => {
    const el = viewport.current;
    if (!zoomed || !el) return;
    el.scrollLeft = el.scrollWidth * point.current[0] - el.clientWidth / 2;
    el.scrollTop = el.scrollHeight * point.current[1] - el.clientHeight / 2;
    el.focus({ preventScroll: true });
  }, [zoomed]);

  return <figure className="svg-reader-figure">
    <div className="svg-view-toolbar">
      <h3 id="svg-reader-title">{title}</h3>
      <div className="svg-view-actions">
        <button type="button" ref={zoomControl} aria-expanded={zoomed} aria-controls={'view-' + id}
          onClick={() => zoomed ? onZoom(false) : enterZoom()}>
          {zoomed ? <Scan size={16}/> : <ZoomIn size={16}/>} {zoomed ? fit : zoom}
        </button>
        <FigureFileLinks item={item} locale={locale}/>
      </div>
    </div>
    <div className="svg-example-stage" data-zoomed={zoomed || undefined}>
      <div id={'view-' + id} ref={viewport} className="svg-example-viewport"
        role="region" aria-label={title} tabIndex={zoomed ? 0 : -1}
        onKeyDown={event => {
          if (event.key === 'Escape' && zoomed) { event.preventDefault(); onZoom(false); zoomControl.current?.focus({preventScroll:true}); }
        }}
        onPointerDown={event => {
          if (!zoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
          const el = event.currentTarget;
          drag.current = { x:event.clientX, y:event.clientY, left:el.scrollLeft, top:el.scrollTop };
          el.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (!drag.current) return;
          event.currentTarget.scrollLeft = drag.current.left + drag.current.x - event.clientX;
          event.currentTarget.scrollTop = drag.current.top + drag.current.y - event.clientY;
        }}
        onLostPointerCapture={() => { drag.current = null; }}>
        {zoomed ? <img className="svg-zoomed-art" src={href} width={width * 1.6} height={height * 1.6} alt={alt} draggable={false}/> :
          <button className="svg-fit-art" type="button" aria-label={zoom + ' — ' + title} onClick={enterZoom}
            style={{aspectRatio:width + '/' + height, '--figure-ratio': width / height} as React.CSSProperties}>
            <img src={'/svg-examples/' + preview} width={width} height={height} alt={alt} loading="lazy" decoding="async"/>
          </button>}
      </div>
      {zoomed && <span className="svg-pan-tip">{zh?'拖动查看其他位置':'Drag to explore'}</span>}
    </div>
    <figcaption>{caption}</figcaption>
  </figure>;
}

export function SvgExamples({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const current = index === null ? null : examples[index];
  function step(delta: number) {
    setZoomed(false);
    setIndex(i => ((i ?? 0) + delta + examples.length) % examples.length);
  }

  return <section id="examples" className="svg-examples" aria-labelledby="svg-examples-heading">
    <h2 id="svg-examples-heading">{zh ? '精选 SVG 图版' : 'Research figures in SVG'}</h2>
    <div className="svg-plates">
      {examples.map((item, i) => {
        const { name, title, alt, caption } = item[locale];
        return <figure className="svg-plate" id={'figure-' + item.id} key={item.id}>
          <button type="button" className="svg-plate-image" aria-haspopup="dialog"
            aria-label={(zh ? '查看大图：' : 'Inspect figure: ') + title}
            onClick={() => { setZoomed(false); setIndex(i); dialog.current?.showModal(); }}>
            <img src={'/svg-examples/' + item.preview} width={item.width} height={item.height} alt={alt} loading="lazy" decoding="async"/>
            <Maximize2 size={15} aria-hidden="true"/>
          </button>
          <figcaption>
            <h3>{name}</h3>
            <p>{caption}</p>
            <div className="svg-plate-files"><FigureFileLinks item={item} locale={locale}/></div>
          </figcaption>
        </figure>;
      })}
    </div>
    <dialog className="svg-figure-reader" ref={dialog} aria-labelledby="svg-reader-title"
      onCancel={e => { if (zoomed) { e.preventDefault(); setZoomed(false); } }}
      onClose={() => { setIndex(null); setZoomed(false); }}
      onKeyDown={e => {
        if (zoomed || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault(); step(e.key==='ArrowLeft' ? -1 : 1);
        }
      }}>
      <div className="svg-reader-nav">
        <button type="button" aria-label={zh?'上一幅':'Previous figure'} onClick={() => step(-1)}><ChevronLeft size={18}/></button>
        <span>{(index ?? 0) + 1} / {examples.length}</span>
        <button type="button" aria-label={zh?'下一幅':'Next figure'} onClick={() => step(1)}><ChevronRight size={18}/></button>
        <button type="button" className="svg-reader-close" aria-label={zh ? '关闭大图' : 'Close figure'} onClick={() => dialog.current?.close()}><X size={19}/></button>
      </div>
      {current && <ExampleFigure key={current.id} item={current} locale={locale} zoomed={zoomed} onZoom={setZoomed}/>}
    </dialog>
  </section>;
}
