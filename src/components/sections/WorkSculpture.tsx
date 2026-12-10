import { useEffect, useRef } from 'react';

type Point = [number, number, number];
const steps=80, sides=12;
const mesh: Point[] = Array.from({length:steps*sides},(_,i)=>{
  const t=Math.floor(i/sides)*Math.PI*2/steps, a=i%sides*Math.PI*2/sides;
  const twist=t*2;
  const u=.29*Math.cos(a)*Math.cos(twist)-.10*Math.sin(a)*Math.sin(twist);
  const v=.29*Math.cos(a)*Math.sin(twist)+.10*Math.sin(a)*Math.cos(twist);
  const r=.94+.06*Math.cos(3*t)+u;
  return [r*Math.cos(t), v+.12*Math.sin(3*t), r*Math.sin(t)];
});
const faces=mesh.map((_,i)=>{
  const row=Math.floor(i/sides), col=i%sides, next=(row+1)%steps, across=(col+1)%sides;
  return [i,row*sides+across,next*sides+across,next*sides+col];
});

export function WorkSculpture({running}:{running:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const angle=useRef(.4);
  useEffect(()=>{
    const element=canvas.current;
    const ctx=element?.getContext('2d');
    if(!element||!ctx)return;
    let frame=0,last=0;
    const draw=()=>{
      const size=element.clientWidth;
      if(size<=0)return;
      const dpr=Math.min(window.devicePixelRatio||1,1.75);
      const pixels=Math.max(1,Math.round(size*dpr));
      if(element.width!==pixels||element.height!==pixels){element.width=pixels;element.height=pixels;}
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,size,size);
      const light=document.documentElement.classList.contains('light');
      const base=light?[109,109,101]:[172,156,131];
      const ca=Math.cos(angle.current),sa=Math.sin(angle.current),cx=Math.cos(.87),sx=Math.sin(.87);
      const transformed=mesh.map(([x,y,z])=>{
        const rx=x*ca+z*sa, rz=z*ca-x*sa;
        return [rx,y*cx-rz*sx,y*sx+rz*cx] as Point;
      });
      const projected=transformed.map(([x,y,z])=>{
        const scale=size*.335*4.5/(4.5-z);
        return [size*.5+x*scale,size*.5+y*scale];
      });
      const ordered=faces.map(ids=>({ids,z:ids.reduce((sum,i)=>sum+transformed[i][2],0)/4})).sort((a,b)=>a.z-b.z);
      for(const {ids} of ordered){
        const [a,b,c]=ids.map(i=>transformed[i]);
        const u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]);
        const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
        const length=Math.hypot(nx,ny,nz)||1;
        const shade=.53+.85*Math.abs((nx*-.35+ny*-.55+nz*.76)/length);
        const rgb=base.map(n=>Math.min(255,Math.round(n*shade)));
        ctx.fillStyle='rgb('+rgb.join(',')+')';
        ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.5;
        ctx.beginPath();
        ids.forEach((i,j)=>{const [x,y]=projected[i];if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
        ctx.closePath();ctx.fill();ctx.stroke();
      }
    };
    const loop=(time:number)=>{
      if(document.hidden){frame=0;return;}
      if(!last||time-last>=33){angle.current+=(last?Math.min(65,time-last):0)*.00023;last=time;draw();}
      frame=requestAnimationFrame(loop);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);frame=0;last=0;
      draw();
      if(running&&!document.hidden&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(loop);
    };
    const resize=new ResizeObserver(draw);resize.observe(element);
    const theme=new MutationObserver(draw);theme.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    sync();
    return()=>{cancelAnimationFrame(frame);resize.disconnect();theme.disconnect();motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);};
  },[running]);
  return <canvas ref={canvas} className="work-spiral-sculpture" aria-hidden="true"/>;
}
