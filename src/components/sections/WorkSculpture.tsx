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
    // Two twisting neural strands surrounded by a descending cylindrical data field.
    const particles = Array.from({ length: 4200 }, (_, i) => ({
      angle: (i * 2.399963229728653) % (2 * Math.PI),
      y: (i * 0.754877666) % 1,
      shell: 0.55 + ((i * 37) % 101) / 100,
      speed: 0.09 + (i % 17) * 0.009,
      size: 0.65 + (i % 5) * 0.24,
    }));
    let time = 0;
    let ink = getComputedStyle(element).color;
    let light = document.documentElement.classList.contains('light');

    const draw = (dt = 0) => {
      time += dt;
      context.clearRect(0, 0, width, height);
      const mobile = width < 768;
      const radius = Math.min(width * (mobile ? 0.19 : 0.115), height * 0.23, 165);
      const length = height * (mobile ? 0.62 : 0.94);
      const centerY = height * (mobile ? 0.33 : 0.5);
      const centerX = width / 2;
      const palette = light ? ['#245c65', '#637d84', '#a36d36'] : ['#8cdbd5', '#749eb8', '#e2b879'];
      const count = mobile ? 1800 : particles.length;
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.y = (p.y + p.speed * dt) % 1;
        const angle = p.angle + p.y * 12 - time * 0.45;
        const depth = (Math.cos(angle) + 1) / 2;
        const wave = 0.82 + 0.18 * Math.sin(p.y * 19 - time);
        const x = centerX + Math.sin(angle) * radius * p.shell * wave;
        const y = centerY + (p.y - 0.5) * length + Math.cos(angle) * radius * 0.13;
        const dx = pointer ? x - pointer.x : 0, dy = pointer ? y - pointer.y : 0;
        const distance = Math.hypot(dx, dy);
        const offset = pointer && distance > 0 && distance < 65 ? (1 - distance / 65) * 9 / distance : 0;
        const fade = Math.min(1, p.y * 15, (1 - p.y) * 15);
        context.fillStyle = palette[i % 3];
        context.globalAlpha = fade * (0.28 + depth * 0.6);
        context.fillRect(x + dx * offset, y + dy * offset, p.size, p.size * 2.2);
      }
      // Draw the paired neural strands as broken, flowing segments rather than a solid tube.
      for (let strand = 0; strand < 2; strand++) {
        for (let i = 0; i < 120; i++) {
          const u = ((i / 120 + time * 0.11) % 1);
          const phase = u * 30 - time * 1.1 + strand * Math.PI;
          const x = centerX + Math.sin(phase) * radius * 0.65;
          const y = centerY + (u - 0.5) * length;
          context.globalAlpha = Math.min(1, u * 12, (1 - u) * 12) * 0.78;
          context.strokeStyle = i % 4 === 0 ? ink : palette[strand];
          context.lineWidth = 1.5 + (Math.cos(phase) + 1);
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(centerX + Math.sin(phase + 0.22) * radius * 0.65, y + length / 110);
          context.stroke();
        }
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
    const theme = new MutationObserver(() => { ink = getComputedStyle(element).color; light = document.documentElement.classList.contains('light'); draw(); });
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
