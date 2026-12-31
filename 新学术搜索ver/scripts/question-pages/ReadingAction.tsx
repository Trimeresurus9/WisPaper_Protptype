import React from 'react';
import type { QuestionPage } from '../../src/components/questions/routes';

// Three papers connected at the passages the reader is comparing.
function Citations() {
  return <svg className="reading-papers" viewBox="0 0 280 96" fill="none" aria-hidden="true">
    <g stroke="#a8c7ff" strokeWidth=".9">
      <path d="M-16 79C36 79 46 59 64 48S115 2 171 4 239 35 290 14M-15 89C64 70 69 32 104 26S208 79 295 45" strokeDasharray="2 4"/>
      <path d="M-20 67C50 66 81 11 137 11S220 65 306 61M-15 66C47 73 59 100 117 83S202 27 289 60"/>
    </g>
    <g transform="rotate(-13 62 55)">
      <rect x="42" y="31" width="41" height="52" rx="3" fill="#cadaff"/>
      <rect x="39" y="28" width="41" height="52" rx="3" fill="white" stroke="#91b6ff"/>
      <path d="M45 36h18m-18 7h29m-29 4h23m-23 4h28m-28 14h29m-29 4h23" stroke="#8fb0f6" strokeWidth="1.6"/>
      <path d="M45 58h26" stroke="#80e6eb" strokeWidth="6"/><path d="M45 58h23" stroke="#145fbc" strokeWidth="1.5"/>
    </g>
    <g transform="rotate(10 211 47)">
      <rect x="194" y="20" width="46" height="58" rx="3" fill="#b2ccff"/>
      <rect x="191" y="17" width="46" height="58" rx="3" fill="white" stroke="#82a9fd"/>
      <path d="M197 26h22" stroke="#3c71ec" strokeWidth="2.6"/>
      <path d="M197 33h34m-34 4h28m-28 4h34m-34 4h30m-30 13h34m-34 4h32m-32 4h17" stroke="#95b4f5" strokeWidth="1.7"/>
      <path d="M198 51h31" stroke="#7be4ec" strokeWidth="6"/><path d="M199 51h28" stroke="#1762c4" strokeWidth="1.5"/>
    </g>
    <g transform="rotate(-5 137 46)">
      <rect x="114" y="13" width="57" height="73" rx="4" fill="#adcaff"/>
      <rect x="110" y="9" width="57" height="73" rx="4" fill="#2862ec" stroke="#1856e8"/>
      <path d="M118 21h30m-30 6h21" stroke="white" strokeWidth="3"/>
      <path d="M118 36h41m-41 5h35m-35 5h39m-39 16h41m-41 5h37m-37 5h23" stroke="#a9caff" strokeWidth="2"/>
      <path d="M117 54h42" stroke="#8ffbf5" strokeWidth="8"/>
      <path d="M120 54h34" stroke="#124bb6" strokeWidth="1.8"/>
    </g>
    <g stroke="#1052e7" strokeWidth="1.8" strokeLinecap="round">
      <path className="reading-thread" pathLength="1" d="M-3 20C12 20 7 56 31 56H71C99 56 81 16 99 16S95 56 118 56M159 52C183 52 167 86 186 86S175 48 197 48M230 54C260 54 258 83 284 83"/>
      {[ [31,56], [71,56], [99,16], [118,56], [159,52], [186,86], [197,48], [230,54] ].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="3.3" fill="white"/>)}
    </g>
  </svg>;
}

export function ReadingAction({ locale, section }: QuestionPage) {
  const zh = locale === 'zh';
  return <a data-agent-card={section} href="/app/agent">
    <Citations/>
    <span className="reading-heading">{zh ? '找相关论文，核对关键结论' : 'Find related papers and check the evidence'}</span>
    <span className="reading-action">
      {zh ? '用 WisPaper Agent 探索' : 'Explore with WisPaper Agent'}
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 9h14M10 3l6 6-6 6"/>
      </svg>
    </span>
  </a>;
}
