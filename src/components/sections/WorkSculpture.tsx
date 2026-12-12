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
    // Dense descending particle clusters and iridescent, irregular ribbon segments.
    const particles = Array.from({ length: 6200 }, (_, i) => ({
      angle: (i * 2.399963229728653) % (2 * Math.PI),
      y: (i * 0.754877666) % 1,
      spread: ((i * 37) % 101) / 100,
      speed: 0.045 + (i % 23) * 0.0035,
      size: 0.65 + (i % 7) * 0.16,
    }));
    const palette = ['#b58aff', '#48dfff', '#ff4aa9', '#ffc3ef', '#647aff'];
    let time = 0;

    const draw = (dt = 0) => {
      time += dt;
      context.clearRect(0, 0, width, height);
      const mobile = width < 768;
      const radius = Math.min(width * (mobile ? 0.24 : 0.155), height * 0.29, 235);
      const length = height * (mobile ? 0.68 : 1.12);
      const cy = height * (mobile ? 0.33 : 0.48);
      const cx = width / 2;
      const count = mobile ? 2400 : particles.length;

      // Localized pink, violet and cyan clouds, not a uniform field of dots.
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.y = (p.y + p.speed * dt) % 1;
        const band = i % 11;
        const phase = band * 2.17 + time * 0.34 + p.y * 10;
        const a = p.angle + time * 0.17;
        const cloud = 0.65 + 0.35 * Math.sin(p.y * 23 + band);
        const distance = radius * (0.35 + cloud * (0.4 + p.spread * 1.25));
        const x = cx + Math.sin(phase) * radius * 0.55 + Math.cos(a) * distance;
        const y = cy + (p.y - 0.5) * length + Math.sin(a) * radius * 0.2;
        const dx = pointer ? x - pointer.x : 0, dy = pointer ? y - pointer.y : 0;
        const d = Math.hypot(dx, dy);
        const offset = pointer && d > 0 && d < 70 ? (1 - d / 70) * 12 / d : 0;
        const fade = Math.min(1, p.y * 14, (1 - p.y) * 14);
        context.fillStyle = palette[band % palette.length];
        context.globalAlpha = fade * (0.22 + cloud * 0.56) * (0.5 + p.spread * 0.5);
        context.fillRect(x + dx * offset, y + dy * offset, p.size, p.size * 1.45);
      }

      // Wide folded, broken ribbons form a luminous vertical spine.
      for (let i = 0; i < 36; i++) {
        const u = (i / 36 + time * 0.095) % 1;
        const y = cy + (u - 0.5) * length;
        const phase = u * 35 - time * 0.75;
        const x = cx + Math.sin(phase) * radius * 0.18;
        const w = radius * (0.22 + 0.22 * (1 + Math.cos(phase)));
        const h = length / 36;
        const fade = Math.min(1, u * 16, (1 - u) * 16);
        const paint = context.createLinearGradient(x - w, y, x + w, y + h);
        paint.addColorStop(0, '#3a87ff');
        paint.addColorStop(0.3, '#a4f4ff');
        paint.addColorStop(0.52, '#fff2ff');
        paint.addColorStop(0.78, '#ff8bdd');
        paint.addColorStop(1, '#9656ff');
        context.globalAlpha = fade * 0.86;
        context.fillStyle = paint;
        context.beginPath();
        context.moveTo(x - w, y);
        context.bezierCurveTo(x - w * 0.35, y - h * 0.65, x + w * 0.35, y + h * 0.5, x + w, y - h * 0.3);
        context.lineTo(x + w * 0.62, y + h * 0.75);
        context.bezierCurveTo(x + w * 0.08, y + h * 1.4, x - w * 0.25, y + h * 0.35, x - w * 0.9, y + h * 1.12);
        context.closePath();
        context.fill();
        context.globalAlpha = fade * 0.55;
        context.strokeStyle = '#f7eaff';
        context.lineWidth = 0.8;
        context.stroke();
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
