import { useEffect, useRef } from 'react';
import { createNebulaParticle, getNebulaParticleCount, getNebulaPose, getNebulaPoint } from './aboutParticleGeometry';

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
    let colors = ['#9b3658', '#ab5033', '#a57932'];
    const particles = Array.from({ length: getNebulaParticleCount(1920) }, (_, i) => createNebulaParticle(i));

    const readTheme = () => {
      const style = getComputedStyle(canvas);
      colors = [
        style.getPropertyValue('--about-particle-ink').trim() || '#9b3658',
        style.getPropertyValue('--about-particle-soft').trim() || '#ab5033',
        style.getPropertyValue('--about-particle-edge').trim() || '#a57932',
      ];
    };

    const draw = () => {
      if (!width || !height || forcedColors.matches) return;
      const pose = getNebulaPose(width, height, phaseRef.current);
      const count = getNebulaParticleCount(width);
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < count; i++) {
        const p = getNebulaPoint(particles[i], pose, phaseRef.current);
        ctx.fillStyle = colors[p.color];
        ctx.globalAlpha = p.opacity * (pose.compact ? .68 : .82);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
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
        if (lastFrame) phaseRef.current += Math.min(now - lastFrame, 90) / 1000 * .019;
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
