import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Terminal, Cpu, Database, Wrench } from 'lucide-react';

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

export const Engineering: React.FC = () => {
  const section = useRef<HTMLElement>(null);
  const [glass, setGlass] = useState<'idle' | 'armed' | 'breaking' | 'revealed'>('idle');
  useEffect(() => {
    const element = section.current;
    if (!element || typeof IntersectionObserver === 'undefined' ||
        window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return;
    setGlass(current => current === 'revealed' ? current : 'armed');
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setGlass(current => current === 'revealed' ? current : 'breaking');
      timer = setTimeout(() => setGlass('revealed'), 1700);
    }, { threshold: 0.01 });
    observer.observe(element);
    return () => { observer.disconnect(); if (timer !== undefined) clearTimeout(timer); };
  }, []);
  const { content } = usePortfolio();
  const { skillCategories } = content;

  const categoryIcons = [
    <Cpu key="ai" className="w-4 h-4 text-[var(--accent-primary)]" />,
    <Terminal key="se" className="w-4 h-4 text-[var(--accent-secondary)]" />,
    <Database key="fs" className="w-4 h-4 text-[var(--color-success)]" />,
    <Wrench key="tools" className="w-4 h-4 text-[var(--color-warning)]" />,
  ];

  return (
    <section
      id="engineering"
      ref={section}
      data-glass={glass}
      onFocusCapture={() => setGlass('revealed')}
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
          {skillCategories.map((cat, idx) => (
            <div
              key={cat.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 hover:border-[var(--text-primary)]/50 transition-colors shadow-xs"
            >
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[var(--border-subtle)]">
                <div className="p-1.5 rounded-md bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                  {categoryIcons[idx % categoryIcons.length]}
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] tracking-wide">
                  {cat.title}
                </h3>
              </div>
              <ul className="space-y-2.5">
                {cat.skills.map((skill) => (
                  <li
                    key={skill.name}
                    className="text-xs text-[var(--text-primary)] font-mono"
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      {(glass === 'armed' || glass === 'breaking') && (
        <svg className="engineering-glass" aria-hidden="true" focusable="false" viewBox="0 0 1000 600" preserveAspectRatio="none">
          {glassShards.map((shard, index) => (
            <polygon key={index} points={shard.points} style={{
              '--shard-x': shard.x + 'px',
              '--shard-y': shard.y + 'px',
              '--shard-turn': shard.turn + 'deg',
              '--shard-delay': shard.delay + 'ms',
            } as React.CSSProperties} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      )}
    </section>
  );
};
