import React, { useId } from 'react';

// All four panels share the same drawing scale. The file thumbnail reuses the
// two central panels so the evidence figure is recognisable in the next chat.
const cloud = 'M27 99C14 100 7 94 7 85C7 76 13 69 23 68C24 57 34 50 46 51C50 41 59 36 68 39C75 27 92 23 105 29C112 32 116 37 119 44C130 44 138 52 139 63C150 66 155 76 151 85C147 95 137 98 126 96C117 102 104 103 93 98C83 104 70 104 59 100C47 106 35 105 27 99Z';
const droplets = [
  [24,84,1.6], [32,91,1.3], [36,76,1.6], [44,86,2.1], [50,96,1.4],
  [45,65,1.4], [54,74,2], [60,83,2.1], [64,94,1.6], [62,57,1.6],
  [69,68,1.9], [76,81,2.4], [82,65,1.5], [78,52,1.6], [90,71,2.1],
  [89,87,1.6], [95,57,1.5], [95,44,1.4], [102,94,1.6], [106,78,2.1],
  [109,64,1.9], [116,86,1.7], [119,56,1.3], [123,72,1.6], [135,82,1.4],
];
const salt = [
  [35,114,2.1],[48,116,1.5],[25,104,1.4],[44,98,3.1],[61,108,3.5],[77,102,1.3],
  [65,92,1.9],[40,82,1.6],[53,82,1.4],[66,74,2.5],[80,84,3.4],[94,75,1.5],
  [51,67,1.5],[65,59,1.7],[81,67,1.4],[91,57,1.2],[101,60,1.2],[30,59,.8],
  [49,54,.8],[60,48,.9],[72,43,1.4],[79,54,1.1],[91,44,.9],[102,46,1.3],
  [113,48,.8],[48,39,1.1],[68,31,.9],[83,36,1.1],[95,30,1.1],[106,25,.8],
  [116,32,.65],[82,24,.8],[93,19,.75],[111,15,.75],
];

function Pigments({ id }: { id: string }) {
  return <defs>
    <linearGradient id={id + '-sky'} x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset=".24" stopColor="#fff"/><stop offset=".72" stopColor="#f4faff"/><stop offset="1" stopColor="#dbeeff"/>
    </linearGradient>
    <linearGradient id={id + '-edge'} x2="0" y2="1">
      <stop stopColor="#364e6c"/><stop offset=".6" stopColor="#486586"/><stop offset="1" stopColor="#96b7d6" stopOpacity=".1"/>
    </linearGradient>
    <radialGradient id={id + '-wash'}>
      <stop stopColor="#acd5f8" stopOpacity=".6"/><stop offset="1" stopColor="#d1e9ff" stopOpacity="0"/>
    </radialGradient>
    <radialGradient id={id + '-drop'} cx=".34" cy=".26" r=".82">
      <stop stopColor="#f5fcff"/><stop offset=".45" stopColor="#b6dcff"/><stop offset="1" stopColor="#70aff4"/>
    </radialGradient>
    <linearGradient id={id + '-sea'}>
      <stop stopColor="#91bff0" stopOpacity="0"/><stop offset=".14" stopColor="#4389ce"/>
      <stop offset=".76" stopColor="#599ee1"/><stop offset="1" stopColor="#9ecbfa" stopOpacity="0"/>
    </linearGradient>
    <linearGradient id={id + '-swell'} x2="0" y2="1">
      <stop stopColor="#a1c9ed"/><stop offset=".6" stopColor="#dfedfc"/><stop offset="1" stopColor="white"/>
    </linearGradient>
    <clipPath id={id + '-cloud'}><path d={cloud}/></clipPath>
  </defs>;
}

function Beads({ id, points }: { id: string; points: number[][] }) {
  return <g fill={`url(#${id}-drop)`} stroke="#599ee7" strokeWidth=".65">
    {points.map(([x,y,r]) => <circle key={x + ':' + y} cx={x} cy={y} r={r}/>)}
  </g>;
}

function Cloud({ id, wet = false }: { id: string; wet?: boolean }) {
  return <g>
    <path d={cloud} fill={`url(#${id}-sky)`}/>
    <g clipPath={`url(#${id}-cloud)`} fill={`url(#${id}-wash)`}>
      <ellipse cx="45" cy="87" rx="31" ry="13"/><ellipse cx="75" cy="78" rx="27" ry="12"/>
      <ellipse cx="99" cy="90" rx="33" ry="14"/><ellipse cx="128" cy="72" rx="22" ry="11"/>
    </g>
    <path d={cloud} fill="none" stroke={`url(#${id}-edge)`} strokeWidth="1.15"/>
    {wet && <Beads id={id} points={droplets}/>}
  </g>;
}

function Aerosol({ id }: { id: string }) {
  return <g>
    <Beads id={id} points={salt}/>
    <path d="M2 128Q13 121 24 124T47 125T70 125T93 125T116 125T140 124T154 124Q144 125 136 130Q122 136 108 132T82 132T54 132T26 131T2 128Z" fill={`url(#${id}-swell)`}/>
    <g stroke={`url(#${id}-sea)`} fill="none">
      <path d="M1 127Q13 121 24 124T47 125T70 125T93 125T116 125T140 124T154 124" strokeWidth="1.1"/>
      <path d="M10 133Q20 131 28 133T46 134T64 134M80 133Q92 131 102 134T124 134T145 132" strokeWidth=".75"/>
    </g>
  </g>;
}

function Reflection({ id }: { id: string }) {
  return <g>
    <g transform="translate(4 17) scale(.95 .86)"><Cloud id={id} wet/></g>
    <g stroke="#344c69" fill="none" strokeLinecap="round" strokeWidth="1.35">
      <circle cx="15" cy="17" r="8.4"/>
      <path d="M15 0V4M15 30V34M-2 17H2M28 17H32M3 5L6 8M24 26L27 29M3 29L6 26M24 8L27 5"/>
      <path d="M32 33L68 73M67 66L68 73L61 70" stroke="white" strokeWidth="4.2"/>
      <path d="M32 33L68 73M67 66L68 73L61 70"/>
      <path d="M86 72L120 23M113 26L120 23L119 31" stroke="white" strokeWidth="4.2"/>
      <path d="M86 72L120 23M113 26L120 23L119 31" stroke="#387dc7"/>
    </g>
  </g>;
}

function Adjustments({ id }: { id: string }) {
  return <g>
    <g transform="translate(52 11) scale(.72 .71)"><Cloud id={id}/></g>
    <g transform="translate(-3 25) scale(.86 .81)"><Cloud id={id}/></g>
    <path d="M28 111C53 116 68 109 85 100S117 86 139 90M132 85L140 90L131 93"
      fill="none" stroke="#336daf" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"/>
  </g>;
}

function FlowArrow({ x, y }: { x: number; y: number }) {
  return <path transform={`translate(${x} ${y})`} d="M-9 0H9M5 -4L9 0L5 4" fill="none" stroke="#8496aa" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>;
}

export function MechanismArt() {
  const id = useId();
  return <svg viewBox="0 0 680 138" aria-hidden="true">
    <Pigments id={id}/>
    <g transform="translate(5 0)"><Aerosol id={id}/></g><FlowArrow x={170} y={82}/>
    <g transform="translate(183 12) scale(.90 1)"><Cloud id={id} wet/></g><FlowArrow x={340} y={82}/>
    <g transform="translate(352 2) scale(.93 1)"><Reflection id={id}/></g><FlowArrow x={510} y={82}/>
    <g transform="translate(524 1) scale(.95 1)"><Adjustments id={id}/></g>
  </svg>;
}

export function EvidenceThumbnail() {
  const id = useId();
  return <svg x="15" y="48" width="130" height="63" viewBox="0 0 334 127" aria-hidden="true">
    <Pigments id={id}/>
    <g transform="translate(0 13)"><Cloud id={id} wet/></g>
    <FlowArrow x={165} y={85}/>
    <g transform="translate(180 3)"><Reflection id={id}/></g>
  </svg>;
}
