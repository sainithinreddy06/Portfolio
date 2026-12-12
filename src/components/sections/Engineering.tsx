import React, { useEffect, useId, useRef, useState } from 'react';
import type { SkillCategory } from '../../content/types';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Terminal, Cpu, Database, Wrench, ChevronDown, RotateCcw } from 'lucide-react';

import { createGlassShards, GLASS_BREAK_MS } from './engineeringGlass';

type CoverKind = 'ai' | 'cloud' | 'data' | 'core';

function coverKind(title: string): CoverKind {
  if (/database|data management/i.test(title)) return 'data';
  if (/cloud|devops/i.test(title)) return 'cloud';
  if (/\bai\b|machine learning/i.test(title)) return 'ai';
  return 'core';
}

const coverIcons = { ai: Cpu, cloud: Terminal, data: Database, core: Wrench };

function TechnologyArtwork({ kind }: { kind: CoverKind }) {
  return <svg viewBox="0 0 240 174" className="engineering-cover-art" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <g className="engineering-art-grid" opacity=".13">
      {[20,60,100,140,180,220].map(x => <path key={x} d={`M${x} 8V166`} />)}
      {[14,54,94,134,166].map(y => <path key={y} d={`M8 ${y}H232`} />)}
    </g>
    {kind === 'ai' && <>
      <g opacity=".45">
        {[38,82,126].flatMap(y => [25,82,139].map(z => <path key={`in-${y}-${z}`} d={`M32 ${y}L120 ${z}`} />))}
        {[25,82,139].flatMap(y => [49,115].map(z => <path key={`out-${y}-${z}`} d={`M120 ${y}L208 ${z}`} />))}
      </g>
      {['M32 38L120 82L208 49','M32 82L120 25L208 115','M32 126L120 139L208 115'].map((d,i) => <path key={d} className="engineering-signal" d={d} strokeWidth="3" style={{ animationDelay: -i*.9+'s' }} />)}
      {[38,82,126].map((y,i) => <g key={y}><circle cx="32" cy={y} r="9" fill="var(--bg-primary)" /><circle className="engineering-node" cx="32" cy={y} r="3.5" fill="currentColor" style={{ animationDelay: -i*.7+'s' }} /></g>)}
      {[25,82,139].map((y,i) => <g key={y}><circle cx="120" cy={y} r="12" fill="var(--bg-primary)" /><circle className="engineering-node" cx="120" cy={y} r="5" fill="currentColor" style={{ animationDelay: -.4-i*.65+'s' }} /></g>)}
      {[49,115].map((y,i) => <g key={y}><circle cx="208" cy={y} r="9" fill="var(--bg-primary)" /><circle className="engineering-node" cx="208" cy={y} r="3.5" fill="currentColor" style={{ animationDelay: -.8-i*.9+'s' }} /></g>)}
      <circle cx="120" cy="82" r="19" strokeDasharray="3 5" opacity=".65" className="engineering-orbit" />
    </>}
    {kind === 'cloud' && <>
      <g className="engineering-cloud-float">
        <path d="M76 63H159a20 20 0 0 0 0-40h-3a31 31 0 0 0-59-6 23 23 0 0 0-21 46Z" fill="var(--bg-primary)" />
        <path d="M106 42l8-8m-8 8 8 8m20-8-8-8m8 8-8 8" opacity=".8" />
      </g>
      {[46,120,194].map((x,i) => <g key={x}>
        <path d={`M120 64V85H${x}V103`} opacity=".5" />
        <path className="engineering-signal" d={`M120 64V85H${x}V103`} strokeWidth="2.5" style={{animationDelay: -i*.8+'s'}} />
        <rect x={x-26} y="103" width="52" height="47" rx="4" fill="var(--bg-primary)" />
        <path d={`M${x-17} 115h34 M${x-17} 127h34 M${x-17} 139h22`} opacity=".75" />
        <circle className="engineering-node" cx={x+16} cy="139" r="2.6" fill="currentColor" style={{animationDelay: -i*.6+'s'}} />
      </g>)}
    </>}
    {kind === 'data' && <>
      <g fill="var(--bg-primary)">
        <path d="M120 22C89 22 66 32 66 45v83c0 13 23 23 54 23s54-10 54-23V45c0-13-23-23-54-23Z" />
        <ellipse cx="120" cy="45" rx="54" ry="23" />
        <path d="M66 72c0 13 23 23 54 23s54-10 54-23M66 99c0 13 23 23 54 23s54-10 54-23" />
        <rect x="10" y="45" width="30" height="26" rx="4" /><rect x="200" y="107" width="30" height="26" rx="4" />
      </g>
      <path d="M40 58H54V85H66M174 112H188V120H200" opacity=".55" />
      <path className="engineering-signal" d="M40 58H54V85H66" strokeWidth="3" />
      <path className="engineering-signal" d="M174 112H188V120H200" strokeWidth="3" style={{animationDelay:'-1.2s'}} />
      {[72,99,126].map((y,i) => <g key={y}><path className="engineering-data-sweep" d={`M66 ${y}c0 13 23 23 54 23s54-10 54-23`} strokeWidth="2.5" style={{animationDelay:-i*.65+'s'}} /><circle className="engineering-node" cx="151" cy={y+10} r="3" fill="currentColor" style={{animationDelay:-i*.65+'s'}} /></g>)}
      <path d="M18 54h14m-14 8h9m190 54h-10m0 8h15" />
    </>}
    {kind === 'core' && <>
      <path d="M120 35V57H55V77M120 57H185V77M55 103V126H120V142M185 103V126H120" opacity=".55" />
      {['M120 35V57H55V77','M120 35V57H185V77','M55 103V126H120V142','M185 103V126H120V142'].map((d,i) => <path key={d} className="engineering-signal" d={d} strokeWidth="2.5" style={{animationDelay:-i*.65+'s'}} />)}
      <rect x="84" y="9" width="72" height="27" rx="4" fill="var(--bg-primary)" /><path d="M104 16l-8 6 8 6m32-12 8 6-8 6m-12-12-8 12" />
      {[55,185].map((x,i) => <g key={x}><rect x={x-29} y="77" width="58" height="26" rx="3" fill="var(--bg-primary)" /><path className="engineering-code-line" d={`M${x-17} 90h34`} strokeWidth="2.4" style={{animationDelay:-i*.8+'s'}} /></g>)}
      <rect x="102" y="142" width="36" height="20" rx="3" fill="var(--bg-primary)" /><path className="engineering-node" d="M113 152l5 4 9-9" strokeWidth="2.5" />
      <circle cx="120" cy="57" r="3" fill="currentColor" className="engineering-node" />
    </>}
  </svg>;
}

function EngineeringCard({ category }: { category: SkillCategory }) {
  const [revealed, setRevealed] = useState(false);
  const [shards, setShards] = useState<ReturnType<typeof createGlassShards> | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const listId = useId();
  const glassId = useId();

  useEffect(() => {
    if (!shards) return;
    const timer = setTimeout(() => setShards(null), GLASS_BREAK_MS);
    return () => clearTimeout(timer);
  }, [shards]);

  const toggleCover = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (revealed) {
      setShards(null);
      setRevealed(false);
      return;
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) {
      const rect = body.current?.getBoundingClientRect();
      const x = event.detail && rect?.width ? (event.clientX-rect.left)/rect.width*1000 : 500;
      const y = event.detail && rect?.height ? (event.clientY-rect.top)/rect.height*600 : 300;
      setShards(createGlassShards(x,y));
    }
    setRevealed(true);
  };
  const kind = coverKind(category.title);
  const CategoryIcon = coverIcons[kind];

  return (
    <div className="engineering-card rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 shadow-xs" data-kind={kind} data-revealed={revealed} data-breaking={Boolean(shards)}>
      <h3 className="mb-4 pb-3 border-b border-[var(--border-subtle)]">
        <button type="button" className="engineering-card-trigger" aria-expanded={revealed} aria-controls={listId} onClick={toggleCover}>
          <span className="engineering-category-icon"><CategoryIcon size={18} aria-hidden="true" /></span>
          <span>{category.title}</span>
          {revealed ? <RotateCcw className="engineering-trigger-icon" size={16} aria-hidden="true" /> : <ChevronDown className="engineering-trigger-icon" size={16} aria-hidden="true" />}
          <span className="sr-only">{revealed ? ' — cover again' : ' — break glass to reveal technologies'}</span>
        </button>
      </h3>
      <div ref={body} className="engineering-card-body">
        <ul id={listId} aria-hidden={!revealed} className="engineering-skill-list space-y-2.5">
          {category.skills.map((skill, index) => <li key={skill.name} style={{ '--skill-delay': Math.min(index, 8)*45+'ms' } as React.CSSProperties} className="text-xs text-[var(--text-primary)] font-mono">{skill.name}</li>)}
        </ul>
        <div className="engineering-cover" aria-hidden="true">
          <TechnologyArtwork kind={kind} />
          <span className="engineering-cover-label">Click to break glass</span>
        </div>
        {shards && <svg className="engineering-glass" aria-hidden="true" focusable="false" viewBox="0 0 1000 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id={glassId+'-a'} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className="engineering-glass-highlight" /><stop offset=".37" className="engineering-glass-clear" /><stop offset=".76" className="engineering-glass-clear" /><stop offset="1" className="engineering-glass-highlight" />
            </linearGradient>
            <linearGradient id={glassId+'-b'} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" className="engineering-glass-clear" /><stop offset=".48" className="engineering-glass-highlight" /><stop offset="1" className="engineering-glass-clear" />
            </linearGradient>
          </defs>
          {shards.map((shard, index) => (
            <polygon key={index} points={shard.points} fill={'url(#'+glassId+(shard.tone === 0 ? '-b' : '-a')+')'} style={{
              '--shard-x': shard.x + 'px',
              '--shard-y': shard.y + 'px',
              '--shard-turn': shard.turn + 'deg',
              '--shard-delay': shard.delay + 'ms',
              '--shard-duration': shard.duration + 'ms',
              '--shard-tumble': shard.tumble,
            } as React.CSSProperties} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>}
      </div>
    </div>
  );
}

// Compact tool-inspired vector marks; names are derived from the displayed skill catalog.
const rainMarks: Record<string, string> = {
  python: 'M4 10V5Q4 2 8 2H13Q17 2 17 6V10H9V14H4Q1 14 1 10ZM20 10Q23 10 23 14V18Q23 22 19 22H11Q7 22 7 18V14H15V10ZM9 5h.5M15 19h.5',
  pandas: 'M4 3V14M9 8V21M14 3V13M19 10V21M9 3V5M14 17V20',
  numpy: 'M12 2L22 7V17L12 22L2 17V7ZM2 7L12 12L22 7M12 12V22M7 5L17 10V19',
  ml: 'M4 4L12 8L20 4M4 12L12 8L20 12M4 20L12 16L20 20M4 12L12 16L20 12M12 8V16M2 2h4v4H2ZM18 2h4v4h-4ZM2 18h4v4H2ZM18 18h4v4h-4Z',
  vision: 'M2 8V3H7M17 3H22V8M22 16V21H17M7 21H2V16M2 12Q12 2 22 12Q12 22 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  cloud: 'M6 19H18a5 5 0 0 0 1-10 7 7 0 0 0-13-2 6 6 0 0 0 0 12Z',
  docker: 'M3 13H19Q22 13 23 10Q20 8 19 11H2Q2 20 11 20Q18 20 21 14M4 7h4v4H4ZM9 7h4v4H9ZM14 7h4v4h-4ZM9 2h4v4H9Z',
  git: 'M4 4L20 20M8 8V18M2 2h4v4H2ZM18 18h4v4h-4ZM6 16h4v4H6ZM12 10h4v4h-4Z',
  database: 'M3 6C3 0 21 0 21 6V18C21 24 3 24 3 18ZM3 6C3 12 21 12 21 6M3 12C3 18 21 18 21 12',
  mongo: 'M12 2Q2 12 12 20Q22 12 12 2ZM12 6V23',
  supabase: 'M13 2L2 15H11L10 22L22 9H13Z',
  editor: 'M2 5L8 10L18 2L22 4V20L18 22L8 14L2 19V15L5 12L2 9ZM11 12L18 6V18Z',
  code: 'M8 5L2 12L8 19M16 5L22 12L16 19M14 3L10 21',
  systems: 'M8 8H16V16H8ZM4 4H20V20H4ZM8 1V4M16 1V4M8 20V23M16 20V23M1 8H4M1 16H4M20 8H23M20 16H23',
};
function rainMark(name: string, kind: CoverKind) {
  if (/python/i.test(name)) return 'python';
  if (/pandas/i.test(name)) return 'pandas';
  if (/numpy/i.test(name)) return 'numpy';
  if (/yolo|vision/i.test(name)) return 'vision';
  if (/docker/i.test(name)) return 'docker';
  if (/supabase/i.test(name)) return 'supabase';
  if (/git/i.test(name)) return 'git';
  if (/mongo/i.test(name)) return 'mongo';
  if (/render|cloud/i.test(name)) return 'cloud';
  if (/visual studio|vs code/i.test(name)) return 'editor';
  if (/operating systems|networks/i.test(name)) return 'systems';
  if (/sql|database/i.test(name)) return 'database';
  if (/api|programming|algorithms/i.test(name)) return 'code';
  return kind === 'ai' ? 'ml' : kind === 'cloud' ? 'cloud' : kind === 'data' ? 'database' : 'code';
}
function rainTools(categories: SkillCategory[]) {
  const names = new Map<string, { name: string; mark: string }>();
  for (const category of categories) {
    const kind = coverKind(category.title);
    const items = [...category.skills.map(skill => skill.name), ...(kind === 'cloud' ? [category.title] : [])];
    for (const item of items) {
      const split = item === 'Pandas & NumPy' ? ['Pandas', 'NumPy'] : item === 'Git & GitHub' ? ['Git', 'GitHub'] : [item];
      for (const name of split) names.set(name, { name, mark: rainMark(name, kind) });
    }
  }
  return Array.from(names.values());
}

// Layered binary and technology streams, with identical movement in both palettes.
function BinaryRain({ running, categories }: { running: boolean; categories: SkillCategory[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef(running);
  const playback = useRef<() => void>(() => {});
  useEffect(() => { active.current = running; playback.current(); }, [running]);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;
    let width = 1, height = 1, frame = 0, last = 0, time = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const forced = window.matchMedia('(forced-colors: active)');
    const hash = (i: number) => {
      const n = Math.sin(i * 127.1 + 78.233) * 43758.5453;
      return n - Math.floor(n);
    };
    const tools = rainTools(categories);
    const marks = new Map(Object.entries(rainMarks).map(([key, path]) => [key, new Path2D(path)]));
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (forced.matches) return;
      const light = document.documentElement.classList.contains('light');
      const colors = light ? ['#438c96', '#527db2', '#7775af', '#4a958b'] : ['#a0e6e8', '#78cdd5', '#629eb7', '#91b9d4'];
      const columns = Math.max(15, Math.min(56, Math.floor(width / 30)));
      for (let i = 0; i < columns; i++) {
        const seed = i * 37;
        const size = 11 + hash(seed + 1) * (width < 600 ? 15 : 26);
        const spacing = size * (1.28 + hash(seed + 2) * .42);
        const x = (i + .18 + hash(seed + 3) * .64) * width / columns;
        const speed = 13 + hash(seed + 4) * 42;
        const cycle = spacing * (14 + Math.floor(hash(seed + 5) * 11));
        const trail = 9 + Math.floor(hash(seed + 6) * 9);
        const color = colors[i % colors.length];
        const travel = time * speed + hash(seed + 7) * cycle;
        const phase = travel % cycle;
        ctx.font = '500 ' + size + 'px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;
        for (let top = phase - cycle; top < height + cycle; top += cycle) {
          const group = Math.floor((top - travel) / cycle);
          for (let j = 0; j < trail; j++) {
            const y = top + j * spacing;
            if (y < -size || y > height + size || hash(seed + j * 19) < .12) continue;
            const fade = .26 + .74 * j / Math.max(1, trail - 1);
            const depth = .45 + hash(seed + 8) * .55;
            ctx.globalAlpha = fade * depth * (light ? .54 : .58);
            const digit = hash(seed + j * 13 + group * 47) < .5 ? '0' : '1';
            ctx.fillText(digit, x, y);
            if (j === trail - 1) {
              ctx.globalAlpha *= .34;
              ctx.fillRect(x - size * .7, y + size * .62, size * (1 + hash(seed + 9) * 2), 1);
            }
          }
        }
      }
      // A slower, larger layer cycles through every configured technology, not a random subset.
      if (tools.length > 0) {
        const lanes = Math.max(2, Math.min(11, Math.floor(width / 125)));
        const rows = Math.max(2, Math.ceil(height / 115));
        const cycle = (rows + 1) * 115;
        for (let lane = 0; lane < lanes; lane++) {
          const x = (lane + .5) * width / lanes;
          const travel = time * (21 + hash(lane + 2000) * 9) + hash(lane + 2010) * cycle;
          const phase = travel % cycle;
          const turn = Math.floor(travel / cycle);
          for (let row = 0; row <= rows; row++) {
            const y = (phase + row * 115) % cycle - 48;
            if (y < -35 || y > height + 35) continue;
            const index = (lane + row * lanes + turn) % tools.length;
            const tool = tools[index];
            const iconSize = width < 600 ? 20 : 28;
            const ink = colors[(lane + row) % colors.length];
            const fade = Math.max(0, Math.min(1, (y + 35) / 40, (height + 35 - y) / 40));
            ctx.globalAlpha = fade * (light ? .60 : .64);
            ctx.save();
            ctx.translate(x - iconSize / 2, y - iconSize / 2);
            ctx.scale(iconSize / 24, iconSize / 24);
            ctx.strokeStyle = ink;
            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            const mark = marks.get(tool.mark);
            if (mark) ctx.stroke(mark);
            ctx.restore();
            ctx.fillStyle = ink;
            ctx.font = '600 ' + (width < 600 ? 9 : 11) + 'px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.fillText(tool.name, x, y + iconSize / 2 + 5, width / lanes - 12);
          }
        }
      }
      // Sparse scan fragments echo the broken horizontal traces in the reference.
      for (let i = 0; i < 85; i++) {
        const x = hash(i * 11 + 900) * width;
        const y = (hash(i * 13 + 990) * height + time * (3 + i % 5)) % height;
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = light ? .06 : .095;
        ctx.fillRect(x, y, 3 + hash(i * 17 + 800) * 28, i % 7 === 0 ? 2 : 1);
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      width = Math.max(1, element.clientWidth);
      height = Math.max(1, element.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(5_000_000 / (width * height)));
      element.width = Math.max(1, Math.round(width * dpr));
      element.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(element.width / width, 0, 0, element.height / height, 0, 0);
      draw();
    };
    const tick = (now: number) => {
      time += last ? Math.min((now - last) / 1000, .05) : 0;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (active.current && !document.hidden && !reduced.matches && !forced.matches) frame = requestAnimationFrame(tick);
      else draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    reduced.addEventListener('change', sync);
    forced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    playback.current = sync;
    resize();
    sync();
    return () => {
      playback.current = () => {};
      cancelAnimationFrame(frame);
      observer.disconnect();
      theme.disconnect();
      reduced.removeEventListener('change', sync);
      forced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [categories]);

  return <canvas ref={canvas} className="engineering-binary-rain" aria-hidden="true" />;
}

export const Engineering: React.FC = () => {
  const { content } = usePortfolio();
  const { skillCategories } = content;
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="engineering"
      ref={section}
      data-art-motion={inView && !motionPaused}
      aria-label="Engineering & Technologies"
      className="relative py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] overflow-hidden"
    >
      <BinaryRain running={inView && !motionPaused} categories={skillCategories} />
      <div className="engineering-content relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-12">
          <EngineeringModeBadge
            componentName="EngineeringSection"
            notes="Categorized Competencies · No Arbitrary Percentage Bars"
            className="mb-3"
          />
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
              04 / ENGINEERING
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Engineering &amp; Technologies
          </h2>
          <div className="border-b border-dashed border-[var(--border-subtle)] my-2 w-full" />
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-xl">
            Core toolchains and software engineering disciplines. Grouped by technical focus without superficial score bars or vanity percentage meters.
          </p>
          <button type="button" className="engineering-motion-toggle" onClick={() => setMotionPaused(value => !value)}>{motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {skillCategories.map(category => <EngineeringCard key={category.title} category={category} />)}
        </div>
      </div>
    </section>
  );
};
