import { useEffect, useRef } from 'react';
import { getAboutParticleLayout, getAboutTubeRow } from './aboutParticleGeometry';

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
      const { lane, rows, samples, compact } = getAboutParticleLayout(width, height);
      ctx.clearRect(0, 0, width, height);
      for (const side of [0, 1] as const) {
        for (const strand of [0, 1] as const) {
          ctx.fillStyle = strand === 0 ? ink : softInk;
          for (let row = 0; row <= rows; row++) {
            const progress = row / rows;
            const point = getAboutTubeRow(width, height, lane, progress, side, strand, phaseRef.current);
            const ends = Math.min(1, progress * 9, (1 - progress) * 9);
            for (let sample = 0; sample < samples; sample++) {
              const angle = sample / samples * Math.PI * 2 + point.twist * .7 + row * .24;
              const radius = Math.min(18, lane * .095);
              const x = point.x + Math.cos(angle) * radius;
              const y = point.y + Math.sin(angle) * radius * .35;
              const localX = side === 0 ? x : width - x;
              const innerFade = Math.max(0, Math.min(1, (lane - localX) / (lane * .23)));
              const surfaceDepth = (Math.sin(angle) + 1) / 2;
              ctx.globalAlpha = ends * innerFade * (compact ? .25 : .64) *
                (.24 + .5 * point.depth + .26 * surfaceDepth);
              const size = (compact ? .6 : .72) + point.depth * .65 + surfaceDepth * .22;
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
      !forcedColors.matches && width > 600;

    const tick = (now: number) => {
      frame = 0;
      if (!canAnimate()) return;
      if (!lastFrame || now - lastFrame >= 1000 / 24) {
        if (lastFrame) phaseRef.current += Math.min(now - lastFrame, 90) / 1000 * .32;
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
