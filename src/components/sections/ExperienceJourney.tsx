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
    const fibers = Array.from({ length: 116 }, (_, i) => ({
      spread: (random(i * 7 + 1) - .5) * 1.62,
      rise: .65 + random(i * 7 + 2) * .62,
      root: (random(i * 7 + 3) - .5) * .105,
      phase: random(i * 7 + 4),
      speed: .024 + random(i * 7 + 5) * .031,
      size: .55 + random(i * 7 + 6) * 1.45,
      alpha: .12 + random(i * 7 + 7) * .55,
    }));
    const trail = Array.from({ length: 880 }, (_, i) => ({
      depth: random(i * 5 + 900),
      across: (random(i * 5 + 901) - .5) * 2,
      size: .45 + random(i * 5 + 902) * 1.5,
      phase: random(i * 5 + 903) * Math.PI * 2,
      alpha: .2 + random(i * 5 + 904) * .65,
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
      const origin = width * .58, horizon = height * .59;
      const ink = light ? '#374b55' : '#e4edf4';
      const bright = light ? '#203c4b' : '#f8fcff';
      const scale = Math.max(.65, Math.min(1.35, width / 950));
      ctx.fillStyle = bright;
      ctx.strokeStyle = ink;
      // Perspective S-curve: the near trail spreads toward the viewer and converges at the light source.
      const path = (p: number) => ({
        x: origin + width * .27 * Math.sin(p * Math.PI * 2.65) * Math.pow(p, .55),
        y: horizon + (height - horizon) * Math.pow(p, 1.75),
        breadth: width * (.014 + .33 * Math.pow(p, 1.8)),
      });
      for (let row = 0; row < 82; row++) {
        const p = (row + 1) / 82, v = path(p);
        ctx.globalAlpha = (light ? .12 : .15) * (1 - p * .65);
        ctx.lineWidth = .65 + p * .75;
        ctx.beginPath();
        ctx.moveTo(v.x - v.breadth, v.y);
        ctx.lineTo(v.x + v.breadth, v.y);
        ctx.stroke();
      }
      for (const dot of trail) {
        const p = (dot.depth + time * .018) % 1;
        const v = path(p);
        const twinkle = .8 + .2 * Math.sin(time * 1.5 + dot.phase);
        point(v.x + dot.across * v.breadth, v.y,
          dot.size * scale * (.38 + p * 1.3),
          dot.alpha * twinkle * (light ? .67 : .82));
      }
      // Fine optical fibers fan out from the distant convergence point.
      for (const f of fibers) {
        const at = (t: number) => ({
          x: origin + width * (f.root * (1 - t) + f.spread * Math.pow(t, 1.8)),
          y: horizon - horizon * f.rise * t,
        });
        ctx.globalAlpha = f.alpha * (light ? .24 : .29);
        ctx.lineWidth = .55 * scale;
        ctx.beginPath();
        for (let j = 0; j <= 32; j++) {
          const p = at(j / 32);
          if (j === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        for (let j = 0; j < 3; j++) {
          const t = (f.phase + j / 3 + time * f.speed) % 1;
          const p = at(t);
          point(p.x, p.y, f.size * scale * (.4 + t * .75), f.alpha * (light ? .75 : 1));
        }
      }
      const glow = ctx.createRadialGradient(origin, horizon, 0, origin, horizon, width * .16);
      glow.addColorStop(0, light ? 'rgba(49,75,88,.19)' : 'rgba(224,239,250,.26)');
      glow.addColorStop(1, 'rgba(128,145,160,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = glow;
      ctx.fillRect(origin - width * .16, horizon - width * .16, width * .32, width * .32);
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
