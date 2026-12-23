import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronRight, FastForward, FileText, LoaderCircle, Pause, Play, RotateCcw, Search, Sparkles, X } from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import type { AgentCase } from "../home-agent-cases";
import "./agent-response.css";
import { useHostText } from "../sandbox/HostLanguage";
import type { ExampleAnswer } from "./contextExample";

export type ResponseStatus = "running" | "stopped" | "done";
const LINE_MS = 3000;
const THINK_MS = LINE_MS * 6;
const TOOLS_START = THINK_MS + 2000;
const TOOL_MS = 4500;
const ROUND_TWO_START = TOOLS_START + TOOL_MS * 3;
const COMPLETE_MS = ROUND_TWO_START + THINK_MS + 2000;
const STAGE_MARKS = [THINK_MS, TOOLS_START, TOOLS_START + TOOL_MS, TOOLS_START + TOOL_MS * 2, ROUND_TWO_START, ROUND_TWO_START + THINK_MS, COMPLETE_MS];
const rounds = [
  { lines: ["正在读取你的任务描述与上下文…", "正在识别研究对象与预期产出…", "正在整理任务中已提供的条件…", "正在标记需要补充的材料范围…", "正在准备检索关键词与筛选条件…", "正在汇总本轮任务范围…"], summary: "已明确任务范围，将检索资料并核对相关证据。" },
  { lines: ["正在汇总工具返回的示例结果…", "正在按研究问题归类材料…", "正在对照来源与适用条件…", "正在标记待验证的信息与缺口…", "正在组织后续执行步骤…", "正在整理结论与下一步建议…"], summary: "已整理材料与待验证事项，形成下一步研究建议。" },
];
export const conclusionSteps = [
  ["明确范围", "确定研究对象、材料范围与预期产出。"],
  ["建立对照", "按研究问题、方法和结论整理资料，保留来源与适用条件。"],
  ["推进验证", "优先核查证据缺口，再细化执行步骤与验收标准。"],
];
export const toolCalls = [
  { name: "文献检索", detail: "按任务关键词查找相关材料", result: "检索结果已返回", icon: Search, tokens: 1800 },
  { name: "读取文献", detail: "提取摘要、方法与来源信息", result: "材料信息已提取", icon: FileText, tokens: 6200 },
  { name: "证据整理", detail: "归类研究方法与待验证事项", result: "示例证据已归类", icon: Sparkles, tokens: 1200 },
];

function ThinkingLine({ round, elapsed, stopped, record, conversation }: { conversation?: boolean; round: number; elapsed: number; stopped: boolean; record?: { lines: string[]; summary: string } }) {
  const t = useHostText();
  const [open, setOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);
  const complete = elapsed >= THINK_MS;
  const data = record || rounds[round];
  const lineIndex = complete ? data.lines.length - 1 : Math.min(data.lines.length - 1, Math.floor(elapsed / LINE_MS));
  useLayoutEffect(() => {
    if (!conversation && open && followRef.current && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [open, lineIndex, conversation]);
  return <Popover.Root open={open} onOpenChange={value => { setOpen(value); followRef.current = true; }}>
    <Popover.Trigger asChild>
      <button className={`ar-thinking ${complete ? "is-summary" : ""}`} aria-label={conversation ? data.summary || data.lines[0] : `第 ${round + 1} 轮${complete ? "摘要" : "思考"}，点击查看过程`}>
        {complete ? <Check size={15}/> : stopped ? <Pause size={15}/> : <LoaderCircle size={15} className="ar-spin"/>}
        <span className="ar-line-window">{complete ? <span className="ar-summary">{data.summary}</span> : <span className="ar-line-track" style={{ transform: `translateY(-${lineIndex * 28}px)` }}>{data.lines.map(line => <span key={line}>{line}</span>)}</span>}</span>
        <ChevronRight size={13} className={open ? "ar-chevron-open" : ""}/>
      </button>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content className="ar-popover" side="bottom" align="start" sideOffset={8} collisionPadding={16} aria-label={conversation ? t("思考过程", "Thinking") : `第 ${round + 1} 轮思考过程`}>
        <div className="ar-popover-head"><span><Sparkles size={14}/>{conversation ? t("思考过程", "Thinking") : record ? "案例任务记录" : "思考过程"} {!conversation && <small>第 {round + 1} 轮 · {complete ? "已完成" : stopped ? "已暂停" : "进行中"}</small>}</span><Popover.Close aria-label={t("关闭思考过程", "Close thinking")}><X size={15}/></Popover.Close></div>
        <div className={conversation ? "ar-process-scroll cx-process" : "ar-process-scroll"} ref={scrollRef} tabIndex={0} aria-label={t("可滚动的思考过程", "Thinking details")} onScroll={event => { const el = event.currentTarget; followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 12; }}>
          {data.lines.slice(0, lineIndex + 1).map((line, index) => <div key={index} className={index === lineIndex && !complete ? "is-current" : ""}><span>{String(index + 1).padStart(2, "0")}</span><span>{line}</span></div>)}
        </div>
        {!conversation && <div className="ar-popover-foot">{record ? "已完成案例 · 不执行新任务" : "模拟过程 · 固定 4 行，滚动查看"}{!complete && !stopped ? " · 自动跟随最新进度" : ""}</div>}
        <Popover.Arrow className="ar-popover-arrow"/>
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}

export function AgentResponse({ answer, status, onStatusChange, canReplay = true, casePreview, tip, example, historySource }: {
  answer: string; tip?: React.ReactNode; example?: ExampleAnswer; historySource?: string; status: ResponseStatus; onStatusChange: (status: ResponseStatus) => void; canReplay?: boolean; casePreview?: { item: AgentCase; step: number; view: 'result' | 'process'; onOpenResult: () => void } }) {
  const t = useHostText();
  const [elapsed, setElapsed] = useState(0);
  const [replay, setReplay] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onStatusChange);
  callbackRef.current = onStatusChange;
  useEffect(() => {
    if (casePreview || status !== "running" || elapsed >= COMPLETE_MS) return;
    const timer = window.setTimeout(() => setElapsed(value => example ? COMPLETE_MS : Math.min(COMPLETE_MS, value + 500)), example ? 1200 : 500);
    return () => window.clearTimeout(timer);
  }, [elapsed, status, !!casePreview]);
  useEffect(() => {
    if (!casePreview && elapsed >= COMPLETE_MS && status !== "done") callbackRef.current("done");
  }, [elapsed, status, !!casePreview]);
  const complete = status === "done" || elapsed >= COMPLETE_MS;
  useLayoutEffect(() => {
    const scroller = rootRef.current?.closest(".br-chat-scroll");
    if (!scroller) return;
    let following = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 100;
    const onScroll = () => { following = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 100; };
    const observer = new ResizeObserver(() => { if (following) scroller.scrollTop = scroller.scrollHeight; });
    observer.observe(rootRef.current!);
    scroller.addEventListener("scroll", onScroll);
    return () => { observer.disconnect(); scroller.removeEventListener("scroll", onScroll); };
  }, []);
  return <div className="ar-response" ref={rootRef} data-response-state={casePreview || complete ? "done" : status}>
    {example ? <div className="cx-example">
      <ThinkingLine round={0} elapsed={complete ? THINK_MS : 0} stopped={status === "stopped"} conversation
        record={complete ? example.process : { summary: "", lines: [t("正在核对前文…", "Checking earlier messages…")] }}/>
      {tip}
      {complete && <p>{example.answer}</p>}
    </div> : casePreview ? <>
      <div className="ar-demo-label">已完成案例 <span>免费体验 · 0 积分</span></div>
      {casePreview.view === 'result' ? <div className="ar-case-result-summary"><h3>{casePreview.item.resultTitle}</h3><p>{casePreview.item.brief}</p><div className="ar-case-deliverables">{casePreview.item.result.slice(0, 3).map((section, index) => <div key={section.title}><span>0{index+1}</span><strong>{section.title}</strong><Check size={14}/></div>)}</div><button className="br-source-row" onClick={casePreview.onOpenResult}><FileText size={17}/><span>{casePreview.item.fileName}<small>打开完整成果{casePreview.item.slides ? ' · 6 页幻灯片与讲稿' : ''}</small></span><ChevronRight size={15}/></button><p className="ar-case-result-hint">你可以直接阅读成果，也可以查看 Agent 如何完成这项任务。</p></div> : <>
      <ThinkingLine round={0} elapsed={THINK_MS} stopped={false} record={{ summary: "已明确任务范围与交付目标。", lines: casePreview.item.context }}/>
      <p>{casePreview.item.brief}</p>
      {casePreview.step >= 1 && <div className="br-execution"><div className="br-execution-head"><span><FileText size={16}/>研究计划</span><span>3 / 3</span></div><ol>{casePreview.item.plan.map(plan => <li key={plan.title}><Check size={17}/><div><strong>{plan.title}</strong><small>{plan.body}</small></div></li>)}</ol></div>}
      {casePreview.step >= 2 && <>
        <div className="ar-tools" aria-label="工具调用">{casePreview.item.findings.map((finding,index) => <div className="ar-tool is-done" key={finding.title}><FileText size={14}/><span><strong>{casePreview.item.sources[index]?.title || finding.title}</strong><small>{finding.body}</small></span><Check size={13}/></div>)}</div>
        <ThinkingLine round={1} elapsed={THINK_MS} stopped={false} record={{ summary: "已整理材料与执行记录。", lines: casePreview.item.findings.map(finding => `${finding.title}：${finding.body}`) }}/>
      </>}
      </>}
    </> : <>
    <div className="ar-demo-label">输出过程演示 <span>慢速 · 约 55 秒</span></div>
    <ThinkingLine key={`${replay}-0`} round={0} elapsed={elapsed} stopped={status === "stopped"}/>
    {historySource && <div className="cx-source">{t("本轮参考：", "Used: ")}{historySource}</div>}
    {tip}
    {elapsed >= TOOLS_START && <div className="ar-tools" aria-label="工具调用">{toolCalls.map(({ name, detail, result, icon: Icon }, index) => {
      const start = TOOLS_START + index * TOOL_MS;
      if (elapsed < start) return null;
      const done = elapsed >= start + TOOL_MS;
      return <div key={name} className={`ar-tool ${done ? "is-done" : ""}`}><Icon size={14}/><span><strong>{name}</strong><small>{done ? result : detail}</small></span>{done ? <Check size={13}/> : status === "stopped" ? <Pause size={13}/> : <LoaderCircle size={13} className="ar-spin"/>}</div>;
    })}</div>}
    {elapsed >= ROUND_TWO_START && <ThinkingLine key={`${replay}-1`} round={1} elapsed={elapsed - ROUND_TWO_START} stopped={status === "stopped"}/>}
    {complete && <div className="ar-conclusion"><hr/><h3>结论</h3><p>{answer}</p><ol>{conclusionSteps.map(([title, detail]) => <li key={title}><strong>{title}：</strong>{detail}</li>)}</ol><p className="ar-result-note">本轮为输出交互演示，工具结果与结论均为示例。</p></div>}
    <div className="ar-response-controls">
      {canReplay && !complete ? <>
        <button onClick={() => onStatusChange(status === "stopped" ? "running" : "stopped")}>{status === "stopped" ? <Play size={12}/> : <Pause size={12}/>} {status === "stopped" ? "继续演示" : "暂停演示"}</button>
        <button title="跳到下一阶段" onClick={() => setElapsed(value => STAGE_MARKS.find(mark => mark > value) ?? COMPLETE_MS)}><FastForward size={12}/>快进</button>
      </> : canReplay && complete && <button onClick={() => {setElapsed(0); setReplay(value => value + 1); onStatusChange("running");}}><RotateCcw size={12}/>重新演示</button>}
      <span role="status">{complete ? "回答已完成" : status === "stopped" ? "演示已暂停" : "点击思考行，查看过程"}</span>
    </div>
    </>}
  </div>;
}
