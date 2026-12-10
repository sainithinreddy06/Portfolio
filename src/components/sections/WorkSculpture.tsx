import { useEffect, useRef } from 'react';
import { coreFaces, crystalVertices, makeCloud, cloudPosition } from './workCoreGeometry';

const particles=makeCloud(8400);
const night=['#438bba','#9698dc','#e16ca6','#dcc5bb','#b3e2e2'];
const day=['#607f87','#8982a3','#bc8097','#bca990','#a8c1bd'];
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;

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
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
      const light=document.documentElement.classList.contains('light'),palette=light?day:night;
      const time=clock.current;
      const project=(x:number,y:number,z:number)=>{
        const k=6/(6-z);
        return [width*.5+x*width*.32*k,height*.5+y*height*.181*k];
      };
      // Soft particle volumes behind the reflective crystalline form.
      for(let level=0;level<9;level++){
        const a=level*2.4+time*.24,cy=(level-4)*.53;
        const [x,y]=project(Math.cos(a)*.73,cy,Math.sin(a)*.30);
        const radius=Math.max(12,Math.min(width*.25,height*.15));
        const halo=ctx.createRadialGradient(x,y,0,x,y,radius);
        halo.addColorStop(0,palette[level%5]+(light?'30':'48'));
        halo.addColorStop(.42,palette[level%5]+(light?'12':'23'));
        halo.addColorStop(1,palette[level%5]+'00');
        ctx.fillStyle=halo;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
      }
      const clouds=Array.from({length:4*5*2},()=>new Path2D());
      const count=width<310?4200:particles.length;
      for(let i=0;i<count;i++){
        const p=particles[i],q=cloudPosition(p,time),[x,y]=project(...q);
        const depth=clamp(Math.floor((q[2]+1.5)/3*4),0,3);
        const bright=p.grain>.88?1:0;
        const radius=p.size*(width<310?.67:.86)*(1+q[2]*.10);
        const batch=clouds[(depth*5+p.band)*2+bright];
        batch.moveTo(x+radius,y);batch.arc(x,y,radius,0,Math.PI*2);
      }
      const paintCloud=(from:number,to:number)=>{
        for(let depth=from;depth<to;depth++)for(let band=0;band<5;band++)for(let bright=0;bright<2;bright++){
          ctx.fillStyle=palette[band];ctx.globalAlpha=(bright?.64:.19)+depth*.065;
          ctx.fill(clouds[(depth*5+band)*2+bright]);
        }
        ctx.globalAlpha=1;
      };
      paintCloud(0,3);
      ctx.lineWidth=.65;
      for(let branch=0;branch<7;branch++){
        const phase=branch*2.39996+time*.25;
        ctx.strokeStyle=palette[branch%5];ctx.globalAlpha=light?.20:.36;ctx.beginPath();
        for(let i=0;i<=80;i++){
          const t=i/80,a=t*11.5+phase,spread=.64+.16*Math.sin(t*28+branch);
          const [x,y]=project(Math.cos(a)*spread,(t-.5)*4.95,Math.sin(a)*spread);
          if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha=1;
      const vertices=crystalVertices(time),screen=vertices.map(q=>project(...q));
      const faces=coreFaces.map(face=>({face,z:face.indices.reduce((sum,id)=>sum+vertices[id][2],0)/4})).sort((a,b)=>a.z-b.z);
      // Irregular glass plates with depth and iridescent material highlights.
      for(const {face} of faces){
        const ids=face.indices,[a,b,c,d]=ids.map(i=>vertices[i]);
        const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];
        let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
        const length=Math.hypot(nx,ny,nz);
        if(length<1e-9||nz<=0)continue;
        nx/=length;ny/=length;nz/=length;
        const diffuse=Math.max(0,-nx*.4-ny*.5+nz*.76),rim=Math.pow(1-clamp(nz,0,1),2);
        const spec=Math.pow(Math.max(0,-nx*.23-ny*.27+nz*.935),25);
        const wave=.5+.5*Math.sin(a[1]*2.7+a[0]*4+time*.55+nx*1.4);
        const cool=light?[110,136,143]:[99,174,209],warm=light?[197,178,173]:[239,137,188];
        const rgb=cool.map((v,i)=>Math.round(clamp(lerp(v,warm[i],wave)*(.58+.58*diffuse)+rim*(light?27:62)+spec*(light?70:92),0,255)));
        const alpha=.83+.13*rim;
        ctx.fillStyle='rgba('+rgb.join(',')+','+alpha+')';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.65;
        ctx.beginPath();ids.forEach((id,j)=>{const [x,y]=screen[id];if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
        ctx.closePath();ctx.fill();ctx.stroke();
      }
      paintCloud(3,4);
      for(let i=0;i<84;i++){
        const p=particles[i*17],q=cloudPosition(p,time),[x,y]=project(...q);
        const a=p.angle+time*.4,s=(1.5+3*p.grain)*(width<310?.65:1);
        ctx.fillStyle=palette[(p.band+2)%5];ctx.globalAlpha=.36+.28*p.grain;
        ctx.beginPath();ctx.moveTo(x+Math.cos(a)*s,y+Math.sin(a)*s);
        ctx.lineTo(x+Math.cos(a+2.15)*s*.7,y+Math.sin(a+2.15)*s*.7);
        ctx.lineTo(x+Math.cos(a+4.1)*s*.8,y+Math.sin(a+4.1)*s*.8);ctx.closePath();ctx.fill();
      }
      ctx.globalAlpha=1;
    };
    const loop=(time:number)=>{
      if(document.hidden){frame=0;return;}
      if(!last||time-last>=42){clock.current+=(last?Math.min(80,time-last):0)/1000;last=time;draw();}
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
