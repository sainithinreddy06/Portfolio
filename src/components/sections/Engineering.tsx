import React, { useId, useState } from 'react';
import type { SkillCategory } from '../../content/types';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Terminal, Cpu, Database, Wrench, ChevronDown, RotateCcw } from 'lucide-react';

// Contiguous triangles form one pane before separating from its centre.
const glassShards = [
  {
    "points": "485,280 470,105 660,160",
    "x": 17,
    "y": -44,
    "turn": 6,
    "delay": 0
  },
  {
    "points": "470,105 500,0 1000,0",
    "x": 55,
    "y": -110,
    "turn": -8,
    "delay": 35
  },
  {
    "points": "470,105 1000,0 660,160",
    "x": 72,
    "y": -86,
    "turn": 10,
    "delay": 70
  },
  {
    "points": "485,280 660,160 820,285",
    "x": 54,
    "y": -17,
    "turn": -12,
    "delay": 0
  },
  {
    "points": "660,160 1000,0 1000,300",
    "x": 129,
    "y": -57,
    "turn": 14,
    "delay": 35
  },
  {
    "points": "660,160 1000,300 820,285",
    "x": 109,
    "y": -14,
    "turn": -16,
    "delay": 70
  },
  {
    "points": "485,280 820,285 695,435",
    "x": 58,
    "y": 24,
    "turn": 18,
    "delay": 0
  },
  {
    "points": "820,285 1000,300 1000,600",
    "x": 146,
    "y": 52,
    "turn": -6,
    "delay": 35
  },
  {
    "points": "820,285 1000,600 695,435",
    "x": 113,
    "y": 72,
    "turn": 8,
    "delay": 70
  },
  {
    "points": "485,280 695,435 490,500",
    "x": 23,
    "y": 56,
    "turn": -10,
    "delay": 0
  },
  {
    "points": "695,435 1000,600 500,600",
    "x": 79,
    "y": 119,
    "turn": 12,
    "delay": 35
  },
  {
    "points": "695,435 500,600 490,500",
    "x": 25,
    "y": 104,
    "turn": -14,
    "delay": 70
  },
  {
    "points": "485,280 490,500 320,430",
    "x": -17,
    "y": 55,
    "turn": 16,
    "delay": 0
  },
  {
    "points": "490,500 500,600 0,600",
    "x": -50,
    "y": 129,
    "turn": -18,
    "delay": 35
  },
  {
    "points": "490,500 0,600 320,430",
    "x": -69,
    "y": 104,
    "turn": 6,
    "delay": 70
  },
  {
    "points": "485,280 320,430 165,290",
    "x": -52,
    "y": 24,
    "turn": -8,
    "delay": 0
  },
  {
    "points": "320,430 0,600 0,300",
    "x": -121,
    "y": 74,
    "turn": 10,
    "delay": 35
  },
  {
    "points": "320,430 0,300 165,290",
    "x": -103,
    "y": 27,
    "turn": -12,
    "delay": 70
  },
  {
    "points": "485,280 165,290 310,150",
    "x": -53,
    "y": -18,
    "turn": 14,
    "delay": 0
  },
  {
    "points": "165,290 0,300 0,0",
    "x": -138,
    "y": -38,
    "turn": -16,
    "delay": 35
  },
  {
    "points": "165,290 0,0 310,150",
    "x": -105,
    "y": -60,
    "turn": 18,
    "delay": 70
  },
  {
    "points": "485,280 310,150 470,105",
    "x": -20,
    "y": -46,
    "turn": -6,
    "delay": 0
  },
  {
    "points": "310,150 0,0 500,0",
    "x": -69,
    "y": -103,
    "turn": 8,
    "delay": 35
  },
  {
    "points": "310,150 500,0 470,105",
    "x": -19,
    "y": -88,
    "turn": -10,
    "delay": 70
  }
];

type CoverKind = 'ai' | 'cloud' | 'data' | 'core';

function coverKind(title: string): CoverKind {
  if (/database|data management/i.test(title)) return 'data';
  if (/cloud|devops/i.test(title)) return 'cloud';
  if (/\bai\b|machine learning/i.test(title)) return 'ai';
  return 'core';
}

const coverIcons = { ai: Cpu, cloud: Terminal, data: Database, core: Wrench };

function TechnologyArtwork({ kind }: { kind: CoverKind }) {
  return <svg viewBox="0 0 240 150" className="engineering-cover-art" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'ai' && <>
      <path d="M42 39L120 23 198 45 M42 39L120 75 198 45 M42 39L120 126 198 45 M42 75L120 23 198 108 M42 75L120 75 198 108 M42 75L120 126 198 108 M42 113L120 23 M42 113L120 75 M42 113L120 126" opacity=".48" />
      {[39,75,113].map(y => <circle key={y} cx="42" cy={y} r="8" fill="var(--bg-primary)" />)}
      {[23,75,126].map(y => <circle key={y} cx="120" cy={y} r="11" fill="var(--bg-primary)" />)}
      {[45,108].map(y => <circle key={y} cx="198" cy={y} r="8" fill="var(--bg-primary)" />)}
      <circle cx="120" cy="75" r="4" fill="currentColor" />
    </>}
    {kind === 'cloud' && <>
      <path d="M76 64H159a20 20 0 0 0 0-40h-3a31 31 0 0 0-59-6 23 23 0 0 0-21 46Z" fill="var(--bg-primary)" />
      <path d="M120 64V80H46V94M120 80V94M120 80H194V94" strokeDasharray="4 4" />
      {[20,94,168].map(x => <g key={x}><rect x={x} y="94" width="52" height="38" rx="4" fill="var(--bg-primary)" /><path d={'M'+(x+10)+' 106h32 M'+(x+10)+' 119h18'} /><circle cx={x+41} cy="119" r="2" fill="currentColor" /></g>)}
      <path d="M110 43h20m-10-10v20" />
    </>}
    {kind === 'data' && <>
      <path d="M120 18C89 18 66 28 66 41v67c0 13 23 23 54 23s54-10 54-23V41c0-13-23-23-54-23Z" fill="var(--bg-primary)" />
      <ellipse cx="120" cy="41" rx="54" ry="23" />
      <path d="M66 63c0 13 23 23 54 23s54-10 54-23M66 86c0 13 23 23 54 23s54-10 54-23M66 75H34v-18M174 75h32v18" />
      <rect x="22" y="38" width="24" height="19" rx="3" fill="var(--bg-primary)" /><rect x="194" y="93" width="24" height="19" rx="3" fill="var(--bg-primary)" />
      {[75,98,121].map(y => <circle key={y} cx="151" cy={y-7} r="2.5" fill="currentColor" />)}
    </>}
    {kind === 'core' && <>
      <path d="M120 36V56M120 56H59V79M120 56H181V79M59 99v20M181 99v20M59 119h122" strokeDasharray="4 4" />
      <rect x="85" y="12" width="70" height="25" rx="4" fill="var(--bg-primary)" /><path d="M105 19l-8 5 8 5m30-10 8 5-8 5m-12-10-5 10" />
      {[59,181].map(x => <g key={x}><rect x={x-28} y="79" width="56" height="26" rx="3" fill="var(--bg-primary)" /><path d={'M'+(x-17)+' 92h34'} /></g>)}
      {[59,120,181].map(x => <circle key={x} cx={x} cy="119" r="7" fill="var(--bg-primary)" />)}
    </>}
  </svg>;
}

function EngineeringCard({ category }: { category: SkillCategory }) {
  const [revealed, setRevealed] = useState(false);
  const listId = useId();
  const kind = coverKind(category.title);
  const CategoryIcon = coverIcons[kind];

  return (
    <div className="engineering-card rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 shadow-xs" data-kind={kind} data-revealed={revealed}>
      <h3 className="mb-4 pb-3 border-b border-[var(--border-subtle)]">
        <button type="button" className="engineering-card-trigger" aria-expanded={revealed} aria-controls={listId} onClick={() => setRevealed(value => !value)}>
          <span className="engineering-category-icon"><CategoryIcon size={18} aria-hidden="true" /></span>
          <span>{category.title}</span>
          {revealed ? <RotateCcw className="engineering-trigger-icon" size={16} aria-hidden="true" /> : <ChevronDown className="engineering-trigger-icon" size={16} aria-hidden="true" />}
          <span className="sr-only">{revealed ? ' — cover again' : ' — break glass to reveal technologies'}</span>
        </button>
      </h3>
      <div className="engineering-card-body">
        <ul id={listId} aria-hidden={!revealed} className="engineering-skill-list space-y-2.5">
          {category.skills.map(skill => <li key={skill.name} className="text-xs text-[var(--text-primary)] font-mono">{skill.name}</li>)}
        </ul>
        <div className="engineering-cover" aria-hidden="true">
          <TechnologyArtwork kind={kind} />
          <span className="engineering-cover-label">Click to break glass</span>
        </div>
        <svg className="engineering-glass" aria-hidden="true" focusable="false" viewBox="0 0 1000 600" preserveAspectRatio="none">
          {glassShards.map((shard, index) => (
            <polygon key={index} points={shard.points} style={{
              '--shard-x': shard.x * .6 + 'px',
              '--shard-y': shard.y * .6 + 'px',
              '--shard-turn': shard.turn + 'deg',
              '--shard-delay': shard.delay + 'ms',
            } as React.CSSProperties} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      </div>
    </div>
  );
}

export const Engineering: React.FC = () => {
  const { content } = usePortfolio();
  const { skillCategories } = content;

  return (
    <section
      id="engineering"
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {skillCategories.map(category => <EngineeringCard key={category.title} category={category} />)}
        </div>
      </div>
    </section>
  );
};
