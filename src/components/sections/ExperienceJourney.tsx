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
    let width = 0, height = 0, frame = 0, visible = typeof IntersectionObserver === 'undefined', time = 0, last = 0;
    let light = false;
    const strands = Array.from({ length: 72 }, (_, i) => ({
      offset: i / 71 * 2 - 1,
      phase: random(i * 5 + 1),
      speed: .045 + random(i * 5 + 2) * .025,
      alpha: .16 + random(i * 5 + 3) * .30,
      size: .7 + random(i * 5 + 4) * .85,
    }));
    const draw = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      if (forced.matches) return;
      const scale = Math.max(.7, Math.min(1.2, width / 1000));
      const spread = Math.min(width * .30, 420);
      const phase = time * .38;
      ctx.strokeStyle = light ? '#47515c' : '#b9c8d5';
      ctx.fillStyle = light ? '#34404b' : '#eaf0f5';
      ctx.lineCap = 'round';
      // A single continuous ribbon, gently twisting as light travels upward.
      const at = (t: number, offset: number) => {
        const angle = t * Math.PI * 2.15 - phase;
        const center = width * (.58 + .17 * Math.sin(angle));
        const twist = .38 + .62 * Math.cos(t * Math.PI * 1.45 - phase * .7);
        return {
          x: center + offset * spread * twist,
          y: height * (1.04 - 1.08 * t) + offset * Math.min(height * .045, 45) * Math.sin(angle),
        };
      };
      for (const strand of strands) {
        ctx.globalAlpha = strand.alpha * (light ? .66 : .78);
        ctx.lineWidth = .8 * scale;
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const p = at(i / 64, strand.offset);
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        // Short moving highlights belong to the ribbon, not a separate particle field.
        for (let i = 0; i < 2; i++) {
          const t = (strand.phase + i * .5 + time * strand.speed) % 1;
          const fade = Math.min(1, t * 20, (1 - t) * 20);
          const p = at(t, strand.offset);
          const tail = Math.max(0, t - .022);
          ctx.globalAlpha = fade * (light ? .40 : .55);
          ctx.lineWidth = 1.25 * scale;
          ctx.beginPath();
          for (let j = 0; j <= 5; j++) {
            const q = at(tail + (t - tail) * j / 5, strand.offset);
            if (j === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
          }
          ctx.stroke();
          ctx.globalAlpha = fade * (light ? .68 : .9);
          ctx.beginPath();
          ctx.arc(p.x, p.y, strand.size * scale, 0, Math.PI * 2);
          ctx.fill();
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
      if (!visible || document.hidden) return;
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
