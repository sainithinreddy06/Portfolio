import { useEffect, useRef } from 'react';

export function WorkSculpture({ running }: { running: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef(running);
  const playback = useRef<() => void>(() => {});
  useEffect(() => { active.current = running; playback.current(); }, [running]);

  useEffect(() => {
    const element = canvas.current;
    const stage = element?.parentElement;
    const context = element?.getContext('2d');
    if (!element || !stage || !context) return;

    let width = 1, height = 1, frame = 0, last = 0;
    let pointer: { x: number; y: number } | null = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Dense descending particle clusters and iridescent, irregular ribbon segments.
    const particles = Array.from({ length: 2400 }, (_, i) => ({
      angle: (i * 2.399963229728653) % (2 * Math.PI),
      y: (i * 0.754877666) % 1,
      spread: ((i * 37) % 101) / 100,
      speed: 0.035 + (i % 23) * 0.0035,
      side: i % 2 ? 1 : -1,
      escape: i % 5 < 3,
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
    const makeFogTextures = (colors: number[][]) => colors.map(([red, green, blue], seed) => {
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
    const fogTextures = makeFogTextures(fogColors);
    const dayFogTextures = makeFogTextures([[0, 155, 207], [112, 71, 206], [203, 63, 155], [224, 156, 37], [70, 126, 215]]);

    let light = document.documentElement.classList.contains('light');
    const dayColors = ['#007fa8', '#5945ba', '#a52b91', '#b8790b'];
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
      const silkRadius = light ? Math.min(width * (mobile ? .31 : .21), height * .34, 290) : radius;
      const count = mobile ? 1000 : particles.length;

      // Night vapor is a restrained halo behind the luminous filaments.
      if (!light) {
        context.globalCompositeOperation = 'screen';
        for (let i = 0; i < (mobile ? 9 : 16); i++) {
          const u = (i * .61803398875 + time * .025) % 1;
          const phase = i * 2.399963 + u * 12 - time * .4;
          const x = cx + Math.sin(phase) * Math.min(width * .27, radius * 2.15);
          const y = cy + (u - .5) * length;
          const size = Math.min(width * .48, radius * (2 + (i % 5) * .22));
          context.globalAlpha = Math.min(1, u * 8, (1 - u) * 8) * .42;
          context.drawImage(fogTextures[i % fogTextures.length], x - size / 2, y - size * .65, size, size * 1.3);
        }
        context.globalCompositeOperation = 'source-over';
      }

      // Day: overlapping, independently advected wisps. No traced helix or ribbon outlines.
      if (light) {
        const wisps = mobile ? 24 : 42;
        for (let i = 0; i < wisps; i++) {
          const seed = i % 7;
          const speed = .035 + hash(i, 1, 11) * .045;
          const u = (i * .61803398875 + time * speed) % 1;
          const t = time * .22;
          const drift = (noise(u * 2.8, t, 4) - .5) * silkRadius * 1.35;
          const turbulence = noise(u * 6, t * .7, seed + 16) - .5;
          const spread = .26 + u * .85;
          const x = cx + drift + turbulence * silkRadius * spread * 1.65;
          const y = cy + (u - .5) * length + (hash(i, 2, 11) - .5) * silkRadius * .26;
          const w = silkRadius * (.62 + u * .78) * (.8 + hash(i, 3, 11) * .6);
          const h = w * (1.35 + hash(i, 4, 11) * .65);
          const fade = Math.min(1, u * 9, (1 - u) * 8);
          context.save();
          context.translate(x, y);
          context.rotate(turbulence * 1.05 + (noise(u * 3, t, seed) - .5) * .8);
          context.globalAlpha = fade * (.42 + hash(i, 5, 11) * .20);
          context.drawImage(dayFogTextures[i % dayFogTextures.length], -w / 2, -h / 2, w, h);
          context.restore();
        }
      } else {
        // Preserve the existing Night smoke membranes.
        const strands = mobile ? 4 : 5;
        const samples = 110;
        for (let strand = 0; strand < strands; strand++) {
          const color = colors[strand % colors.length];
          const points = Array.from({ length: samples + 1 }, (_, i) => {
            const u = i / samples;
            const phase = u * 21 - time * .7 + strand * 1.9;
            const curl = Math.sin(phase + .55 * Math.sin(u * 9 - time * .6));
            const center = cx + radius * (curl * .4 + .13 * Math.sin(u * 30 + strand));
            const twist = Math.cos(phase * .85 + strand * .5);
            const edge = radius * .28 * (.13 + .87 * Math.abs(twist));
            const spread =  .55 + .75 * Math.pow(Math.sin(u * 19 - time + strand), 2);
            return { x: center, y: cy + (u - .5) * length + Math.sin(phase * 1.25) * radius * .26, w: edge * spread };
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
          context.globalAlpha = .095;
          context.fill();
  
          for (let fiber = 0; fiber < 9; fiber++) {
            const side = -1 + fiber * 2 / 8;
            trace(side);
            context.strokeStyle = color;
            context.lineWidth = fiber === 0 || side === 1 ? 1.8 : .65;
            context.globalAlpha = .28;
            if (fiber === 0 || side === 1) {
              context.lineWidth = 5;
              context.globalAlpha = .10;
              context.stroke();
              context.lineWidth = 1.6;
              context.globalAlpha = .85;
            }
            context.stroke();
            if (fiber === 0 || side === 1) {
              context.strokeStyle = '#e0faff';
              context.lineWidth = .55;
              context.globalAlpha = .65;
              context.stroke();
            }
          }
        }
      }

      // Most pins escape the central stream, curl outward, and fade before recycling.
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.y = (p.y + p.speed * dt) % 1;
        const u = p.y;
        const phase = p.angle + time * .32 + u * 8;
        const release = Math.pow(Math.sin(Math.PI * u), 1.5);
        const reach = Math.max(0, width * .43 - radius);
        const sweep = p.escape ? p.side * reach * release * (.45 + p.spread * .55) : 0;
        const swirl = light
          ? (noise(u * 3.5, time * .24, i % 17 + 21) - .5) * radius * (1.1 + p.spread * 1.2)
          : Math.sin(phase) * radius * (.25 + p.spread * .72);
        const x = cx + sweep + swirl;
        const fall = p.escape ? height * .94 : length;
        const y = (p.escape ? height * .5 : cy) + (u - .5) * fall
          + (p.escape ? Math.cos(phase * .7) * radius * .28 * release : 0);
        const dx = pointer ? x - pointer.x : 0, dy = pointer ? y - pointer.y : 0;
        const d = Math.hypot(dx, dy);
        const offset = pointer && d > 0 && d < 65 ? (1 - d / 65) * 9 / d : 0;
        const fade = Math.min(1, u * 10, (1 - u) * 10);
        context.fillStyle = light ? colors[i % colors.length] : palette[i % palette.length];
        context.globalAlpha = fade * (light ? .57 : .76) * (p.escape ? .76 : 1);
        const size = p.size * (light ? .82 : .85);
        const px = x + dx * offset, py = y + dy * offset;
        if (i % 9 === 0) {
          context.strokeStyle = context.fillStyle;
          context.lineWidth = Math.max(.55, size * .6);
          context.beginPath();
          context.moveTo(px - (p.escape ? p.side * 4 * Math.cos(Math.PI * u) : 0), py - (light ? 7 + p.spread * 14 : 4));
          context.lineTo(px, py);
          context.stroke();
        }
        context.beginPath();
        context.arc(px, py, size, 0, Math.PI * 2);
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
      if (active.current && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
      else { pointer = null; draw(); }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !active.current || reduced.matches) return;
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
    playback.current = sync;
    resize();
    sync();
    return () => {
      playback.current = () => {};
      cancelAnimationFrame(frame);
      observer.disconnect();
      theme.disconnect();
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return <canvas ref={canvas} className="work-spiral-sculpture" aria-hidden="true" />;
}
