import { AskAIPanel, useAskAI } from "../ask-ai/AskAI";
import { useLanguage } from '../../contexts/LanguageContext';
import { handleMemoryRequest, appendDocument, taskScope, projectScope } from "../agent-memory/store";
import { TaskMemoryPanel, useTaskMemory } from "../agent-memory/TaskMemoryPanel";
import React, { useEffect, useRef, useState } from "react";
import { Sparkles, MoreHorizontal, PanelRight, Share2, Lightbulb, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, Bot, Check, CheckCircle2, ChevronDown, ChevronRight, Circle, ExternalLink, FileText, FolderOpen, Globe2, Hand, Link2, LoaderCircle, LockKeyhole, MousePointer2, Pause, Play, Plus, RotateCcw, Search, ShieldCheck, Square, X } from "lucide-react";
import "./browser-research.css";
import { HtmlResult } from "./html/HtmlPreview";
import { htmlExamplePrompt, makeHtmlArtifact, type HtmlArtifact } from "./html/artifact";
import { AgentLoginCard } from "../AgentLoginCard";
import { AgentSvgWorkbench } from "../image-to-svg/SvgToolPanel";
import { svgAgentPath, pptxPath, taskLink, taskIdFromHash } from "../image-to-svg/tasks";
import type { Locale } from "../feature-seo/content";
import { markFeatureTaskStarted, type LocalFeatureTask } from "../feature-seo/featureTaskState";
import { AgentResponse, conclusionSteps, toolCalls, type ResponseStatus } from "./AgentResponse";
import "./agent-workspace.css";
import { AgentTaskNavigation, CommonFunctions, AuxiliaryWorkbench, workbenchTools, WorkbenchView, type WorkbenchDocument } from "./AgentWorkbench";
import { ownCaseTaskCopy } from "../AgentCasePreview";
import { agentCaseMarkdown, caseStepTitles, type AgentCase } from "../home-agent-cases";

import { TaskCreditsPopover } from "../sandbox/TaskCreditsPopover";
import { EnvironmentPopover } from "../sandbox/EnvironmentPopover";
import { HostLanguageSwitch, useHostText } from "../sandbox/HostLanguage";
import { useTaskContext, type ResumeChoice } from "./useTaskContext";
import { ContextPreview, ContextTools, ResumeDialog, ThinkingTip } from "./ContextControls";
import { exampleConversation, exampleReply, type ExampleAnswer } from "./contextExample";
import { historyLabel, recall, type ContextTurn, type History } from "./context";

type Phase = "ready" | "running" | "paused" | "takeover" | "login" | "error" | "done" | "stopped";
type PageId = "paper" | "code" | "review";
const pages: { id: PageId; title: string; domain: string; url: string; tag: string }[] = [
  { id: "paper", title: "Attention Is All You Need", domain: "arxiv.org", url: "https://arxiv.org/abs/1706.03762", tag: "论文" },
  { id: "code", title: "tensor2tensor · 官方实现", domain: "github.com", url: "https://github.com/tensorflow/tensor2tensor", tag: "代码" },
  { id: "review", title: "文献平台 · 机构访问", domain: "文献平台演示", url: "机构文献平台 / 全文访问演示", tag: "需登录" },
];
const stepTitles = ["读取论文页面与版本信息", "定位全文与相关资源", "核对来源并整理研究材料"];
const phaseLabels: Record<Phase, string> = {ready:"等待开始", running:"正在操作网页", paused:"已暂停", takeover:"由你操作", login:"等待登录", error:"页面加载失败", done:"本轮已完成", stopped:"已停止"};
const defaultPrompt = "读取这篇论文，整理论文信息、PDF 和官方代码，保存前让我确认。";
const storageKey = "wispaper-browser-research-demo-materials";

type ChatMessage = {
  role: "user" | "agent"; text: string; status?: ResponseStatus; file?: HtmlArtifact; attachment?: File; files?: File[];
  answer?: string; example?: ExampleAnswer; historySource?: string;
};

function defaultAnswer(task: string) {
  return `围绕「${task}」，建议先明确研究范围，再建立证据对照，最后形成可验证的研究方案。`;
}

function completedTurns(messages: ChatMessage[]): ContextTurn[] {
  const turns: ContextTurn[] = [];
  for (const [index, reply] of messages.entries()) {
    const user = messages[index - 1];
    if (reply.role !== "agent" || user?.role !== "user" || (reply.status && reply.status !== "done")) continue;
    // Agent.md replies are immediate text, not the simulated research tool sequence.
    const direct = reply.example?.answer ?? reply.file?.html ?? (!reply.status ? reply.text : undefined);
    turns.push({
      id: turns.length + 1, question: user.text,
      answer: direct ?? [reply.answer ?? defaultAnswer(reply.text), ...conclusionSteps.map(step => step.join("："))].join("\n"),
      tools: reply.example?.tools ?? (direct ? [] : toolCalls.map(({ name, result, tokens }) => ({ name, result, tokens }))),
    });
  }
  return turns;
}

function agentReply(task: string, skill?: string, history?: History, demo = false, english = false): ChatMessage {
  const file = makeHtmlArtifact(task, skill);
  if (!file && demo && history) return { role: "agent", text: task, status: "running", example: exampleReply(task, history, english) };
  return {
    role: "agent", text: task, status: file ? "done" : "running", file,
    answer: history && recall(task, history, english), historySource: history && historyLabel(history, english),
  };
}

type CreditState = "ok" | "low" | "empty";
type CaseExperience = { item: AgentCase; step: number; view: 'result' | 'process'; onView: (view: 'result' | 'process') => void; onStep: (step: number) => void; onStartOwn: () => void };

export function BrowserResearch({onBack, onResetContextDemo, initialTask = "", initialSkill = "灵感发现", projectContext, userCredits = 50000, creditState = "ok", onRecharge, onUpgrade, onNavigate, caseExperience, guestLogin, featureTask, imageToolLocale}: {onResetContextDemo?: () => void; imageToolLocale?: Locale; onBack: () => void; initialTask?: string; initialSkill?: string; projectContext?: {id: string; title: string}; userCredits?: number; creditState?: CreditState; onRecharge?: () => void; onUpgrade?: () => void; onNavigate?: (view: string) => void; caseExperience?: CaseExperience; guestLogin?: { onComplete: () => void; onEdit: () => void }; featureTask?: LocalFeatureTask}) {
  const guestMode = !!guestLogin;
  const contextDemo = !!onResetContextDemo;
  const hostText = useHostText();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [demoFiles, setDemoFiles] = useState<File[]>([]);
  // The task and preview share one simulated browser session. Inspecting a tab
  // does not redirect that session unless the user has taken control.
  const { t, language, setLanguage } = useLanguage();
  useEffect(() => { if (imageToolLocale) setLanguage(imageToolLocale); }, [imageToolLocale, setLanguage]);
  const { publishAgent } = useAskAI();
  const [askTaskId] = useState(() => crypto.randomUUID());
  const [clientTab, setClientTab] = useState(false);
  const [followPage, setFollowPage] = useState(true);
  const [inspectedPage, setInspectedPage] = useState<PageId>("paper");
  const [pageRevision, setPageRevision] = useState(0);
  const returnPhase = useRef<Phase>("ready");
  const pageScrollRef = useRef<HTMLDivElement>(null);
  const browserDemo = !contextDemo && new URLSearchParams(window.location.search).get("browser") === "demo";
  const [tabsCreated, setTabsCreated] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    if (contextDemo) return exampleConversation(language === "en");
    if (!initialTask || imageToolLocale) return [];
    const user: ChatMessage = { role: "user", text: initialTask, attachment: featureTask?.file ?? undefined };
    if (guestMode || creditState === "empty") return [user];
    if (featureTask) return [user, { role: "agent", text: initialTask, status: "running" }];
    return [user, caseExperience ? { role: "agent", text: initialTask, status: "done" } : agentReply(initialTask, initialSkill)];
  });
  const [svgFile, setSvgFile] = useState<File>();
  const hasAgentReply = chatMessages.some(message => message.role === "agent");
  useEffect(() => {
    if (!featureTask || creditState === "empty" || hasAgentReply) return;
    setChatMessages(messages => messages.some(message => message.role === "agent") ? messages
      : [...messages, { role: "agent", text: initialTask, status: "running" }]);
  }, [featureTask, creditState, hasAgentReply, initialTask]);
  useEffect(() => {
    if (featureTask && hasAgentReply) void markFeatureTaskStarted(featureTask).catch(() => {});
  }, [featureTask, hasAgentReply]);
  const brand = featureTask?.brand === "qiewen" ? "切问" : "WisPaper";
  const taskText = (zh: string, en: string) => (imageToolLocale || featureTask?.locale || language) === "en" ? en : zh;
  const [workbench, setWorkbench] = useState<WorkbenchView>(chatMessages[1]?.file ? "files" : "common");
  const [activeDocument, setActiveDocument] = useState<string | undefined>(chatMessages[1]?.file ? "html-1" : undefined);
  const htmlFiles = chatMessages.flatMap((message, i) => message.file ? [{ id: `html-${i}`, file: message.file }] : []);
  const openHtml = (id: string) => {
    setActiveDocument(id);
    setWorkbench("files");
    setPanelOpen(true);
  };
  const chatScroll = useRef<HTMLDivElement>(null);
  const guideTitle = useRef<HTMLSpanElement>(null);
  const [panelOpen, setPanelOpen] = useState(() => !guestMode && !imageToolLocale && !(contextDemo && window.matchMedia('(max-width: 800px)').matches));
  useEffect(() => {
    if (chatMessages.length > 2 && chatScroll.current) chatScroll.current.scrollTop = chatScroll.current.scrollHeight;
  }, [chatMessages.length]);
  const [attached, setAttached] = useState(false);
  const [composerMenu, setComposerMenu] = useState(false);
  const [activeSkill, setActiveSkill] = useState(chatMessages[1]?.file ? "HTML 交互报告" : initialSkill);
  const [lowCreditDismissed, setLowCreditDismissed] = useState(false);
  // Fixed prototype usage records; not a retention rate or a real wallet deduction.
  const [retentionCredits, setRetentionCredits] = useState(12);
  const responseRunning = chatMessages.some(message => message.status === "running");
  const latestResponse = chatMessages[chatMessages.length - 1];
  const responsePending = latestResponse?.status === "running" || latestResponse?.status === "stopped";
  const updateResponseStatus = async (index: number, status: ResponseStatus) => {
    if (caseExperience || guestMode) return;
    if (status === "running" && !(await sandbox.ensureReady())) return;
    setChatMessages(items => items.map((message, i) => i === index ? {...message, status} : message));
  };
  const title = contextDemo ? hostText("文献问答中的引用错误分析", "Citation errors in literature Q&A") : initialTask || '从“NLP与多模态学习探索”生成可执行的研究计划';
  const selectSkill = (skill: string) => {if (guestMode) return; if(caseExperience) {setNotice('当前为已完成案例，可以查看成果，或开始自己的研究任务。');return;}setActiveSkill(skill);if (skill === "HTML 交互报告") setAttached(false);
    setPrompt(skill === "HTML 交互报告" ? htmlExamplePrompt : `请帮我进行${skill}，结合当前研究目标与已有材料。`);};
  const selectBrowserUse = () => { if (guestMode) return; if (caseExperience) {setNotice('案例中的工具记录已保存，无需执行新任务。');return;} if (busy) return; setActiveSkill("网页执行"); setAttached(false); setComposerMenu(false); openBrowser(); };
  const openBrowser = () => {setClientTab(false);setWorkbench("browser");setPanelOpen(true);setFollowPage(true);};

  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<PageId[]>(["paper", "code"]);
  const [draftSelected, setDraftSelected] = useState<PageId[]>(selected);
  const [activePage, setActivePage] = useState<PageId>("paper");
  const [picker, setPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const [prompt, setPrompt] = useState(() => contextDemo ? hostText("最初约定的项目代号是什么？", "What was our original project codename?") : "");
  const [submitted, setSubmitted] = useState("");
  const [permission, setPermission] = useState<"read" | "interact">("interact");
  const [scenario, setScenario] = useState<"normal" | "login" | "error">("normal");
  const [recovered, setRecovered] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [saveDialog, setSaveDialog] = useState(false);
  const [saved, setSaved] = useState(false);
  const [project, setProject] = useState(projectContext?.title || "Transformer 文献调研");
  const [savedProject, setSavedProject] = useState("");
  const [notice, setNotice] = useState("");
  const [contextNotice, setContextNotice] = useState("");
  useEffect(() => {
    if (!contextNotice) return;
    const timer = window.setTimeout(() => setContextNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [contextNotice]);
  const [search, setSearch] = useState("");
  const [articleTab, setArticleTab] = useState("摘要");
  const [showSources, setShowSources] = useState(false);
  const [activity, setActivity] = useState<string[]>([]);
  const pickerRef = useRef<HTMLDivElement>(null);
  const saveRef = useRef<HTMLDivElement>(null);
  const browserBusy = ["running", "paused", "takeover", "login", "error"].includes(phase);
  const editable = !caseExperience && !guestMode;
  const turns = React.useMemo(() => completedTurns(chatMessages), [chatMessages]);
  const context = useTaskContext(turns, responseRunning || phase === "running", browserBusy || responsePending,
    editable, contextDemo, setContextNotice);
  const { sandbox } = context;
  const [sandboxDemo] = useState(() => new URLSearchParams(window.location.search).get("sandboxDemo") === "1");
  const busy = context.busy;
  const environmentInactive = sandbox.environment.status === "sleeping" || sandbox.environment.status === "recycled";
  const composerBusy = guestMode || !!caseExperience || sandbox.preparing || (!environmentInactive && busy);
  const submissionRef = useRef(false);
  const changeDemo = (scenario: string) => {
    setChatMessages(items => items.map(message => message.status === "running" ? {...message, status: "stopped"} : message));
    if (phase === "running") setPhase("paused");
    sandbox.demo(scenario);
  };
  const displayedPage = followPage ? activePage : inspectedPage;
  const page = pages.find(p => p.id === displayedPage)!;
  const taskPage = pages.find(p => p.id === activePage)!;
  const completedSteps = phase === "done" ? 3 : step;
  const askStatus = creditState === "empty" ? taskText("等待补充积分", "Awaiting credits") : responseRunning ? taskText("正在生成", "Running") : responsePending ? taskText("已暂停", "Paused") : submitted ? phaseLabels[phase] : chatMessages.length ? taskText("已完成", "Complete") : taskText("等待开始", "Ready");
  // Cases open the completed artifact in the native file viewer; the process is optional.
  const caseItem = caseExperience?.item;
  const caseStep = caseExperience?.step;
  const caseView = caseExperience?.view;
  const caseDocuments: WorkbenchDocument[] | undefined = caseItem ? [
    {id:'result',name:caseItem.fileName,title:caseItem.resultTitle,intro:caseItem.resultIntro,sections:caseItem.result,paged:!!caseItem.slides,markdown:agentCaseMarkdown(caseItem),caseItem},
    {id:'plan',name:'研究计划.md',title:'研究计划',intro:caseItem.brief,sections:caseItem.plan},
    ...caseItem.sources.map((source,index)=>({id:`source-${index}`,name:source.title,title:source.title,intro:source.detail,sections:[]})),
  ] : undefined;
  const openCaseResult = () => {caseExperience?.onView('result');setWorkbench('files');setActiveDocument('result');setPanelOpen(true);};
  useEffect(() => {
    if (!caseItem || caseStep === undefined) return;
    const result = caseView === 'result';
    setWorkbench(result || caseStep !== 1 ? 'files' : 'plan');
    setActiveDocument(result ? 'result' : caseStep === 1 ? 'plan' : caseStep === 2 ? undefined : 'result');
    setPanelOpen(true);
    if (chatScroll.current) chatScroll.current.scrollTop = 0;
    guideTitle.current?.focus({preventScroll:true});
  }, [caseItem?.id, caseStep, caseView]);
  useEffect(() => {
    if (caseItem || guestMode) return;
    publishAgent({ id: askTaskId, title, status: askStatus, step: submitted ? stepTitles[Math.min(step, 2)] : responseRunning ? '正在生成研究回答' : responsePending ? '回答生成已暂停' : '研究回答已完成', completed: submitted ? completedSteps : 0, total: submitted ? 3 : 0, blocked: ['login', 'error', 'takeover'].includes(phase) || creditState === 'empty' ? 1 : 0 });
  }, [publishAgent, askTaskId, title, askStatus, submitted, step, completedSteps, phase, creditState, responseRunning, responsePending, caseItem, guestMode]);
  useEffect(() => () => publishAgent(null), [publishAgent]);

  const canOperate = phase === "takeover";
  const currentAction = submitted ? phase === "done" ? "研究材料已整理" : stepTitles[step] : "浏览器页面预览";
  const memoryEnabled = editable && !contextDemo;
  const taskMemory = useTaskMemory(title, submitted ? phaseLabels[phase] : "研究目标已记录，等待下一步", [...chatMessages].reverse().find(m => m.role === "user")?.text || "", projectContext?.id, memoryEnabled);
  const initialMemoryRequest = useRef(false);
  useEffect(() => {
    if (!memoryEnabled || initialMemoryRequest.current) return;
    initialMemoryRequest.current = true;
    const reply = handleMemoryRequest(initialTask, projectContext?.id, taskMemory.id);
    if (reply) setChatMessages([{role:"user",text:initialTask},{role:"agent",text:reply}]);
  }, [initialTask, projectContext?.id, taskMemory.id, memoryEnabled]);
  useEffect(() => {
    if (!memoryEnabled || phase !== "done") return;
    const summary = `已核对《Attention Is All You Need》（arXiv:1706.03762）的论文信息与全文入口${selected.includes("code") ? "，并定位 tensor2tensor 官方代码" : ""}。材料保存到项目需用户确认。`;
    try {
      appendDocument(taskScope(taskMemory.id), summary, 'Agent');
      if (projectContext?.id) appendDocument(projectScope(projectContext.id), summary, 'Agent');
    } catch { setNotice("Agent.md 更新失败，请检查浏览器存储空间。"); }
  }, [phase, projectContext?.id, taskMemory.id, selected, memoryEnabled]);
  const currentUrl = (page.id === "paper" && articleTab === "全文") ? "https://arxiv.org/pdf/1706.03762" : page.url;
  const stop = () => {setPhase("stopped");setActivity(items => [...items, "任务已停止，保留当前浏览器页面"]);};
  const inspectPage = (id: PageId) => {
    if (canOperate) {setActivePage(id);setFollowPage(true);}
    else {setInspectedPage(id);setFollowPage(id === activePage);}
  };

  useEffect(() => { pageScrollRef.current?.scrollTo({top: 0}); }, [displayedPage, articleTab, pageRevision]);
  useEffect(() => {
    if (caseExperience || guestMode || !browserDemo) return;
    setChatMessages([]);setActiveSkill("网页执行");setAttached(true);setTabsCreated(true);
    setWorkbench("browser");setSubmitted(initialTask || defaultPrompt);
    setPhase("paused");setActivity(["演示已就绪，点击继续执行即可跟踪页面变化"]);
  }, [browserDemo, initialTask, !!caseExperience, guestMode]);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setTimeout(() => {
      if (step === 1 && scenario === "login" && selected.includes("review") && !loggedIn) { setPhase("login"); setActivePage("review"); return; }
      if (step === 1 && scenario === "error" && !recovered) { setPhase("error"); return; }
      if (step === 2) { setPhase("done"); return; }
      setStep(s => s + 1);
      if (step === 0 && selected.includes("code")) setActivePage("code");
      if (step === 1) {setActivePage("paper");setArticleTab("全文");}
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [phase, step, scenario, loggedIn, recovered, selected]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!picker && !saveDialog) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = picker ? pickerRef.current : saveRef.current;
    const focusables = () => Array.from(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, [tabindex="0"]') ?? []);
    focusables()[0]?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setPicker(false); setSaveDialog(false); }
      if (event.key === "Tab") {
        const nodes = focusables(); const first = nodes[0]; const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.removeEventListener("keydown", handleKey); previous?.focus(); };
  }, [picker, saveDialog]);

  const startBrowser = (query: string) => {
    setTabsCreated(true); setAttached(true);
    setSubmitted(query); setPhase("running"); setStep(0); setSaved(false); setSavedProject("");
    setActivePage(selected[0]); setArticleTab("摘要"); setFollowPage(true); setClientTab(false); openBrowser(); setRecovered(false); setLoggedIn(false); setActivity([]); setPrompt("");
  };
  const reset = (nextPage: PageId = selected[0] ?? "paper") => { setPhase("ready"); setStep(0); setSubmitted(""); setSaved(false); setShowSources(false); setActivity([]); setActivePage(nextPage); setInspectedPage(nextPage); setFollowPage(true); setClientTab(false); setArticleTab("摘要"); setSearch(""); };
  const takeOver = () => {
    returnPhase.current = phase;
    openBrowser();setPhase("takeover");
    setActivity(items => [...items, "用户接管当前页面，Agent 已暂停操作"]);
  };
  const resume = async () => {
    if (!(await sandbox.ensureReady())) return;
    setClientTab(false);setFollowPage(true);
    const previous = returnPhase.current;
    setPhase(phase === "takeover" && ["ready", "done", "stopped", "error"].includes(previous) ? previous : "running");
    setActivity(items => [...items, "已交还控制，重新读取当前页面状态"]);
  };
  const openPicker = () => { setDraftSelected(selected); setPickerSearch(""); setPicker(true); };
  const confirmPages = () => {
    if (!draftSelected.length) return;
    setTabsCreated(true); setAttached(true); setWorkbench("browser"); setPanelOpen(true); setActiveSkill(""); if (!prompt.trim()) setPrompt(defaultPrompt);
    const nextPage = draftSelected.includes(activePage) ? activePage : draftSelected[0];
    setSelected(draftSelected); setActivePage(nextPage); setInspectedPage(nextPage); setFollowPage(true); setClientTab(false);
    setPicker(false); if (phase !== "ready") reset(nextPage);
  };
  const save = () => {
    try {
      const previous = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const records = Array.isArray(previous) ? previous : [];
      const record = { id: `${project}:1706.03762`, project, title: pages[0].title, sources: selected.filter(id => id !== "review").map(id => pages.find(p => p.id === id)!.url), savedAt: new Date().toISOString(), prototype: true };
      localStorage.setItem(storageKey, JSON.stringify([...records.filter(item => item.id !== record.id), record]));
      setSaved(true); setSavedProject(project); setSaveDialog(false); setNotice("已保存到此原型的项目材料记录");
    } catch { setNotice("浏览器存储不可用，尚未保存，请重试。"); }
  };
  const retryBrowser = useRef(false);
  const send = async (choice?: ResumeChoice, retry = false) => {
    if (!editable) return;
    if (!choice) retryBrowser.current = retry;
    const retrying = retryBrowser.current;
    const query = prompt.trim() || (retrying ? submitted : "");
    if (composerBusy || !query || submissionRef.current || creditState === "empty") return;
    const web = retrying || activeSkill === "网页执行" || attached;
    if (web && !selected.length) return;
    const history = context.beforeSend(choice);
    if (!history) return;
    submissionRef.current = true;
    try {
      if (!(await sandbox.ensureReady())) return;
      const memoryReply = memoryEnabled && !retrying && handleMemoryRequest(query, projectContext?.id, taskMemory.id);
      if (memoryReply) {
        if (browserBusy) stop();
        setChatMessages(items => [...items, {role:"user",text:query}, {role:"agent",text:memoryReply}]);
        setPrompt(""); return;
      }
      if (web) return startBrowser(query);
      if (browserBusy) stop();
      const reply = agentReply(query, activeSkill, history, contextDemo, language === "en");
      if (reply.file) openHtml(`html-${chatMessages.length + 1}`);
      setChatMessages(items => [...items, { role: "user", text: query, attachment: svgFile, files: demoFiles }, reply]);
      if (demoFiles.length) setDemoFiles([]);
      setPrompt("");
    } finally { submissionRef.current = false; }
  };
  return <div data-guest-login={guestMode || undefined} data-case-experience={caseItem ? caseItem.id : undefined} data-case-view={caseView} className={`agent-task-shell ${tabsCreated ? "aw-has-client-tabs" : ""} ${clientTab ? "aw-client-active" : ""}`}>
    {tabsCreated && <div className="aw-client-tabs" role="tablist" aria-label="客户端标签页"><button role="tab" aria-selected={!clientTab} onClick={()=>setClientTab(false)}><Sparkles size={15}/>Agent · 当前研究</button>{selected.map(id=><button key={id} role="tab" aria-selected={workbench === "browser" && displayedPage===id} onClick={()=>{inspectPage(id);setWorkbench("browser");setPanelOpen(true);}}><Globe2 size={14}/>{pages.find(p=>p.id===id)!.title}<small>{phase==="running" && activePage===id ? "Agent 操作中" : "Agent 标签页"}</small></button>)}</div>}
    <AgentTaskNavigation onBack={onBack} onNavigate={onNavigate} guest={!!caseItem || guestMode}/><div className={`br-workspace aw-workspace ${workbench === "browser" ? "aw-tracking-browser" : ""} ${panelOpen ? "" : "aw-panel-closed"}`}>

    <div className="br-columns">
      <header className="aw-chat-header"><h1 title={title}>{title}</h1><div className="aw-header-actions"><span className={`br-status br-status-${phase}`} role="status"><i/>{guestMode ? "等待登录" : askStatus}</span>{editable && <HostLanguageSwitch/>}<TaskCreditsPopover note={contextDemo ? hostText("长对话演示，不扣积分。", "Conversation demo. No Credits used.") : guestMode ? "登录前不会执行任务或消耗 Credits。" : caseItem ? "本案例仅展示已完成记录，不产生任务执行或云主机保留消耗。" : undefined} executionCredits={contextDemo || caseItem || guestMode || (imageToolLocale && !hasAgentReply) ? 0 : 1250} retentionCredits={contextDemo || caseItem || guestMode || (imageToolLocale && !hasAgentReply) ? 0 : retentionCredits} onPreviewRetention={!caseItem && !guestMode && sandboxDemo ? setRetentionCredits : undefined}/><i className="aw-divider"/><button aria-label="复制任务链接" onClick={()=>{navigator.clipboard?.writeText(window.location.href).then(()=>setNotice("原型页面链接已复制"),()=>setNotice("请复制地址栏中的原型链接"));}}><Share2 size={18}/></button>{!caseItem && !guestMode && <EnvironmentPopover environment={sandbox.environment} onRetention={sandbox.setRetention} demoEnabled={sandboxDemo || contextDemo} previewAt={context.previewAt} onDemo={changeDemo}/>}<button aria-label="新建研究任务" onClick={onBack}><MoreHorizontal size={19}/></button>{!panelOpen && <button aria-label="展开工作台" onClick={()=>setPanelOpen(true)}><PanelRight size={18}/></button>}</div></header>
      {panelOpen && <header className={`aw-workbench-header ${workbench === "browser" ? "aw-browser-control-header" : ""}`}>
        {workbench === "browser" ? <>
          <div className="aw-tracking-heading"><strong>{currentAction}</strong><span role="status"><i className={phase === "running" ? "is-live" : ""}/>{phaseLabels[phase]} · {taskPage.domain}</span></div>
          <div className="aw-browser-header-actions">
            {browserBusy && <button className="aw-browser-stop" onClick={stop}><Square size={12}/>停止</button>}
            {phase === "takeover" ? <button className="aw-browser-control" onClick={resume}><Play size={14}/>交还 Agent</button> : <button className="aw-browser-control" disabled={!attached && !submitted} onClick={takeOver}><MousePointer2 size={14}/>控制浏览器</button>}
            <button className="aw-browser-close" aria-label="关闭浏览器面板" onClick={()=>setPanelOpen(false)}><X size={19}/></button>
          </div>
        </> : <><div className="aw-workbench-tabs" role="tablist" aria-label="工作台与 Ask AI"><button role="tab" aria-selected={workbench !== "ask-ai"} onClick={()=>setWorkbench("common")}>工作台</button><button role="tab" aria-selected={workbench === "ask-ai"} onClick={()=>setWorkbench("ask-ai")}>Ask AI</button></div><button aria-label="收起工作台" onClick={()=>setPanelOpen(false)}><PanelRight size={19}/></button></>}
      </header>}
      <section className="br-conversation" aria-label="Agent 研究对话">
        <div className="br-chat-scroll" ref={chatScroll}>
          {imageToolLocale && <AgentSvgWorkbench locale={language} onFile={setSvgFile}/>}
          {projectContext && <div className="aw-project-context"><FolderOpen size={15}/><span>当前项目</span><strong>{projectContext.title}</strong></div>}
          {!guestMode && creditState === "empty" && <div className="aw-credit-notice is-empty" role="status"><strong>{taskText("任务已保留，补充积分后即可启动", "Your task is saved. Add credits to start.")}</strong><p>{taskText("当前余额为 0 Credits。你的任务内容和项目上下文不会丢失。", "Balance: 0 credits. Your instructions and attachments are saved.")}</p><div><button onClick={onRecharge}>{taskText("补充积分", "Add credits")}</button><button className="secondary" onClick={onUpgrade}>{taskText("查看会员方案", "View plans")}</button></div></div>}
          {!guestMode && creditState === "low" && !lowCreditDismissed && <div className="aw-credit-notice" role="status"><strong>{taskText("当前余额较低", "Low credit balance")}</strong><p>{taskText(`剩余 ${userCredits.toLocaleString()} Credits，本次任务仍可继续。建议提前补充积分，避免后续步骤中断。`, `You have ${userCredits.toLocaleString()} credits left. This task can continue.`)}</p><div><button onClick={onRecharge}>{taskText("补充积分", "Add credits")}</button><button className="secondary" onClick={()=>setLowCreditDismissed(true)}>{taskText("知道了", "Dismiss")}</button></div></div>}
          {chatMessages.map((message, index) => message.role === "user"
            ? <div key={index} className="br-user-message"><p style={featureTask ? { whiteSpace: "pre-wrap" } : undefined}>{message.text}</p>
                {message.attachment && <AgentAttachment file={message.attachment}/>}
                {message.files?.map((file, i) => <AgentAttachment key={i} file={file}/>)}</div>
            : <div key={index} className="aw-chat-answer">
                <div className="br-assistant-label"><span className="br-agent-icon"><Bot size={16}/></span><strong>{brand}</strong></div>
                {message.file ? <HtmlResult file={message.file} onOpen={() => openHtml(`html-${index}`)}/>
                  : message.status ? <AgentResponse answer={message.answer || defaultAnswer(message.text)} status={message.status}
                      tip={editable && index === chatMessages.length - 1 && !submitted && (contextDemo || responseRunning) ? <ThinkingTip context={context}/> : undefined}
                      example={message.example} historySource={message.historySource}
                      onStatusChange={status => updateResponseStatus(index, status)}
                      canReplay={!caseItem && index === chatMessages.length - 1 && !submitted && !sandbox.preparing}
                      casePreview={caseExperience ? {item:caseExperience.item,step:caseExperience.step,view:caseExperience.view,onOpenResult:openCaseResult} : undefined}/>
                    : <p>{message.text}</p>}
              </div>)}
          {guestLogin && <div className="agl-assistant"><div className="br-assistant-label"><span className="br-agent-icon"><Bot size={16}/></span><strong>{brand}</strong></div><AgentLoginCard onComplete={guestLogin.onComplete} onEdit={guestLogin.onEdit}/></div>}
          {submitted && <>
            <div className="br-user-message">{submitted}<div><Globe2 size={12}/>{selected.length} 个网页 · {permission === "read" ? "仅阅读" : "阅读与操作"}</div></div>
            <div className="br-assistant-label"><span className="br-agent-icon"><Bot size={16}/></span><strong>{brand}</strong><span>网页研究</span></div>
            <p className="br-response">{permission === "read" ? "我会读取已选择的页面，概括关键信息并保留来源。" : "我会核对论文信息，并在已选择的页面中整理可用的研究资源。保存前会请你确认。"}</p>
            <div className="aw-browser-task-card" data-browser-page={activePage}>
              <div className="aw-browser-task-title"><span><Globe2 size={19}/></span><div><strong>浏览器</strong><p>{currentAction}</p></div>{phase === "running" ? <LoaderCircle className="br-spin" size={16}/> : <span className="aw-card-status">{phaseLabels[phase]}</span>}</div>
              <button className="aw-live-thumbnail" aria-label="查看正在跟踪的浏览器页面" onClick={openBrowser}>
                <div className="aw-thumbnail-address"><i/><i/><i/><span>{taskPage.domain}</span></div>
                <div className={`aw-thumbnail-page ${activePage === "code" ? "is-code" : ""}`}>
                  <div className="aw-thumbnail-brand">{activePage === "paper" ? "arχiv" : activePage === "code" ? "GitHub" : "机构文献平台"}</div>
                  <strong>{taskPage.title}</strong><span>{activePage === "paper" ? articleTab === "全文" ? "Attention Is All You Need.pdf · 15 pages" : "Transformer · Self-attention · Sequence modeling" : activePage === "code" ? "README.md · tensor2tensor/models/transformer.py" : loggedIn ? "机构访问已就绪" : "通过机构访问全文"}</span>
                  <div className="aw-thumbnail-lines"><i/><i/><i/></div>
                </div>
              </button>
              <button className="aw-open-browser" onClick={openBrowser}><Globe2 size={14}/>打开浏览器<ArrowUpRight size={14}/></button>
            </div>
            <div className="br-execution"><div className="br-execution-head"><span><Globe2 size={16}/> {permission === "read" ? "阅读网页" : "浏览器任务"}</span><span>{completedSteps} / 3</span></div><ol>{stepTitles.map((title, i) => <li key={title} className={i === step && phase === "running" ? "active" : ""}>{i < completedSteps ? <CheckCircle2 size={17}/> : i === step && phase === "running" ? <LoaderCircle className="br-spin" size={17}/> : <Circle size={17}/>}<div><strong>{permission === "read" && i === 1 ? "提取正文与核心贡献" : title}</strong><small>{i < completedSteps ? ["arxiv.org · v7 · 2023-08-02", selected.includes("code") ? "PDF 与代码来源已定位" : "已定位所选页面中的全文链接", "已整理可追溯的来源"][i] : i === step ? phaseLabels[phase] : "等待执行"}</small></div></li>)}</ol>{activity.length > 0 && <div className="br-activity">{activity.slice(-2).map((item, i) => <span key={i}>{item}</span>)}</div>}</div>
            {browserBusy && <div className="br-controls">{phase === "running" ? <button onClick={() => setPhase("paused")}><Pause size={14}/>暂停</button> : phase === "paused" || phase === "takeover" ? <button onClick={resume}><Play size={14}/>继续执行</button> : null}{["running", "paused"].includes(phase) && <button onClick={takeOver}><Hand size={14}/>我来接管</button>}<button onClick={() => setPhase("stopped")}><Square size={13}/>停止任务</button></div>}
            {phase === "paused" && <div className="br-callout">任务已暂停，浏览器不会继续操作。可以继续执行或接管页面。</div>}
            {phase === "takeover" && <div className="br-callout">Agent 已暂停，你可以直接在右侧操作当前页面。点击“交还 Agent”后，任务会基于当前页面继续。</div>}
            {phase === "login" && <div className="br-callout amber"><LockKeyhole size={18}/><strong>需要你完成机构登录</strong><p>Agent 已暂停。请控制右侧演示页面完成登录，再继续研究。</p><button onClick={takeOver}>控制浏览器并登录</button><small>演示环境不收集账号或密码。</small></div>}
            {phase === "error" && <div className="br-callout amber"><strong>页面暂时无法加载</strong><p>已保留前一步结果，可以重试或停止任务。</p><button onClick={async () => {if (!(await sandbox.ensureReady())) return; setRecovered(true); setPhase("running");}}><RotateCcw size={14}/>重试当前步骤</button></div>}
            {phase === "stopped" && <div className="br-callout"><strong>任务已停止</strong><p>已完成的步骤保留，尚未保存材料。</p><button onClick={() => send(undefined, true)}><RotateCcw size={14}/>重新开始</button></div>}
            {phase === "done" && <div className="br-result"><div className="br-result-heading"><CheckCircle2 size={19}/><strong>{permission === "read" ? "页面阅读完成" : "研究材料已整理"}</strong></div><h3>Attention Is All You Need</h3><p>{permission === "read" ? "论文提出完全基于注意力机制的 Transformer 架构，以自注意力建模序列依赖，替代循环与卷积结构。" : "已核对论文版本，并整理全文入口。代码资源仅在你选择对应网页时纳入。"}</p><div className="br-facts"><span>arXiv:1706.03762</span><span>v7 · 2023.08.02</span></div><button className="br-source-row" onClick={() => {openBrowser(); setActivePage("paper"); setArticleTab("全文");}}><FileText size={16}/><span>论文全文 <small>arxiv.org / PDF</small></span><ArrowUpRight size={15}/></button>{selected.includes("code") && <button className="br-source-row" onClick={() => {openBrowser(); setActivePage("code");}}><Link2 size={16}/><span>代码实现 <small>tensorflow / tensor2tensor</small></span><ArrowUpRight size={15}/></button>}<button className="br-primary br-save" disabled={saved} onClick={() => setSaveDialog(true)}>{saved ? <Check size={16}/> : <FolderOpen size={16}/>} {saved ? `已保存 · ${savedProject}` : "确认并保存到项目"}</button><small className="br-local-note">保存仅写入本地原型，不影响真实知识库。</small></div>}
          </>}
        </div>
        <div className="br-composer-wrap">
          {contextNotice && <div role="status" className="cx-notice">{contextNotice}</div>}
          {caseExperience && <section className="aw-case-guide" aria-label="案例体验引导">
          <div className="aw-case-guide-top"><span ref={guideTitle} tabIndex={-1}>{caseView === 'result' ? '成果已就绪，按你的节奏探索' : `${caseExperience.step + 1} / 3 · ${caseStepTitles[caseExperience.step]}`}</span><button className="aw-case-view-toggle" onClick={() => caseView === 'result' ? caseExperience.onView('process') : openCaseResult()}>{caseView === 'result' ? '查看生成过程' : '直接看成果'}<ChevronRight size={13}/></button></div>
          {caseView === 'process' && <div className="aw-case-process-controls"><span>已完成记录 · 无需等待</span><div><button className="br-icon" disabled={caseExperience.step === 0} aria-label="上一步" onClick={() => caseExperience.onStep(caseExperience.step - 1)}><ArrowLeft size={15}/></button><button className="aw-case-next" onClick={() => caseExperience.onStep(caseExperience.step + 1)}>{caseExperience.step === 2 ? '返回成果' : '下一步'}<ArrowRight size={14}/></button></div></div>}
          <div className="aw-case-start"><div><strong>换成你的研究主题</strong><small>沿用思路，开始自己的任务</small></div><button className="br-primary" onClick={caseExperience.onStartOwn}>{ownCaseTaskCopy[caseExperience.item.task].action}<ArrowRight size={15}/></button></div>
        </section>}<div className="br-composer">
          {contextDemo && <>
            <input type="file" hidden multiple ref={fileInput} aria-label={hostText("选择本轮材料", "Select source files")}
              onChange={event => {
                const files = Array.from(event.currentTarget.files || []);
                setDemoFiles(items => [...items, ...files]);
                event.currentTarget.value = "";
              }}/>
            {demoFiles.map((file, i) => <button key={i} className="cx-file" disabled={composerBusy}
              aria-label={hostText("移除 ", "Remove ") + file.name} onClick={() => setDemoFiles(items => items.filter((_, index) => index !== i))}>
              <FileText size={14}/><span>{file.name}</span><X size={13}/>
            </button>)}
          </>}
          <div className="aw-input-line">{activeSkill && (!attached || activeSkill === "网页执行") && <button disabled={composerBusy} className="aw-skill-chip" onClick={()=>{setActiveSkill("");setAttached(false);}} title="移除当前 Skill">{activeSkill === "网页执行" ? <Globe2 size={16}/> : <Lightbulb size={16}/>} {contextDemo && activeSkill === "文献综述" ? hostText(activeSkill, "Literature review") : activeSkill}</button>}{attached && activeSkill !== "网页执行" && <button disabled={composerBusy} className="br-context" onClick={openPicker}><Globe2 size={14}/>{selected.length} 个网页<ChevronDown size={13}/></button>}<textarea ref={inputRef} aria-label={hostText("研究任务输入", "Research task")} value={prompt} disabled={composerBusy} onChange={e=>setPrompt(e.target.value)} placeholder={contextDemo ? hostText("继续提问", "Ask a follow-up") : guestMode ? "登录后，继续追问或补充研究需求" : caseItem ? "换成你的研究主题，开始自己的任务" : creditState === "empty" ? "补充积分后可继续发送任务" : sandbox.environment.status === "sleeping" ? "输入任意指令，发送后自动唤醒并执行" : sandbox.environment.status === "recycled" ? "输入任意指令，发送后自动创建云主机并执行" : activeSkill === "网页执行" ? "描述你想让 Agent 在网页上完成的任务" : attached ? "输入你想用这些网页完成的任务" : `输入我的${activeSkill || "当前"}的研究`} onKeyDown={e=>{if(e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing){e.preventDefault();send();}}}/></div><div className="br-composer-footer"><div className="aw-composer-actions"><button className="aw-add" aria-label={hostText("添加上下文", "Add context")} aria-expanded={composerMenu} disabled={composerBusy} onClick={()=>setComposerMenu(v=>!v)}><Plus size={22}/></button>{composerMenu && <div className="aw-composer-menu">
            {contextDemo && <button onClick={() => {setComposerMenu(false); fileInput.current?.click();}}><FileText size={16}/>{hostText("添加材料", "Attach files")}</button>}
            <button onClick={selectBrowserUse}><Globe2 size={16}/>使用网页<span>添加网页执行标签</span></button><button onClick={()=>{setComposerMenu(false);setWorkbench("files");setPanelOpen(true);}}><FolderOpen size={16}/>项目材料<span>查看当前任务文件</span></button><a href={taskLink(svgAgentPath(imageToolLocale || language), imageToolLocale ? taskIdFromHash() ?? undefined : undefined)} target="_blank" rel="noreferrer">{taskText("图片转 SVG","Image to SVG")}</a>{imageToolLocale && <a href={taskLink(pptxPath,taskIdFromHash() ?? undefined)} target="_blank" rel="noreferrer">{taskText("图片转 PPTX","Image to PPTX")}</a>}</div>}{attached && <><label><ShieldCheck size={13}/><select aria-label="网页操作权限" disabled={composerBusy} value={permission} onChange={e=>setPermission(e.target.value as typeof permission)}><option value="read">仅阅读</option><option value="interact">阅读与操作</option></select></label><button className="aw-detach" disabled={composerBusy} aria-label="移除网页上下文" onClick={()=>{setAttached(false);setActiveSkill("灵感发现");}}><X size={13}/></button></>}</div>
          {editable && <ContextTools context={context}/>}
          <button className="br-send" onClick={() => send()} disabled={composerBusy || !prompt.trim() || creditState === "empty"} aria-label={hostText("发送研究任务", "Send task")}><>{sandbox.preparing ? <LoaderCircle size={19} className="br-spin"/> : <ArrowUp size={21}/>}</></button></div></div>
          {onResetContextDemo ? <ContextPreview context={context} onReset={onResetContextDemo}/> : <p className="br-composer-note" role="status">{guestMode ? "你的问题已保留，登录后自动继续" : caseItem ? "免费案例 · 0 积分 · 可随时返回首页" : sandbox.preparing ? "正在准备云主机，就绪后自动执行你的指令…" : environmentInactive ? "发送指令即可自动启动云主机" : "内容由AI生成，请仔细甄别"}</p>}</div>
      </section>
      {panelOpen && <section className="aw-workbench-body" aria-label="任务工作台">
      {workbench === "memory" && memoryEnabled && <TaskMemoryPanel memory={taskMemory} projectContext={projectContext}/>}
      {workbench === "common" && <CommonFunctions onSelect={title => title === "Ask AI" ? setWorkbench("ask-ai") : selectSkill(title)} onBrowser={selectBrowserUse}/>}
      {workbench === "ask-ai" && <AskAIPanel />}
      {workbench !== "ask-ai" && workbench !== "memory" && workbench !== "common" && workbench !== "browser" && <AuxiliaryWorkbench view={workbench} savedProject={savedProject} onSelect={selectSkill} documents={caseDocuments} htmlFiles={htmlFiles} activeDocument={activeDocument} onOpenDocument={setActiveDocument}/>}
      <section className="br-browser" aria-label="网页执行预览" hidden={workbench !== "browser"}>
        <div className="aw-browser-intro"><span><Globe2 size={16}/>{clientTab ? "客户端网页标签页" : "网页执行预览"}</span><button disabled={busy || !!caseItem} onClick={openPicker}>{tabsCreated ? "管理任务标签页" : "新建 Agent 标签页"}<Plus size={13}/></button></div>
        {!attached && <div className="aw-browser-connect"><p>在客户端新建标签页，交给 Agent 执行网页任务。</p><small>右侧与任务共享模拟页面状态，控制浏览器后可直接操作。此原型不连接真实浏览器。</small></div>}
        <div className="br-demo-bar"><span>交互演示</span><label>场景<select aria-label="体验场景" value={scenario} disabled={busy} onChange={e=>{const value=e.target.value as typeof scenario;setScenario(value);setSelected(value === "login" ? ["paper","code","review"] : ["paper","code"]);reset("paper");}}><option value="normal">正常完成</option><option value="login">需要登录</option><option value="error">页面加载失败</option></select></label></div>
        <div className="br-browser-heading" hidden><span><Globe2 size={16}/><strong>浏览器</strong><small>本机工作区</small></span><button onClick={openPicker} disabled={busy} className="br-icon" aria-label="选择网页"><Plus size={17}/></button></div>
        <div className="aw-browser-follow-toolbar">
          <span><i className={phase === "running" && followPage ? "is-live" : ""}/>{canOperate ? "由你控制当前页面" : followPage ? "跟随 Agent 当前页面" : "查看其它标签页"}</span>
          {!followPage && <button onClick={()=>{setFollowPage(true);setClientTab(false);}}>回到 Agent 当前页面</button>}
          <button onClick={()=>{setClientTab(v=>!v);setFollowPage(true);}}>{clientTab ? "标准宽度" : "加宽预览"}<ArrowUpRight size={13}/></button>
        </div>
        <div className="aw-browser-session-tabs" role="tablist" aria-label="浏览器页面标签">
          {selected.map(id => <button key={id} role="tab" aria-selected={displayedPage === id} onClick={()=>inspectPage(id)}><Globe2 size={13}/><span>{pages.find(p=>p.id===id)!.title}</span>{phase === "running" && activePage === id && <i className="is-live"/>}</button>)}
          <button aria-label="管理浏览器页面" disabled={busy} onClick={openPicker}><Plus size={15}/></button>
        </div>
        <div className="br-address aw-browser-address"><button aria-label="查看上一个演示页面" disabled={!canOperate || selected.indexOf(activePage) <= 0} onClick={()=>inspectPage(selected[selected.indexOf(activePage)-1])}><ArrowLeft size={15}/></button><button aria-label="查看下一个演示页面" disabled={!canOperate || selected.indexOf(activePage) >= selected.length-1} onClick={()=>inspectPage(selected[selected.indexOf(activePage)+1])}><ArrowRight size={15}/></button><button aria-label="刷新页面预览" onClick={()=>{setPageRevision(v=>v+1);setNotice("当前模拟页面预览已刷新");}}><RotateCcw size={14}/></button><span title={currentUrl}><LockKeyhole size={12}/>{currentUrl}</span>{page.id !== "review" && <a href={currentUrl} target="_blank" rel="noreferrer" aria-label="打开公开来源（外部链接）"><ExternalLink size={14}/></a>}</div>
        <div className={`br-browser-state ${phase === "running" ? "is-running" : ""}`}><span>{phase === "running" ? <MousePointer2 size={14}/> : canOperate ? <Hand size={14}/> : <ShieldCheck size={14}/>} {canOperate ? "Agent 已让出控制 · 可在此操作演示页面" : phase === "running" ? "正在同步页面 · 只读观察" : `页面已保留 · ${phaseLabels[phase]}`}</span>{phase === "paused" && <button onClick={resume}><Play size={12}/>继续执行</button>}</div>
        <div ref={pageScrollRef} data-browser-page={displayedPage} className="br-page-scroll" {...(!canOperate ? {inert: ""} as any : {})}>
          {phase === "error" ? <div className="br-page-empty"><Globe2 size={34}/><h2>网页未能加载</h2><p>模拟网络连接中断，已完成的结果不会丢失。</p><button className="br-primary" onClick={async () => {if (!(await sandbox.ensureReady())) return; setRecovered(true); setPhase("running");}}>重新加载并继续</button></div> : displayedPage === "review" ? <div className="br-page-empty"><LockKeyhole size={34}/><h2>{loggedIn ? "机构访问已就绪" : "通过机构访问全文"}</h2><p>{loggedIn ? "现在可以继续获取文献材料。" : "本示例用于体验登录中断与恢复流程。"}</p>{!loggedIn && <button className="br-primary" disabled={phase !== "login" && !canOperate} onClick={async () => {if (!(await sandbox.ensureReady())) return; setLoggedIn(true); if (phase === "login") {setPhase("running"); setActivity(items => [...items, "用户完成演示登录，继续读取"]);} else setNotice("演示登录已完成");}}>模拟登录完成{phase === "login" ? "并继续" : ""}</button>}<small>无需输入真实凭据</small></div> : displayedPage === "code" ? <div className="br-code-page"><div className="br-code-top"><span className="br-favicon code">⌘</span><strong>GitHub</strong><span>示例预览</span></div><p className="br-repo-name">tensorflow <span>/</span> <strong>tensor2tensor</strong><small>Public</small></p><div className="br-repo-nav">〈〉 Code <span>Issues</span><span>Pull requests</span></div><div className="br-repo-file"><FolderOpen size={15}/> tensor2tensor <small>模型与训练工具</small></div><div className="br-repo-file"><FileText size={15}/> README.md <small>项目说明</small></div><article><span className="br-eyebrow">README.md</span><h2>Tensor2Tensor</h2><p>A library of deep learning models and datasets designed to make deep learning more accessible and accelerate ML research.</p><h3>Transformer</h3><p>Implementation resources for “Attention Is All You Need”.</p><div className="br-code-snippet">tensor2tensor/models/transformer.py</div><p className="br-page-note">该页面为研究资源示例。复现前需核对原仓库版本、依赖与维护状态。</p></article></div> : <div className="br-paper-page"><div className="br-paper-top"><span>ar<span>χ</span>iv</span><span>Computer Science</span></div><div className="br-paper-search"><Search size={15}/><input aria-label="示例网页搜索" value={search} disabled={!canOperate} onChange={e => setSearch(e.target.value)} placeholder="Search papers…"/><button disabled={!canOperate || !search.trim()} onClick={() => setNotice(`示例页面已接收检索词“${search}”；此原型不发起真实搜索。`)}>搜索</button></div><div className="br-paper-body"><p className="br-breadcrumb">Computer Science <ChevronRight size={11}/> Computation and Language</p><div className="br-paper-meta">arXiv:1706.03762 <span>[cs.CL]</span></div><h2>Attention Is All You Need</h2><p className="br-authors">Ashish Vaswani, Noam Shazeer, Niki Parmar,<br/>Jakob Uszkoreit, Llion Jones, Aidan N. Gomez,<br/>Lukasz Kaiser, Illia Polosukhin</p><p className="br-version">Submitted 12 Jun 2017 · Revised 2 Aug 2023 (v7)</p><div className="br-article-tabs">{["摘要", "全文", "版本记录"].map(t => <button key={t} className={articleTab === t ? "selected" : ""} disabled={!canOperate} onClick={() => setArticleTab(t)}>{t}</button>)}</div>{articleTab === "摘要" ? <><h3>Abstract</h3><p className="br-abstract">The dominant sequence transduction models are based on complex recurrent or convolutional neural networks in an encoder-decoder configuration. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.</p><div className={`br-highlight ${phase === "running" && step === 0 ? "scanning" : ""}`}><span><FileText size={15}/>研究线索</span><p>Transformer · Self-attention · Sequence modeling</p><small>可整理为当前研究项目的文献材料</small></div></> : articleTab === "全文" ? <div className="br-fulltext"><FileText size={28}/><h3>Attention Is All You Need.pdf</h3><p>15 pages · v7 · arXiv</p><a href="https://arxiv.org/pdf/1706.03762" target="_blank" rel="noreferrer">打开真实 PDF <ExternalLink size={14}/></a></div> : <div className="br-history"><p><strong>v7</strong> 2 Aug 2023 <span>当前版本</span></p><p><strong>v6</strong> 24 Jul 2023</p><p><strong>v1</strong> 12 Jun 2017</p></div>}<div className="br-paper-links"><button disabled={!canOperate} onClick={() => setArticleTab("全文")}><FileText size={15}/>View PDF<ArrowUpRight size={14}/></button>{selected.includes("code") && <button disabled={!canOperate} onClick={() => {openBrowser(); setActivePage("code");}}><Link2 size={15}/>Code<ArrowUpRight size={14}/></button>}</div></div></div>}
        </div><div className="br-browser-bottom"><span><ShieldCheck size={13}/>{permission === "read" ? "Agent 仅阅读" : "Agent 可阅读与操作"} · 限所选网页</span><button onClick={() => setShowSources(v => !v)}>来源记录<ChevronDown size={13}/></button></div>{showSources && <div className="br-sources"><strong>本轮所选来源 · 演示</strong>{selected.map(id => <p key={id}>{pages.find(p => p.id === id)!.url}</p>)}<small>此列表记录页面范围，不代表发生了真实网络访问。</small></div>}
      </section>
      <nav className="aw-tool-rail" aria-label="工作台工具">{workbenchTools.filter(tool => memoryEnabled || tool.id !== 'memory').map(({id,label,icon:Icon})=><button key={id} aria-label={id === 'memory' ? t('agentPreferences.title') : label} title={id === 'memory' ? t('agentPreferences.title') : label} aria-pressed={workbench === id} onClick={()=>{setWorkbench(id);setPanelOpen(true);if(caseItem || id === 'files') setActiveDocument(id === 'plan' ? 'plan' : undefined);}}><Icon size={22}/>{id === "browser" && busy && <i/>}</button>)}</nav>
      </section>}
    </div>
    {editable && <ResumeDialog context={context} input={inputRef} onResume={send}/>}
    {notice && <div className="br-toast" role="status"><CheckCircle2 size={16}/>{notice}</div>}
    {picker && <div className="br-overlay" onClick={() => setPicker(false)}><div ref={pickerRef} role="dialog" aria-modal="true" aria-labelledby="br-picker-title" className="br-dialog" onClick={e => e.stopPropagation()}><div className="br-dialog-title"><div><h2 id="br-picker-title">新建 Agent 标签页</h2><p>选择研究起点，在客户端标签栏打开页面供 Agent 操作。</p></div><button className="br-icon" onClick={() => setPicker(false)} aria-label="关闭网页选择"><X size={18}/></button></div><div className="br-picker-search"><Search size={16}/><input aria-label="搜索研究页面" placeholder="搜索标题或网站" value={pickerSearch} onChange={e => setPickerSearch(e.target.value)}/></div><p className="br-eyebrow">可打开的研究页面 · 演示</p>{pages.filter(p => `${p.title} ${p.domain}`.toLowerCase().includes(pickerSearch.toLowerCase())).map(p => <label className="br-picker-item" key={p.id}><input type="checkbox" disabled={p.id === "paper"} checked={draftSelected.includes(p.id)} onChange={() => setDraftSelected(ids => ids.includes(p.id) ? ids.filter(id => id !== p.id) : [...ids, p.id])}/><span className={`br-favicon ${p.id}`}>{p.id === "paper" ? "a" : p.id === "code" ? "⌘" : "W"}</span><span><strong>{p.title}</strong><small>{p.domain}</small></span><em>{p.id === "paper" ? "研究起点" : p.tag}</em></label>)}{!pages.some(p => `${p.title} ${p.domain}`.toLowerCase().includes(pickerSearch.toLowerCase())) && <p className="br-muted">没有匹配的网页，请换个关键词。</p>}<div className="br-picker-foot"><span>{draftSelected.length ? `已选择 ${draftSelected.length} 个网页` : "至少选择一个网页"}</span><button className="br-primary" disabled={!draftSelected.length} onClick={confirmPages}>创建标签页并加入任务</button></div></div></div>}
    {saveDialog && <div className="br-overlay" onClick={() => setSaveDialog(false)}><div ref={saveRef} className="br-dialog" role="dialog" aria-modal="true" aria-labelledby="br-save-title" onClick={e => e.stopPropagation()}><div className="br-dialog-title"><div><h2 id="br-save-title">确认保存研究材料</h2><p>检查内容与目标项目，再完成保存。</p></div><button className="br-icon" aria-label="关闭保存确认" onClick={() => setSaveDialog(false)}><X size={18}/></button></div><div className="br-save-preview"><FileText size={20}/><div><strong>Attention Is All You Need</strong><p>论文元数据、PDF 链接{selected.includes("code") ? "、代码链接" : ""}</p><small>保留来源 URL 与论文版本</small></div></div><label className="br-project-label">保存到项目<select value={project} onChange={e => setProject(e.target.value)}>{projectContext && <option>{projectContext.title}</option>}<option>Transformer 文献调研</option><option>Default Project</option></select></label><p className="br-local-note">这是原型本地记录，不会写入真实 Wispaper 项目。</p><div className="br-picker-foot"><button onClick={() => setSaveDialog(false)}>取消</button><button className="br-primary" onClick={save}><FolderOpen size={15}/>确认保存</button></div></div></div>}
  </div></div>;
}
function AgentAttachment({file}: {file:File}) {
  const [url,setUrl] = useState('');
  useEffect(() => { const url=URL.createObjectURL(file); setUrl(url); return ()=>URL.revokeObjectURL(url); },[file]);
  return url ? <a className="feature-agent-attachment" href={url} download={file.name}><FileText size={15}/>{file.name}</a> : null;
}

function Sparkle() { return <Plus size={12}/>; }
