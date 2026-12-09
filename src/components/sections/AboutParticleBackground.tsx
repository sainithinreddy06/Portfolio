import { useEffect, useRef } from 'react';
import { getAboutParticleLayout, getAboutTubePose, getAboutTubeRow } from './aboutParticleGeometry';

export function AboutParticleBackground({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(.65);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const forcedColors = window.matchMedia('(forced-colors: active)');
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let inView = !('IntersectionObserver' in window);
    let ink = '#607b68';
    let softInk = '#9d927d';

    const readTheme = () => {
      const style = getComputedStyle(canvas);
      ink = style.getPropertyValue('--about-particle-ink').trim() || '#607b68';
      softInk = style.getPropertyValue('--about-particle-soft').trim() || '#9d927d';
    };

    const draw = () => {
      if (!width || !height || forcedColors.matches) return;
      const layout = getAboutParticleLayout(width, height);
      const { rows, samples, compact, radius } = layout;
      ctx.clearRect(0, 0, width, height);
      for (const tube of [0, 1] as const) {
        const pose = getAboutTubePose(width, height, layout, tube, phaseRef.current);
        for (const strand of [0, 1] as const) {
          ctx.fillStyle = strand === 0 ? ink : softInk;
          for (let row = 0; row <= rows; row++) {
            const progress = row / rows;
            const point = getAboutTubeRow(layout, pose, progress, tube, strand, phaseRef.current);
            const ends = Math.min(1, progress * 10, (1 - progress) * 10);
            for (let sample = 0; sample < samples; sample++) {
              const angle = sample / samples * Math.PI * 2 + point.twist * .7 + row * .24;
              const cross = Math.cos(angle) * radius;
              const along = Math.sin(angle) * radius * .35;
              const x = point.x + pose.normalX * cross + pose.axisX * along;
              const y = point.y + pose.normalY * cross + pose.axisY * along;
              const surfaceDepth = (Math.sin(angle) + 1) / 2;
              ctx.globalAlpha = ends * (compact ? .42 : .56) *
                (.28 + .46 * point.depth + .26 * surfaceDepth);
              const size = (compact ? .30 : .36) + point.depth * .18 + surfaceDepth * .10;
              ctx.beginPath();
              ctx.arc(x, y, size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;
      // Bound the canvas backing store on high-DPI and very tall screens.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(3_000_000 / (width * height)));
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      draw();
    };

    const canAnimate = () =>
      inView && !document.hidden && !paused && !reduced.matches &&
      !forcedColors.matches && width > 0;

    const tick = (now: number) => {
      frame = 0;
      if (!canAnimate()) return;
      if (!lastFrame || now - lastFrame >= 1000 / (width <= 600 ? 18 : 24)) {
        if (lastFrame) phaseRef.current += Math.min(now - lastFrame, 90) / 1000 * .46;
        lastFrame = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      if (canAnimate()) {
        if (!frame) {
          lastFrame = 0;
          frame = requestAnimationFrame(tick);
        }
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        draw();
      }
    };
    const onResize = () => { resize(); sync(); };
    const onTheme = () => { readTheme(); draw(); };
    readTheme();
    resize();

    const intersection = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); })
      : null;
    intersection?.observe(canvas);
    const sizeObserver = 'ResizeObserver' in window ? new ResizeObserver(onResize) : null;
    sizeObserver?.observe(canvas);
    if (!sizeObserver) window.addEventListener('resize', onResize);
    const themeObserver = new MutationObserver(onTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    forcedColors.addEventListener('change', onResize);
    sync();

    return () => {
      cancelAnimationFrame(frame);
      intersection?.disconnect();
      sizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      forcedColors.removeEventListener('change', onResize);
    };
  }, [paused]);

  return <canvas ref={canvasRef} className="about-particle-background" aria-hidden="true" />;
}
