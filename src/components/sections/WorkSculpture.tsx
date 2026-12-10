import { useEffect, useRef } from 'react';

export function WorkSculpture({ running }: { running: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const stage = element?.parentElement;
    const context = element?.getContext('2d');
    if (!element || !stage || !context) return;

    let width = 1, height = 1, frame = 0, last = 0;
    let pointer: { x: number; y: number } | null = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const particles = Array.from({ length: 100 }, (_, i) => ({
      x: ((i * 0.61803398875) % 1),
      y: ((i * 0.754877666) % 1),
      vx: Math.sin(i * 2.4) * 8,
      vy: Math.cos(i * 1.7) * 6,
      radius: 0.7 + (i % 5) * 0.25,
    }));

    const draw = (dt = 0) => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(element).color;
      const count = Math.min(particles.length, Math.max(24, Math.round(width * height / 7200)));
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.x = (p.x + p.vx * dt / width + 1) % 1;
        p.y = (p.y + p.vy * dt / height + 1) % 1;
        const x = p.x * width, y = p.y * height;
        const dx = pointer ? x - pointer.x : 0, dy = pointer ? y - pointer.y : 0;
        const distance = Math.hypot(dx, dy);
        const offset = pointer && distance > 0 && distance < 110 ? (1 - distance / 110) * 18 / distance : 0;
        context.globalAlpha = 0.17 + (i % 5) * 0.055;
        context.beginPath();
        context.arc(x + dx * offset, y + dy * offset, p.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const resize = () => {
      width = Math.max(1, element.clientWidth);
      height = Math.max(1, element.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const tick = (now: number) => {
      draw(last ? Math.min((now - last) / 1000, 0.05) : 0);
      last = now;
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (running && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
      else { pointer = null; draw(); }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !running || reduced.matches) return;
      const rect = element.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const leave = () => { pointer = null; };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const theme = new MutationObserver(() => draw());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    stage.addEventListener('pointermove', move, { passive: true });
    stage.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    resize();
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      theme.disconnect();
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
    };
  }, [running]);

  return <canvas ref={canvas} className="work-spiral-sculpture" aria-hidden="true" />;
}
