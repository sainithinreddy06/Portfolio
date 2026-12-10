// Deterministic irregular toroidal cloud; no external model or AI service.
export type CorePoint = {u:number; v:number; shell:number; size:number; grain:number; mist:boolean};
export function makeCorePoints(count:number):CorePoint[] {
  let seed=0x2c85af11;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const points:CorePoint[]=[];
  while(points.length<count){
    const u=random()*Math.PI*2,v=random()*Math.PI*2;
    const pores=Math.sin(7*u+2*Math.sin(5*v))+Math.cos(9*v-3*u)+.6*Math.sin(19*u+11*v);
    if(pores>1.65&&random()<.87)continue;
    const mist=random()<.13;
    points.push({u,v,shell:mist?1.04+random()*.43:.71+random()*.29,size:.55+random()*1.15,grain:random(),mist});
  }
  return points;
}
export function corePosition(p:CorePoint,time:number) {
  const u=p.u+.06*Math.sin(time*.65+p.v),v=p.v+time*.24;
  const ripple=Math.sin(3*u+time*.8)+.45*Math.cos(7*u-1.2*time);
  const major=.68+.092*ripple;
  const tube=(.235+.045*Math.sin(5*u+2*v-time)+.022*Math.sin(13*u-8*v+time))*p.shell;
  const radial=major+tube*Math.cos(v);
  const x=radial*Math.cos(u)+.085*Math.sin(3*u+time*.5);
  const y=radial*Math.sin(u)*1.83;
  const z=tube*Math.sin(v)+.11*Math.sin(2*u+time*.6);
  const yaw=.48*Math.sin(time*.27)+.22;
  const xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=z*Math.cos(yaw)-x*Math.sin(yaw);
  return {x:xx,y,z:zz};
}
