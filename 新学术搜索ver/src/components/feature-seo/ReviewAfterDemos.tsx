import React from 'react';
import { Check, FileText, FolderOpen, MessageSquare } from 'lucide-react';
import type { LitV4 } from './landingContent';
import { EvidenceThumbnail, MechanismArt } from './MarineCloudIllustrations';

type After = LitV4['after'];
const fileKinds = ['review', 'citations', 'evidence'] as const;

export function FrameworkDemo({ figure }: { figure: After['figure'] }) {
  return <div className="l4-demo l4-mechanism">
    <div className="l4-demo-bar"><MessageSquare aria-hidden="true"/>{figure.window}</div>
    <div className="l4-mechanism-body">
      <div className="l4-demo-dialog">
        <div className="l4-dialog-lines" aria-hidden="true"><i/><i/></div>
        <p className="l4-demo-ask">{figure.ask}</p>
      </div>
      <div className="l4-mechanism-plot">
        <MechanismArt/>
        <ol className="l4-mechanism-labels">{figure.stages.map(stage => <li key={stage}>{stage}</li>)}</ol>
      </div>
      <div className="l4-demo-file"><FileText aria-hidden="true"/>{figure.file}<span>SVG</span></div>
    </div>
  </div>;
}

function DocumentThumbnail({ kind }: { kind: typeof fileKinds[number] }) {
  return <svg className="l4-file-sheet" viewBox="0 0 160 172" aria-hidden="true">
    <g fill="white" stroke="#ced5dd" strokeWidth="1.35" strokeLinejoin="round">
      <path d="M6 1H136L159 24V165Q159 171 153 171H7Q1 171 1 165V7Q1 1 6 1Z"/>
      <path d="M136 1V20Q136 24 140 24H159" fill="none"/>
    </g>
    {kind === 'review' && <>
      <rect x="20" y="27" width="98" height="13" rx="3" fill="#abceba"/>
      <g fill="none" stroke="#e5e8eb" strokeWidth="5.6" strokeLinecap="round">
        <path d="M23 55H138M23 68H138M23 81H117M23 94H85M23 113H138M23 126H138M23 139H117M23 152H86"/>
      </g>
    </>}
    {kind === 'citations' && <>
      <path d="M20 45L25 50L34 40M20 91L25 96L34 86" fill="none" stroke="#92bfa8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M45 41H136M45 56H112M45 87H136M45 102H112M21 133H136M21 146H110" fill="none" stroke="#e5e8eb" strokeWidth="5.6" strokeLinecap="round"/>
    </>}
    {kind === 'evidence' && <>
      <rect x="18" y="30" width="48" height="4.5" rx="2.25" fill="#c4d8eb"/>
      <EvidenceThumbnail/>
      <path d="M20 123H126M20 134H97" fill="none" stroke="#e1e6e9" strokeWidth="4" strokeLinecap="round"/>
    </>}
  </svg>;
}

export function ProjectDemo({ project }: { project: After['project'] }) {
  return <div className="l4-demo l4-project">
    <div className="l4-demo-bar"><FolderOpen aria-hidden="true"/>{project.window}<span className="l4-project-slash">/</span><strong>{project.name}</strong></div>
    <div className="l4-project-workspace">
      <div className="l4-project-side">
        <ul>{project.chats.map((chat, i) => <li key={chat} data-current={i === 1 || undefined}><MessageSquare aria-hidden="true"/>{chat}</li>)}</ul>
        <div className="l4-sidebar-lines" aria-hidden="true"><i/><i/></div>
      </div>
      <div className="l4-project-conversation">
        <p className="l4-demo-ask">{project.ask}</p>
        <p className="l4-project-status"><Check aria-hidden="true"/>{project.reading}</p>
        <ul className="l4-project-files">{fileKinds.map((kind, i) => <li key={kind}>
          <DocumentThumbnail kind={kind}/><span>{project.files[i]}</span>
        </li>)}</ul>
      </div>
    </div>
  </div>;
}
