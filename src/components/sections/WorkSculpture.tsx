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
    // A hollow cylindrical shell projected onto the canvas, behind the posters.
    const particles = Array.from({ length: 2400 }, (_, i) => ({
      angle: (i * 2.399963229728653) % (2 * Math.PI),
      y: (i * 0.754877666) % 1,
      shell: 0.86 + (i % 19) / 100,
      speed: 0.075 + (i % 17) * 0.006,
      size: 0.45 + (i % 5) * 0.17,
    }));
    let ink = getComputedStyle(element).color;

    const draw = (dt = 0) => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = ink;
      const mobile = width < 768;
      const radius = Math.min(width * (mobile ? 0.17 : 0.105), height * 0.19, 142);
      const length = height * (mobile ? 0.53 : 0.82);
      const centerY = height * (mobile ? 0.33 : 0.5);
      const count = mobile ? 1000 : particles.length;
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.y = (p.y + p.speed * dt) % 1;
        p.angle = (p.angle + dt * 0.32) % (2 * Math.PI);
        const angle = p.angle + p.y * 1.8;
        const depth = (Math.cos(angle) + 1) / 2;
        const perspective = 0.9 + depth * 0.2;
        const x = width / 2 + Math.sin(angle) * radius * p.shell * perspective;
        const y = centerY + (p.y - 0.5) * length * perspective + Math.cos(angle) * radius * 0.12;
        const dx = pointer ? x - pointer.x : 0;
        const dy = pointer ? y - pointer.y : 0;
        const distance = Math.hypot(dx, dy);
        const offset = pointer && distance > 0 && distance < 65 ? (1 - distance / 65) * 9 / distance : 0;
        const fade = Math.min(1, p.y * 12, (1 - p.y) * 12);
        context.globalAlpha = fade * (0.13 + depth * 0.44);
        const size = p.size * perspective;
        context.fillRect(x + dx * offset, y + dy * offset, size, size * (1.4 + p.speed * 4));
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
    const theme = new MutationObserver(() => { ink = getComputedStyle(element).color; draw(); });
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
