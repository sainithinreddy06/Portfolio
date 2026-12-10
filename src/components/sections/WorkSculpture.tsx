import { useEffect, useRef } from 'react';

type Point = [number, number, number];
const steps=96, sides=5, ribbons=2;
// An open-ended double ribbon, spanning the vertical axis of the gallery.
function ribbonPoint(t:number, across:number, strand:number):Point {
  const phase=t*Math.PI*5+strand*Math.PI;
  const taper=.70+.30*Math.sin(Math.PI*t);
  const radius=(.57+.13*Math.sin(t*Math.PI*3))*taper;
  const twist=phase*.65;
  const width=.27*taper*across;
  return [
    (radius+width*Math.cos(twist))*Math.cos(phase),
    (t-.5)*3.7+width*Math.sin(twist),
    (radius+width*Math.cos(twist))*Math.sin(phase),
  ];
}
const mesh:Point[]=Array.from({length:ribbons*(steps+1)*(sides+1)},(_,i)=>{
  const stride=(steps+1)*(sides+1), strand=Math.floor(i/stride), k=i%stride;
  return ribbonPoint(Math.floor(k/(sides+1))/steps, k%(sides+1)/sides*2-1,strand);
});
const faces=Array.from({length:ribbons*steps*sides},(_,i)=>{
  const strand=Math.floor(i/(steps*sides)), k=i%(steps*sides);
  const a=strand*(steps+1)*(sides+1)+Math.floor(k/sides)*(sides+1)+k%sides;
  return [a,a+1,a+sides+2,a+sides+1];
});
const particles=Array.from({length:72},(_,i)=>({offset:(i*.61803398875)%1,strand:i%2,across:Math.sin(i*2.39)*.85}));

export function WorkSculpture({running}:{running:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const angle=useRef(.4);
  const flow=useRef(0);
  useEffect(()=>{
    const element=canvas.current;
    const ctx=element?.getContext('2d');
    if(!element||!ctx)return;
    let frame=0,last=0;
    const draw=()=>{
      const width=element.clientWidth,height=element.clientHeight;
      if(width<=0||height<=0)return;
      const dpr=Math.min(window.devicePixelRatio||1,1.75);
      const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));
      if(element.width!==w||element.height!==h){element.width=w;element.height=h;}
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,width,height);
      const light=document.documentElement.classList.contains('light');
      const ca=Math.cos(angle.current),sa=Math.sin(angle.current);
      const rotate=([x,y,z]:Point):Point=>[x*ca+z*sa,y,z*ca-x*sa];
      const project=([x,y,z]:Point)=>{
        const perspective=5/(5-z);
        return [width*.5+x*width*.43*perspective,height*.5+y*height*.222*perspective];
      };
      const transformed=mesh.map(rotate),projected=transformed.map(project);
      const ordered=faces.map(ids=>({ids,z:ids.reduce((sum,i)=>sum+transformed[i][2],0)/4})).sort((a,b)=>a.z-b.z);
      // Depth-sorted translucent facets with a restrained metallic glass gradient.
      for(const {ids,z} of ordered){
        const [a,b,c]=ids.map(i=>transformed[i]);
        const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]);
        const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
        const length=Math.hypot(nx,ny,nz)||1;
        const facing=Math.abs(nz/length);
        const highlight=Math.pow(Math.abs((nx*-.38+ny*-.28+nz*.88)/length),4);
        const heightMix=Math.max(0,Math.min(1,(a[1]+1.9)/3.8));
        const base=light?[91+66*heightMix,99+53*heightMix,100+38*heightMix]:[150+42*heightMix,165+12*heightMix,171-24*heightMix];
        const rgb=base.map(n=>Math.min(255,Math.round(n*(.67+.65*highlight))));
        const alpha=.28+.28*highlight+.13*(1-facing)+.05*Math.max(0,z);
        ctx.fillStyle='rgba('+rgb.join(',')+','+alpha+')';
        ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.45;
        ctx.beginPath();
        ids.forEach((i,j)=>{const [x,y]=projected[i];if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
        ctx.closePath();ctx.fill();ctx.stroke();
      }
      // Continuous thin edges define the glass form, rather than a bright neon outline.
      for(let strand=0;strand<ribbons;strand++){
        for(const edge of [0,sides]){
          const gradient=ctx.createLinearGradient(0,0,0,height);
          gradient.addColorStop(0,light?'rgba(66,76,78,.52)':'rgba(220,228,227,.72)');
          gradient.addColorStop(.5,light?'rgba(184,171,144,.74)':'rgba(199,181,150,.72)');
          gradient.addColorStop(1,light?'rgba(83,91,89,.48)':'rgba(188,204,207,.60)');
          ctx.strokeStyle=gradient;ctx.lineWidth=1.35;ctx.beginPath();
          for(let row=0;row<=steps;row++){
            const i=strand*(steps+1)*(sides+1)+row*(sides+1)+edge;
            const [x,y]=projected[i];if(row===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          }
          ctx.stroke();
        }
      }
      // Data-like flecks travel upward along the ribbons.
      for(const particle of particles){
        const t=1-((particle.offset+flow.current)%1);
        const [x,y]=project(rotate(ribbonPoint(t,particle.across,particle.strand)));
        const fade=Math.min(1,t*12,(1-t)*12);
        ctx.fillStyle=light?'rgba(70,85,86,'+(.55*fade)+')':'rgba(229,220,196,'+(.75*fade)+')';
        ctx.beginPath();ctx.arc(x,y,1.1,0,Math.PI*2);ctx.fill();
      }
    };
    const loop=(time:number)=>{
      if(document.hidden){frame=0;return;}
      if(!last||time-last>=40){
        const elapsed=last?Math.min(70,time-last):0;
        angle.current=(angle.current+elapsed*.00022)%(Math.PI*2);
        flow.current=(flow.current+elapsed*.000075)%1;
        last=time;draw();
      }
      frame=requestAnimationFrame(loop);
    };
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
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
