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

export const Engineering: React.FC = () => {
  const { content } = usePortfolio();
  const { skillCategories } = content;
  const section = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    const element = section.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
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
      <div
        className="absolute inset-0 bg-precision-grid pointer-events-none select-none"
        aria-hidden="true"
      />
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
          <button type="button" className="engineering-motion-toggle" onClick={() => setMotionPaused(value => !value)}>{motionPaused ? 'Resume illustration motion' : 'Pause illustration motion'}</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {skillCategories.map(category => <EngineeringCard key={category.title} category={category} />)}
        </div>
      </div>
    </section>
  );
};
