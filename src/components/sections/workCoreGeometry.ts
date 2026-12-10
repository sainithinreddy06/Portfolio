// Original irregular crystalline installation, with deterministic surrounding particle clouds.
export type CrystalPoint = [number, number, number];
export const CORE_LEVELS=10;
export const CORE_RINGS=12;
export const CORE_SLICES=28;
export type CoreFace={indices:number[];level:number};
export const coreFaces:CoreFace[]=Array.from({length:CORE_LEVELS*CORE_RINGS*CORE_SLICES},(_,i)=>{
  const level=Math.floor(i/(CORE_RINGS*CORE_SLICES)),k=i%(CORE_RINGS*CORE_SLICES);
  const row=Math.floor(k/CORE_SLICES),col=k%CORE_SLICES;
  const start=level*(CORE_RINGS+1)*CORE_SLICES,a=start+row*CORE_SLICES+col,b=start+row*CORE_SLICES+(col+1)%CORE_SLICES;
  return {indices:[a,b,b+CORE_SLICES,a+CORE_SLICES],level};
});
export function crystalVertices(time:number):CrystalPoint[]{
  const points:CrystalPoint[]=[];
  for(let level=0;level<CORE_LEVELS;level++){
    const cy=(level-(CORE_LEVELS-1)/2)*.49;
    const turn=level*2.04+time*.27+.17*Math.sin(time*.67+level);
    const radius=.45+.11*Math.sin(level*2.17+time*.55);
    const lean=.10*Math.sin(level*1.18-time*.44);
    for(let ring=0;ring<=CORE_RINGS;ring++){
      const phi=ring/CORE_RINGS*Math.PI,s=Math.pow(Math.sin(phi),.74);
      for(let col=0;col<CORE_SLICES;col++){
        const theta=col/CORE_SLICES*Math.PI*2;
        const fin=.35*Math.pow((1+Math.cos(theta-level*.9))*.5,9);
        const split=.16*Math.pow((1+Math.cos(theta*2+level*1.2))*.5,6);
        const jag=.065*Math.sin(theta*5+level*1.7+time*.73)+.033*Math.cos(theta*9+phi*3+time);
        const radial=(radius+fin+split+jag)*s;
        const x=radial*Math.cos(theta+turn)+lean;
        const z=radial*Math.sin(theta+turn)*.81+.10*Math.cos(level*1.35-time*.3);
        const y=cy+.245*Math.cos(phi)+s*(.07*Math.sin(theta*2+level)+.04*Math.sin(theta*5-time));
        points.push([x,y,z]);
      }
    }
  }
  return points;
}
export type CloudPoint={level:number;angle:number;spread:number;rise:number;size:number;grain:number;band:number};
export function makeCloud(count:number):CloudPoint[]{
  let seed=0x2c85af11;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  return Array.from({length:count},(_,i)=>{
    const level=i%9,angle=random()*Math.PI*2,spread=Math.pow(random(),1.7);
    return {level,angle,spread,rise:random(),size:.45+random()*1.5,grain:random(),band:Math.floor(random()*5)};
  });
}
export function cloudPosition(p:CloudPoint,time:number):CrystalPoint{
  const t=(p.rise+time*(.035+.012*p.grain))%1;
  const spin=p.level*2.4+time*.24+t*1.8;
  const spread=.17+.59*p.spread;
  const r=.66+.27*Math.sin(p.level*2.07+time*.35);
  return [Math.cos(spin)*r+Math.cos(p.angle+time*.42)*spread,(p.level-4)*.53+(.5-t)*.98+.16*Math.sin(p.angle*3+time),Math.sin(spin)*r*.77+Math.sin(p.angle+time*.42)*spread];
}
