import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CloudUpload, Download, FileImage, LoaderCircle, PenTool, Upload, X } from 'lucide-react';
import type { Locale } from '../feature-seo/content';
import { InsufficientCredits, useMockCredits } from '../../utils/mockCredits';
import { modelName, previewCost, previewCostLabel, svgCopy } from './content';
import { svgAgentPath, pptxPath, taskLink, type SvgSurface, type SvgTask } from './tasks';
import { svgDocument } from './vectorize';
import type { SvgWorkspace } from './useSvgWorkspace';
import './svg-workspace.css';

const problems = {
  format: ['请选择 JPG 或 PNG 文件。','Choose a JPG or PNG file.'],
  single: ['请一次选择一张图片。','Choose one image at a time.'],
  size: ['文件超过 16 MB，请压缩后重试。','This file is larger than 16 MB. Reduce its size and try again.'],
  dimensions: ['图片超过 1,200 万像素，请缩小尺寸后再试。','This image is over 12 megapixels. Resize it and try again.'],
  decode: ['无法读取这张图片。请重试，或选择另一张图片。','This image could not be read. Retry or choose another image.'],
  empty: ['这张图没有可描摹的可见颜色。请检查透明度，或换一张图。','No visible colors could be traced. Check the transparency or choose another image.'],
  restore: ['找不到这张图片，请重新上传。','This image is no longer available. Upload it again.'],
  storage: ['无法暂存图片。请允许浏览器存储后重试。','Your image could not be kept. Allow browser storage and try again.'],
};

export function TaskLink({href,state,children}: {href:string;state:SvgWorkspace;children:React.ReactNode}) {
  return <a href={taskLink(href,state.task?.id)} onClick={e => void state.follow(e,href)}>{children}</a>;
}

export function useImageUrl(file?: File) {
  const [url,setUrl] = useState('');
  useEffect(() => {
    if (!file) { setUrl(''); return; }
    const url = URL.createObjectURL(file);
    setUrl(url);
    return () => URL.revokeObjectURL(url);
  },[file]);
  return url;
}

function FileMark() {
  return <svg className="svg-filemark" viewBox="0 0 76 66" fill="none" aria-hidden="true">
    <g transform="rotate(-12 29 32)"><rect x="9" y="10" width="42" height="43" rx="7" fill="#e9f4ff" stroke="#98c4fa" strokeWidth="1.5"/>
    <circle cx="23" cy="24" r="3.5" fill="#83b5ee"/><path d="M13 43l10-10 6 5 11-12 7 14" stroke="#79a9e4" strokeWidth="2.5" strokeLinejoin="round"/></g>
    <rect x="28" y="18" width="40" height="40" rx="8" fill="white" stroke="#72a9e9" strokeWidth="1.5"/>
    <path d="M36 47C39 28 50 52 60 29" stroke="#1478e0" strokeWidth="2.5"/><path d="M36 47l4-16m20-2-5 14" stroke="#90b8ec" strokeWidth="1.2"/>
    <g fill="white" stroke="#1478e0" strokeWidth="1.6"><rect x="33.5" y="44.5" width="5" height="5"/><rect x="57.5" y="26.5" width="5" height="5"/></g>
  </svg>;
}

function SvgResult({task,locale,state,url}: {task:SvgTask;locale:Locale;state:SvgWorkspace;url:string}) {
  const drawing = task.drawing!;
  const zh = locale === 'zh';
  const [selected,setSelected] = useState(0);
  const [pane,setPane] = useState('svg');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const inFlight = useRef(false);
  const wallet = useMockCredits();
  const paid = wallet.isDownloadPaid(task.id);
  const cost = previewCostLabel;
  const label = (i:number) => (zh ? '色层 ' : 'Layer ') + (i+1);
  const sufficient = paid || wallet.credits >= previewCost;
  async function download() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true); setError('');
    try {
      const blob = new Blob([svgDocument(drawing)],{type:'image/svg+xml;charset=utf-8'});
      if (!paid) state.track('download_confirmed');
      await wallet.payForDownload(task.id,previewCost);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (task.file.name.replace(/\.[^.]+$/,'').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_') || 'image')+'.svg';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url),30000);
      state.track('download_started'); dialog.current?.close();
    } catch (cause) {
      setError(cause instanceof InsufficientCredits ? (zh?'积分不足，预览和修改已保留。':'Not enough credits. Your preview and edits are kept.') :
        (zh?'无法完成下载。请检查浏览器存储权限后重试，同一结果不会重复扣费。':'Download failed. Check browser storage and retry. This result is only charged once.'));
    } finally { setBusy(false); inFlight.current=false; }
  }

  return <>
    <div className="svg-tabs" aria-label={zh?'切换预览':'Preview'}>
      {(['original','svg'] as const).map(p => <button key={p} aria-pressed={p===pane} onClick={() => setPane(p)}>{p==='svg'?'SVG':zh?'原图':'Original'}</button>)}
    </div>
    <div className="svg-comparison" data-pane={pane}>
      <figure data-panel="original"><figcaption>{zh?'原图':'Original'}</figcaption><div className="svg-stage">{url && <img alt={task.file.name} src={url}/>}</div></figure>
      <figure data-panel="svg"><figcaption>SVG</figcaption><div className="svg-stage">
        <svg aria-label={zh?'SVG 预览':'SVG preview'} role="img" width={drawing.width} height={drawing.height} viewBox={'0 0 '+drawing.gridWidth+' '+drawing.gridHeight} shapeRendering="crispEdges">
          {drawing.layers.map((layer,i) => <path key={i} fill={layer.fill} d={layer.d} onClick={() => setSelected(i)}><title>{label(i)}</title></path>)}
        </svg>
      </div></figure>
    </div>
    <div className="svg-editrow">
      <div className="svg-layers" aria-label={zh?'选择色层':'Select a color layer'}>{drawing.layers.map((layer,i) =>
        <button key={i} type="button" aria-label={label(i)} title={label(i)} aria-pressed={i===selected} onClick={() => {setSelected(i);setPane('svg');}}
          className="svg-swatch" style={{'--fill':layer.fill} as React.CSSProperties}/>)}</div>
      <label className="svg-color"><PenTool size={15}/>{zh?'修改':'Recolor'} {label(selected)}
        <input aria-label={zh?'色层颜色':'Layer color'} type="color" value={drawing.layers[selected].fill} onChange={e => {state.recolor(selected,e.target.value);setPane('svg');}}/></label>
    </div>
    <p className="svg-limit">{zh?'同一色层会一起变色。原图中的文字不能单独改写。':'Recoloring changes the whole layer. Original text cannot be edited separately.'}</p>
    <div className="svg-result-actions"><span>{paid ? (zh?'已支付 · 重新下载免费':'Paid · free to download again') : (zh?'本次下载：':'This download: ')+cost+(zh?' 积分':' credits')}</span>
      <button className="svg-primary" disabled={!wallet.ready || busy} onClick={() => {
        setError(''); if (paid) void download(); else dialog.current?.showModal();
      }}><Download size={16}/>{paid?(zh?'重新下载 SVG':'Download SVG again'):(zh?'下载 SVG':'Download SVG')}</button></div>
    {!dialog.current?.open && error && <p className="svg-error" role="alert">{error}</p>}
    <dialog ref={dialog} className="svg-confirm" aria-labelledby="svg-confirm-title">
      <div className="svg-dialog-head"><h2 id="svg-confirm-title">{zh?'确认下载 SVG':'Confirm SVG download'}</h2><button aria-label={zh?'关闭':'Close'} disabled={busy} onClick={() => dialog.current?.close()}><X size={19}/></button></div>
      <dl><div><dt>{zh?'本次费用':'Cost'}</dt><dd>{cost} {zh?'积分':'credits'}</dd></div><div><dt>{zh?'积分余额':'Balance'}</dt><dd>{wallet.credits.toLocaleString('en-US')} {zh?'积分':'credits'}</dd></div></dl>
      <p>{zh?'同一结果再次下载免费。原型仅模拟扣费。':'Downloading this result again is free. The prototype only simulates the charge.'}</p>
      {!sufficient && <p className="svg-error" role="alert">{zh?'积分不足，当前预览和修改已保留。':'Not enough credits. Your preview and edits are kept.'}</p>}
      {error && <p role="alert" className="svg-error">{error}</p>}
      {sufficient ? <button className="svg-primary" disabled={busy} onClick={() => void download()}>{busy?<LoaderCircle size={16}/>:<Check size={16}/>}
        {zh?'支付 '+cost+' 积分并下载 SVG':'Pay '+cost+' credits and download SVG'}</button> :
        <button className="svg-primary" onClick={() => dialog.current?.close()}>{zh?'返回预览':'Back to preview'}</button>}
    </dialog>
  </>;
}

export function SvgWorkbench({state,locale,surface}: {state:SvgWorkspace;locale:Locale;surface:SvgSurface}) {
  const {task,phase,problem} = state;
  const zh = locale==='zh';
  const input = useRef<HTMLInputElement>(null);
  const [dragging,setDragging] = useState(false);
  const url = useImageUrl(task?.file);
  const [badThumb,setBadThumb] = useState('');
  const landing = surface === 'landing';
  const intake = svgCopy[locale].intake;
  const idle = !task && phase !== 'opening';
  const pick = () => input.current?.click();
  return <div className="svg-workspace">
    <section className={landing ? "svg-box svg-intake" : "svg-box"} aria-label={zh?'图片转换':'Image conversion'} data-dragging={dragging || undefined}
      onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setDragging(false);}}
      onDrop={e=>{e.preventDefault();setDragging(false);void state.accept(e.dataTransfer.files);}}>
      <input hidden type="file" ref={input} aria-label={zh?'选择 JPG 或 PNG':'Choose a JPG or PNG'} accept=".png,.jpg,.jpeg,image/png,image/jpeg" onChange={e=>{
        if(e.currentTarget.files)void state.accept(e.currentTarget.files); e.currentTarget.value='';
      }}/>
      {idle && landing ? <>
        <span className="svg-intake-icon"><CloudUpload size={23} aria-hidden="true"/></span>
        <p id="svg-compare-title" className="svg-drop-title">{dragging ? intake.dropping : intake.dropTitle}</p>
        <p id="svg-file-spec" className="svg-file-spec">{intake.spec[0]}<br/>{intake.spec[1]}</p>
        <button className="svg-primary" type="button" onClick={pick} aria-describedby="svg-file-spec"><Upload size={16} aria-hidden="true"/>{intake.upload}</button>
      </> : idle ? <div className="svg-drop">
        <FileMark/>
        <button className="svg-primary" onClick={pick}><Upload size={17}/>{zh?'上传图片':'Upload image'}</button>
        <p>{zh?'或将 JPG、PNG 拖到这里 · 最大 16 MB、1,200 万像素':'or drop a JPG or PNG here · up to 16 MB and 12 megapixels'}</p>
      </div> : task ? <div className="svg-body">
        <div className="svg-file">{url && badThumb!==url?<img src={url} alt="" onError={()=>setBadThumb(url)}/>:<FileImage size={24}/>}
          <strong title={task.file.name}>{task.file.name}</strong><button type="button" className="svg-link" onClick={pick}>{zh?'换一张图':'Change image'}</button></div>
        {phase==='working' && <div className="svg-wait" role="status"><LoaderCircle className="svg-spin" size={22}/>{zh?'正在转换为 SVG…':'Converting to SVG…'}</div>}
        {phase==='failed' && <div className="svg-failure"><button className="svg-link" onClick={state.retry}>{zh?'重试转换':'Retry conversion'}</button></div>}
        {phase==='ready' && task.drawing && <SvgResult key={task.id} task={task} locale={locale} state={state} url={url}/>}
      </div> : <div className="svg-wait" role="status"><LoaderCircle className="svg-spin" size={20}/>{landing ? intake.opening : (zh?'正在打开图片…':'Opening your image…')}</div>}
      {problem && <p className="svg-error" role="alert">{problems[problem][zh?0:1]}</p>}
      {!landing && <div className="svg-box-foot"><span>{zh?'预览免费 · 下载每份 '+previewCostLabel+' 积分':'Free preview · '+previewCostLabel+' credits per download'}</span>
        {surface==='agent' && task && <TaskLink href={pptxPath} state={state}>{zh?'用原图制作 PPTX':'Use original in PPTX'}<ArrowRight size={14}/></TaskLink>}
        {surface!=='agent' && <TaskLink href={svgAgentPath(locale)} state={state}>{zh?'在 Agent 中处理':'Open in Agent'}<ArrowRight size={14}/></TaskLink>}
      </div>}
    </section>
    {/* Prototype-only note inside the app; the public page never shows it. */}
    {!landing && <p className="svg-disclosure">{zh?'原型说明：这里用浏览器内的色层描摹模拟 '+modelName+' 的结果。正式版上传到服务器生成，可编辑内容以正式版为准。':'Prototype note: browser color tracing stands in for '+modelName+' here. The live tool generates the SVG on the server, and its editing options may differ.'}</p>}
  </div>;
}
