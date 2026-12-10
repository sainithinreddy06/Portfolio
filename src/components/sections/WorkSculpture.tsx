import { useEffect, useRef } from 'react';
import { corePosition, makeCorePoints } from './workCoreGeometry';

const points=makeCorePoints(6400);
const drift=Array.from({length:360},(_,i)=>({phase:(i*.61803398875)%1,angle:i*2.39996323,radius:.43+(i%19)/38}));
const dayPalette=['#54686c','#778c8e','#a2a4a0','#b29b79','#e8e2d6'];
const nightPalette=['#415d69','#779ba6','#a4c5ca','#c5ac8b','#e5e8df'];

export function WorkSculpture({running}:{running:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const clock=useRef(0);
  useEffect(()=>{
    const element=canvas.current,ctx=element?.getContext('2d');
    if(!element||!ctx)return;
    let frame=0,last=0;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const draw=()=>{
      const width=element.clientWidth,height=element.clientHeight;
      if(width<=0||height<=0)return;
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));
      if(element.width!==w||element.height!==h){element.width=w;element.height=h;}
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,width,height);
      const light=document.documentElement.classList.contains('light');
      const palette=light?dayPalette:nightPalette;
      const time=clock.current;
      const project=(x:number,y:number,z:number)=>{
        const k=6/(6-z);
        return [width*.5+x*width*.375*k,height*.5+y*height*.235*k];
      };
      // A faint exhibition rig anchors the floating form without blocking any poster.
      ctx.strokeStyle=light?'rgba(68,76,77,.16)':'rgba(194,188,173,.15)';
      ctx.lineWidth=.8;
      ctx.beginPath();
      for(const x of [width*.14,width*.86]){ctx.moveTo(x,height*.045);ctx.lineTo(x,height*.955);}
      ctx.stroke();
      for(const y of [height*.045,height*.955]){
        ctx.beginPath();ctx.ellipse(width*.5,y,width*.36,Math.max(3,height*.014),0,0,Math.PI*2);ctx.stroke();
      }
      // Layer small translucent particles by depth and material; no per-point gradients.
      const batches=Array.from({length:3*5*2},()=>new Path2D());
      const count=width<310?3200:points.length;
      for(let i=0;i<count;i++){
        const p=points[i],q=corePosition(p,time);
        const [x,y]=project(q.x,q.y,q.z);
        const depth=Math.max(0,Math.min(2,Math.floor((q.z+.65)/1.3*3)));
        const material=Math.min(4,Math.floor((.5+.5*Math.sin(p.u*2+p.v*.7+time*.45))*4.99));
        const bright=p.grain>.82&&!p.mist?1:0;
        const radius=p.size*(width<310?.64:.85)*(p.mist?.65:1)*(1+q.z*.16);
        const batch=batches[(depth*5+material)*2+bright];
        batch.moveTo(x+radius,y);batch.arc(x,y,radius,0,Math.PI*2);
      }
      for(let depth=0;depth<3;depth++)for(let material=0;material<5;material++)for(let bright=0;bright<2;bright++){
        ctx.fillStyle=palette[material];
        ctx.globalAlpha=(bright?.74:.26)+depth*.10;
        ctx.fill(batches[(depth*5+material)*2+bright]);
      }
      // Loose filaments and flecks lift from the lower boundary to the top.
      ctx.fillStyle=palette[2];
      for(const p of drift){
        const t=(p.phase+time*.062)%1,theta=p.angle+t*5+time*.2;
        const spread=p.radius*(.8+.3*Math.sin(t*12+p.angle));
        const [x,y]=project(Math.cos(theta)*spread,(.5-t)*3.85,Math.sin(theta)*spread*.6);
        ctx.globalAlpha=.35*Math.min(1,t*8,(1-t)*8);
        ctx.fillRect(x,y,1,1.7);
      }
      ctx.globalAlpha=1;
    };
    const loop=(time:number)=>{
      if(document.hidden){frame=0;return;}
      if(!last||time-last>=40){
        clock.current=(clock.current+(last?Math.min(70,time-last):0)/1000);
        last=time;draw();
      }
      frame=requestAnimationFrame(loop);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);frame=0;last=0;draw();
      if(running&&!document.hidden&&!motion.matches)frame=requestAnimationFrame(loop);
    };
    const resize=new ResizeObserver(draw);resize.observe(element);
    const theme=new MutationObserver(draw);theme.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    sync();
    return()=>{cancelAnimationFrame(frame);resize.disconnect();theme.disconnect();motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);};
  },[running]);
  return <canvas ref={canvas} className="work-spiral-sculpture" aria-hidden="true"/>;
}
