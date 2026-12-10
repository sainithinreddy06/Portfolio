type Point = [number, number];
type Triangle = [Point, Point, Point];

export const GLASS_BREAK_MS = 1650;
const perimeter: Point[] = [[0,0],[240,0],[680,0],[1000,0],[1000,160],[1000,430],[1000,600],[720,600],[290,600],[0,600],[0,390],[0,145]];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (a: Point, b: Point, t: number): Point => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];

// A deterministic, contiguous fracture mesh centered near the actual click.
export function createGlassShards(x = 500, y = 300) {
  const impact: Point = [clamp(x, 150, 850), clamp(y, 100, 500)];
  const ring = perimeter.map((point, i) => mix(impact, point, .24 + ((i*7)%11)*.027));
  const triangles: Triangle[] = [];
  const split = (a: Point, b: Point, c: Point, index: number) => {
    const m = mix(mix(a,b,.28+(index%4)*.13),c,.24+(index%3)*.12);
    triangles.push([a,b,m],[b,c,m],[c,a,m]);
  };
  perimeter.forEach((outer,i) => {
    const j = (i+1)%perimeter.length;
    split(impact,ring[i],ring[j],i);
    split(ring[i],outer,perimeter[j],i+3);
    triangles.push([ring[i],perimeter[j],ring[j]]);
  });
  return triangles.map((points,index) => {
    const cx = points.reduce((sum,p) => sum+p[0],0)/3;
    const cy = points.reduce((sum,p) => sum+p[1],0)/3;
    const dx = cx-impact[0], dy = cy-impact[1];
    const distance = Math.max(1, Math.hypot(dx,dy));
    const area = Math.abs((points[1][0]-points[0][0])*(points[2][1]-points[0][1])-(points[1][1]-points[0][1])*(points[2][0]-points[0][0]))/2;
    const travel = 280 + (index*37%190) + Math.min(240, 95000/Math.max(100,area));
    const turn = (index%2 ? -1 : 1)*(70+index*29%155);
    return {
      points: points.map(point => point.join(',')).join(' '),
      area,
      x: Math.round(dx/distance*travel),
      y: Math.round(dy/distance*travel*.65-40),
      turn,
      duration: 1020+index*47%440,
      delay: Math.round(Math.min(115,distance*.18)),
      tone: index%3,
      tumble: index%2 ? -.12 : .18,
    };
  });
}
