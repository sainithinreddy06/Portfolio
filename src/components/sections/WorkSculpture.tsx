import { useEffect, useRef } from 'react';

export function WorkSculpture({ running }: { running: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef(running);
  const playback = useRef<() => void>(() => {});
  useEffect(() => { active.current = running; playback.current(); }, [running]);

  useEffect(() => {
    const element = canvas.current;
    const stage = element?.closest<HTMLElement>('#work');
    const context = element?.getContext('2d');
    if (!element || !stage || !context) return;

    let width = 1, height = 1, frame = 0, last = 0;
    let visible = typeof IntersectionObserver === 'undefined';
    let pointer: { x: number; y: number } | null = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const forced = window.matchMedia('(forced-colors: active)');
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
    const palette = ['#b8c2cc', '#b8c2cc', '#e5e7eb', '#727d89', '#b8c2cc', '#59788c', '#b8c2cc', '#727d89', '#e5e7eb', '#c9aa78'];
    const dayPalette = ['#526e79', '#64867e', '#a07b4c', '#526e79', '#64867e', '#3f5968', '#a47c66', '#526e79', '#64867e', '#b08e5c'];
    let day = document.documentElement.classList.contains('light');
    let time = 0;

    // Bake irregular translucent vapor textures once; only composite them during animation.
    const fogColors = [[114, 125, 137], [80, 91, 103], [89, 120, 140], [130, 139, 149], [147, 132, 107]];
    const makeFogTextures = (colors: number[][], daylight = false) => {
      // All four noise octaves sample integer corners from -30 through 31.
      // Cache each corner per palette rather than recomputing sine for every pixel.
      const corners = new Float64Array(62 * 62 * (14 + colors.length));
      const hash = (x: number, y: number, seed: number) => {
        const index = (seed * 62 + y + 30) * 62 + x + 30;
        if (corners[index]) return corners[index];
        const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
        corners[index] = v - Math.floor(v);
        return corners[index];
      };
      const noise = (x: number, y: number, seed: number) => {
        const ix = Math.floor(x), iy = Math.floor(y);
        const fx = x - ix, fy = y - iy;
        const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
        const a = hash(ix, iy, seed) * (1 - u) + hash(ix + 1, iy, seed) * u;
        const b = hash(ix, iy + 1, seed) * (1 - u) + hash(ix + 1, iy + 1, seed) * u;
        return a * (1 - v) + b * v;
      };
      return colors.map(([red, green, blue], seed) => {
        const texture = document.createElement('canvas');
        texture.width = texture.height = 192;
        const ctx = texture.getContext('2d');
        if (!ctx) return texture;
        const data = ctx.createImageData(192, 192);
        for (let y = 0; y < 192; y++) {
          for (let x = 0; x < 192; x++) {
            const nx = (x - 96) / 96, ny = (y - 96) / 96;
            const edge = Math.max(0, 1 - Math.hypot(nx, ny));
            if (!edge) continue;
            const n = noise(nx * 3, ny * 3, seed) * 0.52
              + noise(nx * 7, ny * 7, seed + 3) * 0.30
              + noise(nx * 15, ny * 15, seed + 7) * 0.13
              + noise(nx * 30, ny * 30, seed + 13) * 0.05;
            const density = Math.max(0, (n - 0.24) / 0.76);
            const alpha = Math.min(1, Math.pow(edge, 1.25) * density * (daylight ? 2.8 : 2.1));
            const light = Math.pow(n, 2.2) * (daylight ? .08 : .35);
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
    };
    let fogTextures: HTMLCanvasElement[] | undefined;
    let dayFogTextures: HTMLCanvasElement[] | undefined;

    const nightColors = ['#b8c2cc', '#727d89', '#c9aa78', '#59788c', '#b8c2cc'];

    const dayColors = ['#547582', '#64867e', '#aa8051', '#476575', '#7e9b93'];

    const draw = (dt = 0) => {
      if (!visible || document.hidden || forced.matches) return;
      time += dt;
      context.clearRect(0, 0, width, height);
      const mobile = width < 768;
      const radius = Math.min(width * (mobile ? .24 : .13), height * .27, 220);
      const length = height * (mobile ? .74 : 1.12);
      const cy = height * (mobile ? .33 : .48);
      const cx = width / 2;
      const colors = day ? dayColors : nightColors;
      const pins = day ? dayPalette : palette;
      const textures = day
        ? (dayFogTextures ??= makeFogTextures([[62, 94, 110], [77, 115, 101], [149, 108, 65], [56, 82, 99], [99, 132, 118]], true))
        : (fogTextures ??= makeFogTextures(fogColors));
      const count = mobile ? 1000 : particles.length;

      // Both themes share the same vapor geometry and motion; daylight needs denser, darker ink.
      {
        context.globalCompositeOperation = day ? 'source-over' : 'screen';
        for (let i = 0; i < (mobile ? 9 : 16); i++) {
          const u = (i * .61803398875 + time * .025) % 1;
          const phase = i * 2.399963 + u * 12 - time * .4;
          const x = cx + Math.sin(phase) * Math.min(width * .27, radius * 2.15);
          const y = cy + (u - .5) * length;
          const size = Math.min(width * .48, radius * (2 + (i % 5) * .22));
          context.globalAlpha = Math.min(1, u * 8, (1 - u) * 8) * (day ? .68 : .30);
          context.drawImage(textures[i % textures.length], x - size / 2, y - size * .65, size, size * 1.3);
        }
        context.globalCompositeOperation = 'source-over';
      }

      {
        // Identical curling smoke membranes in both themes.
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
            const spread = .55 + .75 * Math.pow(Math.sin(u * 19 - time + strand), 2);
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
              context.globalAlpha = .65;
            }
            context.stroke();
            if (fiber === 0 || side === 1) {
              context.strokeStyle = day ? '#405e6c' : '#e5e7eb';
              context.lineWidth = .55;
              context.globalAlpha = .65;
              context.stroke();
            }
          }
        }
      }

      const bounds = pointer && element.getBoundingClientRect();
      const pointerX = pointer && bounds ? pointer.x - bounds.left : 0;
      const pointerY = pointer && bounds ? pointer.y - bounds.top : 0;
      const reach = Math.max(0, width * .43 - radius);
      // Most pins escape the central stream, curl outward, and fade before recycling.
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        p.y = (p.y + p.speed * dt) % 1;
        const u = p.y;
        const phase = p.angle + time * .32 + u * 8;
        const release = Math.pow(Math.sin(Math.PI * u), 1.5);
        const sweep = p.escape ? p.side * reach * release * (.45 + p.spread * .55) : 0;
        const swirl = Math.sin(phase) * radius * (.25 + p.spread * .72);
        const x = cx + sweep + swirl;
        const fall = p.escape ? height * .94 : length;
        const y = (p.escape ? height * .5 : cy) + (u - .5) * fall
          + (p.escape ? Math.cos(phase * .7) * radius * .28 * release : 0);
        const dx = pointer ? x - pointerX : 0, dy = pointer ? y - pointerY : 0;
        const d = pointer ? Math.sqrt(dx * dx + dy * dy) : 0;
        const offset = pointer && d > 0 && d < 65 ? (1 - d / 65) * 9 / d : 0;
        const fade = Math.min(1, u * 10, (1 - u) * 10);
        context.fillStyle = pins[i % pins.length];
        context.globalAlpha = fade * .68 * (p.escape ? .76 : 1);
        const size = p.size * .85;
        const px = x + dx * offset, py = y + dy * offset;
        if (i % 9 === 0) {
          context.strokeStyle = context.fillStyle;
          context.lineWidth = Math.max(.55, size * .6);
          context.beginPath();
          context.moveTo(px - (p.escape ? p.side * 4 * Math.cos(Math.PI * u) : 0), py - 4);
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
      // Limit ambient canvas paints independently of poster scrolling and dragging.
      if (!last || now - last >= 1000 / 30 - 1) {
        draw(last ? Math.min((now - last) / 1000, 0.05) : 0);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (active.current && visible && !document.hidden && !reduced.matches && !forced.matches) frame = requestAnimationFrame(tick);
      else { pointer = null; draw(); }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !frame) return;
      pointer = { x: event.clientX, y: event.clientY };
    };
    const leave = () => { pointer = null; };
    const themeObserver = new MutationObserver(() => {
      day = document.documentElement.classList.contains('light');
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const visibility = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility?.observe(element);
    stage.addEventListener('pointermove', move, { passive: true });
    stage.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', sync);
    forced.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    playback.current = sync;
    resize();
    sync();
    return () => {
      playback.current = () => {};
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      visibility?.disconnect();
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', sync);
      forced.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return <canvas ref={canvas} className="work-spiral-sculpture" aria-hidden="true" />;
}
