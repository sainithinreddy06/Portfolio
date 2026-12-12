import React from 'react';
import type { ArchitectureDiagramNode } from '../../content/types';
import type { ProcessAction, ProcessVisual } from './architectureSimulation';

const rows=[0,1,2,3,4];
function DocumentArt({x=0,y=0}:{x?:number;y?:number}) {
  return <g transform={`translate(${x} ${y})`}><path d="M-52 -67H30L52 -45V67H-52Z" className="process-panel"/><path d="M30 -67V-45H52" className="process-line"/>{rows.map(i=><path key={i} d={`M-34 ${-30+i*17}h${i%2===0?67:48}`} className="process-line process-row" style={{'--beat':i*.12+'s'} as React.CSSProperties}/>)}</g>;
}
function CheckRows({x=0}:{x?:number}) {
  return <g transform={`translate(${x} 0)`}><rect x="-60" y="-66" width="120" height="132" rx="5" className="process-panel"/>{[0,1,2,3].map(i=><g key={i} className="process-reveal" style={{'--beat':i*.18+'s'} as React.CSSProperties}><rect x="-43" y={-44+i*27} width="15" height="15" rx="2" className="process-line"/><path d={`M-40 ${-37+i*27}l4 4 7 -8`} className="process-accent"/><path d={`M-17 ${-37+i*27}h57`} className="process-line"/></g>)}</g>;
}
function MotionArt({visual}:{visual:ProcessVisual}) {
  switch(visual){
    case 'read': case 'scan': return <>
      <DocumentArt x={-55}/><g transform="translate(70 0)"><rect x="-47" y="-57" width="94" height="114" rx="4" className="process-panel"/>
      {rows.map(i=><g key={i} className="process-reveal" style={{'--beat':i*.14+'s'} as React.CSSProperties}><rect x="-32" y={-40+i*17} width="10" height="7" className="process-mark"/><path d={`M-12 ${-36+i*17}h43`} className="process-line"/></g>)}</g>
      <path d="M-3 0H21" className="process-accent process-dash"/><g className="process-scan"><rect x="-104" y="-58" width="98" height="13" fill="var(--flow-accent)" opacity=".15"/><path d="M-104 -46H-6" className="process-accent"/></g>
    </>;
    case 'match': return <>
      <DocumentArt x={-94}/><CheckRows x={94}/>
      {[0,1,2,3].map(i=><path key={i} d={`M-42 ${-30+i*17}C-10 ${-30+i*17} 9 ${-37+i*27} 34 ${-37+i*27}`} className="process-accent process-dash" style={{'--beat':i*.1+'s'} as React.CSSProperties}/>)}
      <circle r="17" className="process-panel"/><path d="M-8 0l5 5 11-11" className="process-accent process-reveal"/>
    </>;
    case 'compute': return <>
      {[[-130,-44],[-130,0],[-130,44]].map(([x,y],i)=><g key={i}><rect x={x-14} y={y-9} width="28" height="18" rx="3" className="process-panel"/><path d={`M${x+14} ${y}L-43 0M43 0L116 ${y}`} className="process-accent process-dash" style={{'--beat':i*.14+'s'} as React.CSSProperties}/></g>)}
      <rect x="-43" y="-43" width="86" height="86" rx="6" className="process-panel"/><rect x="-28" y="-28" width="56" height="56" rx="4" className="process-chip"/>
      {[-18,0,18].map(n=><path key={n} d={`M${n} -54v11M${n} 43v11M-54 ${n}h11M43 ${n}h11`} className="process-accent"/>)}
      {[[-13,-13],[13,-13],[-13,13],[13,13]].map(([x,y],i)=><rect key={i} x={x-8} y={y-8} width="16" height="16" rx="2" className="process-mark process-pulse" style={{'--beat':i*.15+'s'} as React.CSSProperties}/>)}
      {[-44,0,44].map((y,i)=><g key={y} className="process-reveal" style={{'--beat':.4+i*.12+'s'} as React.CSSProperties}><rect x="116" y={y-9} width="28" height="18" rx="3" className="process-panel"/><path d={`M123 ${y}h14`} className="process-accent"/></g>)}
    </>;
    case 'map': return <>
      <path d="M-150 -68L-48 -82 50 -68 150 -82V65L50 79 -48 65 -150 79Z" className="process-panel"/>
      <path d="M-48 -82V65M50 -68V79M-150 -15L-48 -29 50 -15 150 -29M-150 32L-48 18 50 32 150 18" className="process-line" opacity=".5"/>
      {[0,1,2].map(i=><path key={i} d={`M-135 ${37-i*16}Q-85 ${-55+i*8} -25 ${10-i*6}T95 ${-22-i*6}T143 ${10+i*8}`} className="process-accent process-draw" opacity={1-i*.23} pathLength="1" style={{'--beat':i*.14+'s'} as React.CSSProperties}/>)}
      <g className="process-reveal" style={{'--beat':'.5s'} as React.CSSProperties}><circle cx="44" cy="-7" r="15" className="process-outline process-pulse"/><path d="M44 11Q22 -11 34 -24Q44 -34 54 -24Q66 -11 44 11Z" className="process-mark"/><circle cx="44" cy="-16" r="4" fill="var(--scene-display)"/></g>
    </>;
    case 'write': return <>
      <rect x="-145" y="-67" width="190" height="132" rx="5" className="process-panel"/>
      {rows.map(i=><g key={i} className="process-reveal" style={{'--beat':i*.15+'s'} as React.CSSProperties}><rect x="-132" y={-53+i*23} width="164" height="18" rx="2" className="process-chip"/><path d={`M-124 ${-44+i*23}h38m10 0h55m11 0h27`} className="process-line"/></g>)}
      <path d="M45 0H78" className="process-accent process-dash"/>
      <path d="M78 -48V36C78 53 146 53 146 36V-48Z" className="process-panel"/><ellipse cx="112" cy="-48" rx="34" ry="14" className="process-chip"/>
      {[-23,1,25].map((y,i)=><path key={y} d={`M78 ${y}C78 ${y+16} 146 ${y+16} 146 ${y}`} className="process-accent process-reveal" style={{'--beat':.3+i*.18+'s'} as React.CSSProperties}/>)}
    </>;
    case 'route': case 'sync': return <>
      <rect x="-148" y="-40" width="74" height="80" rx="4" className="process-panel"/>
      {[0,1,2].map(i=><path key={i} d={`M-136 ${-22+i*20}h50`} className="process-line"/>)}
      {visual==='sync'?<path d="M83 23Q62 5 82 -12Q91 -23 104 -17Q112 -43 132 -32Q144 -25 144 -13Q168 -6 151 16Q147 23 133 23Z" className="process-panel"/>:<g><rect x="75" y="-49" width="74" height="98" rx="4" className="process-panel"/>{[0,1,2].map(i=><g key={i}><rect x="85" y={-35+i*25} width="54" height="17" rx="2" className="process-chip"/><circle cx="130" cy={-27+i*25} r="2.5" className="process-mark process-pulse" style={{'--beat':i*.2+'s'} as React.CSSProperties}/></g>)}</g>}
      <path d="M-74 0H75" stroke="var(--scene-edge)" strokeWidth="7" opacity=".3" fill="none"/><path d="M-74 0H75" className="process-accent process-dash"/>
      {[0,1,2].map(i=><g key={i} className="process-travel" style={{'--beat':i*.16+'s'} as React.CSSProperties}><path d="M-62 -8l12 -6 12 6v11l-12 6 -12 -6Z" className="process-chip"/><path d="M-62 -8l12 6 12 -6M-50 -2v11" className="process-accent"/></g>)}
      <path d="M62 -6L74 0 62 6" className="process-accent"/>
    </>;
    case 'render': return <>
      <rect x="-145" y="-76" width="290" height="137" rx="5" className="process-panel"/><path d="M-145 -56H145" className="process-line"/><circle cx="-133" cy="-66" r="3" className="process-mark"/><circle cx="-121" cy="-66" r="3" className="process-mark"/>
      <rect x="-132" y="-44" width="91" height="91" rx="3" className="process-chip"/>{rows.map(i=><path key={i} d={`M-120 ${-29+i*14}h${i%2===0?64:47}`} className="process-line process-reveal" style={{'--beat':i*.1+'s'} as React.CSSProperties}/>)}
      <path d="M-22 36H128M-22 -35V36" className="process-line"/>
      {[24,43,30,66,48].map((h,i)=><rect key={i} x={-10+i*26} y={36-h} width="15" height={h} rx="2" className="process-mark process-bar" style={{'--beat':i*.12+'s'} as React.CSSProperties}/>)}
      <path d="M-30 76H30L17 61H-17Z" className="process-chip"/>
    </>;
    case 'generate': return <>
      <rect x="-144" y="-70" width="288" height="140" rx="5" className="process-panel"/>
      <path d="M-127 -46H-40M-127 -32H-64" className="process-line"/><path d="M-127 -17H127" className="process-line" opacity=".5"/>
      {[0,1,2,3].map(i=><path key={i} d={`M-126 ${-1+i*16}h${i===3?145:226-i%2*35}`} pathLength="1" className="process-accent process-draw" style={{'--beat':i*.2+'s'} as React.CSSProperties}/>)}
      <rect x="105" y="47" width="4" height="11" className="process-mark process-pulse"/>
    </>;
    case 'review': return <><DocumentArt x={-78}/><CheckRows x={75}/><path d="M-26 0H15" className="process-accent process-dash"/></>;
  }
}
export function ArchitectureProcess({action,stage,actionIndex,transferring,running,nextLabel}:{action:ProcessAction;stage:ArchitectureDiagramNode;actionIndex:number;transferring:boolean;running:boolean;nextLabel?:string}) {
  return <section className="architecture-process" data-process-running={running} aria-label="Illustrated stage operation">
    <div className="architecture-process-heading"><span>{stage.status.toUpperCase()} · {transferring?'TRANSFER':`OPERATION ${actionIndex+1}/3`}</span><span>SIMULATION</span></div>
    <h4>{transferring?'Passing data to '+(nextLabel||'next stage'):action.title}</h4>
    <svg className="architecture-process-art" viewBox="0 0 400 182" aria-hidden="true" focusable="false">
      <g transform="translate(200 91)"><MotionArt visual={transferring?'route':action.visual}/></g>
    </svg>
    <div className="architecture-process-io"><div><span>{transferring?'FROM':'INPUT'}</span><strong>{transferring?stage.label:action.input}</strong></div><span aria-hidden="true" className="architecture-process-arrow">→</span><div><span>{transferring?'TO':'ILLUSTRATED RESULT'}</span><strong>{transferring?nextLabel:action.output}</strong></div></div>
  </section>;
}
