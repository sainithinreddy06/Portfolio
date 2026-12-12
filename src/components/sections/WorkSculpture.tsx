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

    const draw = (dt = 0) => {
      time += dt;
      context.clearRect(0, 0, width, height);
      const mobile = width < 768;
      const radius = Math.min(width * (mobile ? 0.24 : 0.155), height * 0.29, 235);
      const length = height * (mobile ? 0.68 : 1.12);
      const cy = height * (mobile ? 0.33 : 0.48);
      const cx = width / 2;
      const count = mobile ? 2400 : particles.length;

      // Purple vapor rolls down around the spine in overlapping, changing billows.
      context.globalCompositeOperation = 'screen';
      const cloudCount = mobile ? 18 : 30;
      for (let i = 0; i < cloudCount; i++) {
        const u = (i * 0.61803398875 + time * (0.023 + (i % 5) * 0.003)) % 1;
        const phase = i * 2.399963 + u * 9 - time * 0.42;
        const spread = 0.65 + (i % 4) * 0.22;
        const x = cx + Math.sin(phase) * radius * spread;
        const y = cy + (u - 0.5) * length;
        const size = radius * (1.4 + (i % 7) * 0.17) * (0.8 + u * 0.3);
        const fade = Math.min(1, u * 8, (1 - u) * 8);
        context.save();
        context.translate(x, y);
        context.rotate(phase * 0.55);
        context.globalAlpha = fade * (i % 3 === 0 ? 0.76 : 0.53);
        context.drawImage(fogTextures[i % fogTextures.length], -size / 2, -size * 0.65, size, size * 1.3);
        context.restore();
      }
      context.globalCompositeOperation = 'source-over';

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
        context.globalAlpha = fade * 0.64;
        context.fillStyle = paint;
        context.beginPath();
        context.moveTo(x - w, y);
        context.bezierCurveTo(x - w * 0.35, y - h * 0.65, x + w * 0.35, y + h * 0.5, x + w, y - h * 0.3);
        context.lineTo(x + w * 0.62, y + h * 0.75);
        context.bezierCurveTo(x + w * 0.08, y + h * 1.4, x - w * 0.25, y + h * 0.35, x - w * 0.9, y + h * 1.12);
        context.closePath();
        context.fill();
        context.globalAlpha = fade * 0.36;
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
