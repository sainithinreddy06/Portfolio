import { useEffect, useRef, useState } from 'react';

function ProceduralFallback({ running }: { running: boolean }) {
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
    const particles = Array.from({ length: 850 }, (_, i) => ({
      angle: (i * 2.399963229728653) % (2 * Math.PI),
      y: (i * 0.754877666) % 1,
      spread: ((i * 37) % 101) / 100,
      speed: 0.045 + (i % 23) * 0.0035,
      size: 0.65 + (i % 7) * 0.16,
    }));
    const palette = ['#b58aff', '#48dfff', '#ff4aa9', '#ffc3ef', '#647aff'];
    let time = 0;

    // Bake irregular translucent vapor textures once; only composite them during animation.
    const fogColors = [[117, 43, 255], [229, 38, 181], [47, 163, 255], [144, 69, 239], [34, 215, 224]];
    const hash = (x: number, y: number, seed: number) => {
      const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const noise = (x: number, y: number, seed: number) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const a = hash(ix, iy, seed) * (1 - u) + hash(ix + 1, iy, seed) * u;
      const b = hash(ix, iy + 1, seed) * (1 - u) + hash(ix + 1, iy + 1, seed) * u;
      return a * (1 - v) + b * v;
    };
    const fogTextures = fogColors.map(([red, green, blue], seed) => {
      const texture = document.createElement('canvas');
      texture.width = texture.height = 192;
      const ctx = texture.getContext('2d');
      if (!ctx) return texture;
      const data = ctx.createImageData(192, 192);
      for (let y = 0; y < 192; y++) {
        for (let x = 0; x < 192; x++) {
          const nx = (x - 96) / 96, ny = (y - 96) / 96;
          const edge = Math.max(0, 1 - Math.hypot(nx, ny));
          const n = noise(nx * 3, ny * 3, seed) * 0.52
            + noise(nx * 7, ny * 7, seed + 3) * 0.30
            + noise(nx * 15, ny * 15, seed + 7) * 0.13
            + noise(nx * 30, ny * 30, seed + 13) * 0.05;
          const density = Math.max(0, (n - 0.24) / 0.76);
          const alpha = Math.min(1, Math.pow(edge, 1.25) * density * 2.1);
          const light = Math.pow(n, 2.2) * 0.35;
          const i = (y * 192 + x) * 4;
          data.data[i] = red + (255 - red) * light;
          data.data[i + 1] = green + (255 - green) * light;
          data.data[i + 2] = blue + (255 - blue) * light;
          data.data[i + 3] = alpha * 255;
        }
      }
      ctx.putImageData(data, 0, 0);
      return texture;
    });

    let light = document.documentElement.classList.contains('light');
    const dayColors = ['#00a4d7', '#5344bd', '#a32a9c', '#e89913'];
    const nightColors = ['#39e4ff', '#9262ff', '#f747e7', '#38b8ff'];

    const draw = (dt = 0) => {
      time += dt;
      context.clearRect(0, 0, width, height);
      const mobile = width < 768;
      const radius = Math.min(width * (mobile ? .24 : .13), height * .27, 220);
      const length = height * (mobile ? .74 : 1.12);
      const cy = height * (mobile ? .33 : .48);
      const cx = width / 2;
      const colors = light ? dayColors : nightColors;
      const count = mobile ? 420 : 850;

      // Night vapor is a restrained halo behind the luminous filaments.
      if (!light) {
        context.globalCompositeOperation = 'screen';
        for (let i = 0; i < (mobile ? 9 : 16); i++) {
          const u = (i * .61803398875 + time * .025) % 1;
          const phase = i * 2.399963 + u * 12 - time * .4;
          const x = cx + Math.sin(phase) * radius * .56;
          const y = cy + (u - .5) * length;
          const size = radius * (1.25 + (i % 5) * .14);
          context.globalAlpha = Math.min(1, u * 8, (1 - u) * 8) * .34;
          context.drawImage(fogTextures[i % fogTextures.length], x - size / 2, y - size * .65, size, size * 1.3);
        }
        context.globalCompositeOperation = 'source-over';
      }

      // Continuous silk sheets in Day mode; curling smoke membranes in Night mode.
      const strands = mobile ? 4 : 5;
      const samples = 110;
      for (let strand = 0; strand < strands; strand++) {
        const color = colors[strand % colors.length];
        const points = Array.from({ length: samples + 1 }, (_, i) => {
          const u = i / samples;
          const phase = u * (light ? 15 : 21) - time * .7 + strand * 1.9;
          const curl = Math.sin(phase + .55 * Math.sin(u * 9 - time * .6));
          const center = cx + radius * (curl * (light ? .59 : .4) + .13 * Math.sin(u * 30 + strand));
          const twist = Math.cos(phase * .85 + strand * .5);
          const edge = radius * (light ? .36 : .28) * (.13 + .87 * Math.abs(twist));
          const spread = light ? 1 : .55 + .75 * Math.pow(Math.sin(u * 19 - time + strand), 2);
          return { x: center, y: cy + (u - .5) * length + (!light ? Math.sin(phase * 1.25) * radius * .26 : 0), w: edge * spread };
        });
        const trace = (side: number) => {
          context.beginPath();
          for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const x = p.x + p.w * side;
            if (i === 0) context.moveTo(x, p.y);
            else context.lineTo(x, p.y);
          }
        };
        context.beginPath();
        points.forEach((p, i) => i === 0 ? context.moveTo(p.x - p.w, p.y) : context.lineTo(p.x - p.w, p.y));
        for (let i = points.length - 1; i >= 0; i--) context.lineTo(points[i].x + points[i].w, points[i].y);
        context.closePath();
        context.fillStyle = color;
        context.globalAlpha = light ? .23 : .095;
        context.fill();

        for (let fiber = 0; fiber < (light ? 17 : 9); fiber++) {
          const side = -1 + fiber * 2 / (light ? 16 : 8);
          trace(side);
          context.strokeStyle = color;
          context.lineWidth = fiber === 0 || side === 1 ? (light ? 1.5 : 1.8) : .65;
          context.globalAlpha = light ? .37 : .28;
          if (!light && (fiber === 0 || side === 1)) {
            context.lineWidth = 5;
            context.globalAlpha = .10;
            context.stroke();
            context.lineWidth = 1.6;
            context.globalAlpha = .85;
          }
          context.stroke();
          if (!light && (fiber === 0 || side === 1)) {
            context.strokeStyle = '#e0faff';
            context.lineWidth = .55;
            context.globalAlpha = .65;
            context.stroke();
          }
        }
      }

      // Fine falling data threads on white; floating luminous specks on black.
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.y = (p.y + p.speed * dt) % 1;
        const x = cx + Math.sin(p.angle + time * .08) * radius * (0.3 + p.spread * 1.45);
        const y = cy + (p.y - .5) * length;
        const dx = pointer ? x - pointer.x : 0, dy = pointer ? y - pointer.y : 0;
        const d = Math.hypot(dx, dy);
        const offset = pointer && d > 0 && d < 65 ? (1 - d / 65) * 9 / d : 0;
        const fade = Math.min(1, p.y * 14, (1 - p.y) * 14);
        context.fillStyle = light ? colors[i % colors.length] : palette[i % palette.length];
        context.globalAlpha = fade * (light ? .22 : .55);
        if (light && i % 5 === 0) context.fillRect(x, y - 12 - p.spread * 24, .5, 12 + p.spread * 24);
        context.beginPath();
        context.arc(x + dx * offset, y + dy * offset, light ? p.size * .55 : p.size * .75, 0, Math.PI * 2);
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
    const theme = new MutationObserver(() => { light = document.documentElement.classList.contains('light'); draw(); });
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

function WorkVideo({ running, light }: { running: boolean; light: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (running && !document.hidden && !motion.matches) {
        void element.play().catch(() => { /* Keep the fallback if playback is unavailable. */ });
      } else {
        element.pause();
      }
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    return () => {
      element.pause();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
    };
  }, [running]);

  return <>
    {!ready && <ProceduralFallback running={running} />}
    {!failed && <video
      ref={video}
      className="work-spiral-sculpture work-reference-video"
      data-ready={ready}
      data-theme={light ? 'day' : 'night'}
      src={light ? '/work-day.mp4' : '/work-night.mp4'}
      muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1}
      onLoadedData={() => setReady(true)}
      onError={() => { setFailed(true); setReady(false); }}
    />}
  </>;
}

export function WorkSculpture({ running }: { running: boolean }) {
  const [light, setLight] = useState(() => document.documentElement.classList.contains('light'));
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setLight(root.classList.contains('light')));
    observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    return () => observer.disconnect();
  }, []);
  return <WorkVideo key={light ? 'day' : 'night'} running={running} light={light} />;
}
