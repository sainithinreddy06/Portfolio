import React, { useEffect, useId, useRef } from 'react';
import type { ArchitectureDiagramNode } from '../../content/types';

const positions = [[150,127],[480,127],[810,127],[810,304],[480,304],[150,304]] as const;
const sceneNames: Record<string,string> = {pravaah:'COMPLIANCE PROCESSING CENTRE',tapas:'THERMAL INTELLIGENCE CITY',surestep:'TERRAIN INTELLIGENCE LAB',traffiq:'TRAFFIC OPERATIONS CENTRE',vidyavistaar:'DIGITAL LEARNING STUDIO'};
type ObjectKind = 'screen'|'paper'|'chip'|'database'|'server'|'map'|'chart'|'cloud';
function objectKind(label:string):ObjectKind {
  if (/cloud|offline|sync/i.test(label)) return 'cloud';
  if (/ledger|database|mongodb/i.test(label)) return 'database';
  if (/geospatial|maplibre|gps|place discovery/i.test(label)) return 'map';
  if (/policy|audit|advisories/i.test(label)) return 'paper';
  if (/recharts|visualizer/i.test(label)) return 'chart';
  if (/service|backend|fastapi/i.test(label)) return 'server';
  if (/portal|client|application|component layer/i.test(label)) return 'screen';
  return 'chip';
}

function Machine({ kind }: {kind:ObjectKind}) {
  return <g stroke="var(--scene-edge)" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-65 0L0 -32L65 0V9L0 41L-65 9Z" fill="var(--scene-side)"/>
    <path d="M-65 0L0 -32L65 0L0 32Z" fill="var(--scene-top)"/>
    <path d="M-52 0L0 -25L52 0L0 25Z" fill="none" opacity=".5"/>
    {kind==='screen' || kind==='chart' || kind==='map' ? <>
      <path d="M-9 -5V-21H9V-5L22 2L0 13L-22 2Z" fill="var(--scene-side)"/>
      <path d="M-42 -66L40 -51V-15L-42 -30Z" fill="var(--scene-side)"/>
      <path d="M-42 -66L-36 -71L46 -56L40 -51Z" fill="var(--scene-top)"/>
      <path d="M40 -51L46 -56V-20L40 -15Z" fill="var(--scene-shadow)"/>
      <path d="M-36 -60L34 -47V-23L-36 -36Z" fill="var(--scene-display)"/>
      {kind==='map'?<g fill="none" stroke="var(--flow-accent)"><path d="M-32 -49L-16 -42L0 -49L17 -36L29 -40M-25 -42L-9 -55M9 -44L1 -30"/><circle cx="0" cy="-43" r="3" fill="var(--flow-accent)"/></g>:kind==='chart'?<g stroke="var(--flow-accent)" strokeWidth="3"><path d="M-25 -39v-9m12 12v-15m12 18v-9m12 12v-16m12 18v-11"/></g>:<g stroke="var(--flow-accent)" opacity=".9"><path d="M-28 -52L17 -44M-28 -45L7 -38M-28 -38L25 -28"/><path d="M24 -40l4 1"/></g>}
      <path d="M-26 6L16 13L30 6L-12 -2Z" fill="var(--scene-top)"/>
    </>:kind==='database'?<>
      <path d="M-29 -49V-3C-29 15 29 15 29 -3V-49Z" fill="var(--scene-side)"/>
      <ellipse cx="0" cy="-49" rx="29" ry="14" fill="var(--scene-top)"/>
      <path d="M-29 -34C-29 -16 29 -16 29 -34M-29 -18C-29 0 29 0 29 -18" fill="none"/>
      {[-30,-14,2].map(y=><circle className="scene-status-light" key={y} cx="19" cy={y} r="2.4" fill="var(--flow-accent)" stroke="none"/>)}
    </>:kind==='server'?<>
      <path d="M-29 -62L2 -77L36 -60V-5L5 11L-29 -6Z" fill="var(--scene-side)"/>
      <path d="M-29 -62L2 -77L36 -60L5 -45Z" fill="var(--scene-top)"/>
      <path d="M5 -45L36 -60V-5L5 11Z" fill="var(--scene-shadow)"/>
      {[-52,-36,-20].map(y=><g key={y}><path d={`M-24 ${y}L0 ${y+12}V${y+20}L-24 ${y+8}Z`} fill="var(--scene-display)"/><circle className="scene-status-light" cx="-18" cy={y+5} r="2" stroke="none" fill="var(--flow-accent)"/></g>)}
    </>:kind==='paper'?<>
      {[0,1,2].map(i=><g key={i} transform={`translate(${i*3-3} ${-i*6})`}><path d="M-31 -30L2 -46L35 -29V-5L2 11L-31 -6Z" fill="var(--scene-side)"/><path d="M-31 -30L2 -46L35 -29L2 -13Z" fill="var(--scene-top)"/><path d="M-15 -30L2 -38L18 -30M-9 -24L9 -33" fill="none"/></g>)}
      <path d="M2 -13L10 -8L26 -16" stroke="var(--flow-accent)" strokeWidth="2.5" fill="none"/>
    </>:kind==='cloud'?<>
      <path d="M-27 -23Q-48 -33 -32 -47Q-25 -55 -13 -50Q-7 -76 14 -63Q28 -58 29 -46Q48 -43 37 -25Q32 -18 20 -18L-16 -18Z" fill="var(--scene-top)"/>
      <path d="M0 -18V8M-18 -7L0 8L18 -7" stroke="var(--flow-accent)" strokeWidth="2" fill="none"/>
    </>:<>
      <path d="M-35 -26L0 -43L35 -26V-5L0 12L-35 -5Z" fill="var(--scene-side)"/>
      <path d="M-35 -26L0 -43L35 -26L0 -9Z" fill="var(--scene-top)"/>
      <path d="M-19 -26L0 -35L19 -26L0 -17Z" fill="var(--scene-display)"/>
      <path d="M-8 -26L0 -30L8 -26L0 -22Z" fill="var(--flow-accent)"/>
      {[-24,-12,0,12,24].map(x=><path key={x} d={`M${x} ${-26+Math.abs(x)*.48}v15`} stroke="var(--flow-accent)" opacity=".7"/>)}
      <path className="scene-processing-trace" d="M-48 0L0 24L48 0" stroke="var(--flow-accent)" strokeWidth="2.2" strokeDasharray="8 12" fill="none"/>
    </>}
  </g>;
}

function Environment({projectId}:{projectId:string}) {
  return <g className="architecture-environment" fill="none" stroke="var(--flow-accent)" strokeWidth="1.15" opacity=".19">
    {projectId==='tapas'?<>
      {[0,1,2,3,4,5,6,7].map(i=><g key={i} transform={`translate(${75+i*116} 59)`}><path d={`M-20 0V${-14-i%3*8}L0 ${-24-i%3*8}L20 ${-14-i%3*8}V0L0 10Z`}/><path d={`M0 ${-24-i%3*8}V10`}/></g>)}
      {[55,85,115].map(r=><ellipse key={r} cx="480" cy="204" rx={r*2.2} ry={r*.48}/>)}
    </>:projectId==='surestep'?<>
      <path d="M20 88L128 18L215 79L318 13L410 73L515 22L625 76L755 14L940 92"/>
      {[0,1,2,3].map(i=><path key={i} d={`M15 ${350+i*12}Q150 ${293+i*12} 270 ${350+i*12}T550 ${350+i*12}T945 ${350+i*12}`}/>)}
    </>:projectId==='traffiq'?<>
      {[22,49,390,416].map(y=><path key={y} d={`M20 ${y}H940`} strokeDasharray="14 9"/>)}
      {[310,645].map(x=><path key={x} d={`M${x} 10V428`} strokeDasharray="14 9"/>)}
    </>:projectId==='vidyavistaar'?<>
      {[0,1,2,3,4,5].map(i=><path key={i} d={`M${45+i*174} 45l34 -16 34 16v18l-34 -14 -34 14Z`}/>)}
      <path d="M20 410H940M55 398H905" strokeDasharray="8 10"/>
    </>:<>
      {[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${35+i*125} 38h65v26h-24v15h-41Z`}/>)}
      <path d="M20 393H940M20 402H940" strokeDasharray="5 8"/>
    </>}
  </g>;
}

export function ArchitectureScene({projectId,nodes,activeIndex,transferring,running,onSelect}:{projectId:string;nodes:ArchitectureDiagramNode[];activeIndex:number;transferring:boolean;running:boolean;onSelect:(index:number)=>void}) {
  const sceneId=useId();
  const svg=useRef<SVGSVGElement>(null);
  const start=Math.floor(activeIndex/6)*6;
  const localNodes=nodes.slice(start,start+6);
  const localActive=activeIndex-start;
  const route=(i:number)=>{const [x,y]=positions[i];const [nx,ny]=positions[i+1];return i===2?`M${x} ${y+38}V${ny-33}`:`M${x+(nx>x?65:-65)} ${y}H${nx+(nx>x?-65:65)}`;};
  useEffect(()=>{
    const element=svg.current;
    if(!element)return;
    if(running)element.unpauseAnimations?.();else element.pauseAnimations?.();
  },[running,start]);
  return <div className="architecture-film" data-film-running={running} aria-label="Animated system illustration">
    <div className="architecture-film-top"><span>{sceneNames[projectId]||'SYSTEM WORKFLOW'}</span><span>{String(activeIndex+1).padStart(2,'0')} / {String(nodes.length).padStart(2,'0')}</span></div>
    <div className="architecture-film-viewport">
      <svg ref={svg} viewBox="0 0 960 420" className="architecture-film-svg" aria-hidden="true" focusable="false">
        <defs><pattern id={sceneId+'-grid'} width="48" height="24" patternUnits="userSpaceOnUse"><path d="M0 12L24 0L48 12L24 24Z" fill="none" stroke="var(--scene-edge)" opacity=".12"/></pattern></defs>
        <rect width="960" height="420" fill={'url(#'+sceneId+'-grid)'}/>
        <Environment projectId={projectId}/>
        {localNodes.slice(0,-1).map((node,i)=><g key={node.id} className="scene-track" data-traversed={i<localActive||i===localActive&&transferring}>
          <path d={route(i)} stroke="var(--scene-edge)" strokeWidth="12" strokeLinecap="round" fill="none" opacity=".2"/>
          <path d={route(i)} stroke="var(--scene-top)" strokeWidth="8" strokeLinecap="round" fill="none"/>
          <path d={route(i)} stroke="var(--flow-accent)" strokeWidth="1.5" strokeDasharray="6 6" fill="none"/>
          {i===localActive&&transferring&&running&&[0,1,2].map(j=><g key={j} className="scene-packet"><path d="M-8 0L0 -4L8 0V5L0 9L-8 5Z" fill="var(--scene-side)" stroke="var(--flow-accent)"/><path d="M-8 0L0 -4L8 0L0 4Z" fill="var(--flow-accent)"/><animateMotion path={route(i)} dur="1s" begin="indefinite" fill="freeze" ref={element => { (element as SVGAnimationElement | null)?.beginElementAt?.(j*.16); }}/></g>)}
        </g>)}
        {localNodes.map((node,i)=>{const [x,y]=positions[i];return <g key={node.id} transform={`translate(${x} ${y})`} data-active={i===localActive} className="scene-station">
          <ellipse cx="0" cy="13" rx="77" ry="32" fill="var(--scene-shadow)" opacity=".27"/>
          {i===localActive&&<ellipse className="scene-active-ring" cx="0" cy="1" rx="79" ry="39" fill="none" stroke="var(--flow-accent)" strokeWidth="1.8" strokeDasharray="7 5"/>}
          <g className="scene-object"><Machine kind={objectKind(node.label)}/></g>
          <circle cy="48" r="9" fill={i===localActive?'var(--flow-accent)':'var(--scene-side)'} stroke="var(--scene-edge)"/>
          <text y="51.5" textAnchor="middle" className="scene-station-number" fill={i===localActive?'var(--bg-primary)':'var(--text-primary)'}>{start+i+1}</text>
          <text y="70" textAnchor="middle" className="scene-station-label">{node.label.length>32?node.label.slice(0,29)+'…':node.label}</text>
        </g>})}
      </svg>
      {localNodes.map((node,i)=>{const [x,y]=positions[i];return <button type="button" key={node.id} className="architecture-film-hotspot" style={{left:x/960*100+'%',top:(y-19)/420*100+'%'}} onClick={()=>onSelect(start+i)} aria-label={'Inspect '+node.label} aria-pressed={start+i===activeIndex}/>})}
    </div>
    <div className="architecture-film-caption"><span>{transferring?'DATA IN TRANSIT':running?'PROCESSING STAGE':'STAGE SELECTED'}</span><strong>{nodes[activeIndex]?.label}</strong><span>{running?'AUTO PLAY':'PAUSED'}</span></div>
  </div>;
}
