import { useEffect, useRef } from 'react';

const random = (n: number) => {
  const value = Math.sin(n * 127.1 + 43.7) * 43758.5453;
  return value - Math.floor(value);
};

export function ExperienceJourney({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const section = el?.parentElement;
    const ctx = el?.getContext('2d');
    if (!el || !section || !ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const forced = window.matchMedia('(forced-colors: active)');
    let width = 0, height = 0, frame = 0, visible = true, time = 0, last = 0;
    let light = false;
    const fibers = Array.from({ length: 168 }, (_, i) => ({
      spread: (random(i * 7 + 1) - .5) * 1.85,
      rise: .82 + random(i * 7 + 2) * .36,
      root: (random(i * 7 + 3) - .5) * .14,
      phase: random(i * 7 + 4),
      speed: .024 + random(i * 7 + 5) * .031,
      size: .55 + random(i * 7 + 6) * 1.45,
      alpha: .19 + random(i * 7 + 7) * .57,
    }));
    const point = (x: number, y: number, r: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    const draw = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      if (forced.matches) return;
      const origin = width * .56, base = height * .97;
      const ink = light ? '#374b55' : '#e4edf4';
      const bright = light ? '#203c4b' : '#f8fcff';
      const scale = Math.max(.65, Math.min(1.35, width / 950));
      ctx.fillStyle = bright;
      ctx.strokeStyle = ink;
      // One continuous fiber-optic fan, from the lower edge to the top.
      for (const f of fibers) {
        const at = (t: number) => ({
          x: origin + width * (f.root + f.spread * Math.pow(t, 1.85)),
          y: base - base * f.rise * t,
        });
        ctx.globalAlpha = f.alpha * (light ? .34 : .36);
        ctx.lineWidth = .65 * scale;
        ctx.beginPath();
        for (let j = 0; j <= 40; j++) {
          const p = at(j / 40);
          if (j === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        for (let j = 0; j < 4; j++) {
          const t = (f.phase + j / 4 + time * f.speed) % 1;
          const p = at(t);
          const fade = Math.min(1, t * 15, (1 - t) * 15);
          point(p.x, p.y, f.size * scale * (.5 + t * .65), f.alpha * fade * (light ? .85 : 1));
        }
      }
      ctx.globalAlpha = 1;
    };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; last = 0; };
    const tick = (now: number) => {
      frame = 0;
      if (last) time += Math.min(.05, (now - last) / 1000);
      last = now;
      draw();
      if (!paused && !reduced.matches && !forced.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const refresh = () => {
      stop();
      light = document.documentElement.classList.contains('light');
      draw();
      if (!paused && !reduced.matches && !forced.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      const rect = el.getBoundingClientRect();
      width = rect.width; height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2800000 / Math.max(1, width * height)));
      el.width = Math.max(1, Math.round(width * dpr));
      el.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      refresh();
    };
    const size = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : undefined;
    size?.observe(section);
    const intersection = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting; refresh();
    }) : undefined;
    intersection?.observe(section);
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    reduced.addEventListener('change', refresh);
    forced.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('resize', resize);
    resize();
    return () => {
      stop(); size?.disconnect(); intersection?.disconnect(); theme.disconnect();
      reduced.removeEventListener('change', refresh);
      forced.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('resize', resize);
    };
  }, [paused]);
  return <canvas ref={canvas} className="experience-journey" aria-hidden="true" />;
}
