import React from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Terminal, Cpu, Database, Wrench } from 'lucide-react';

export const Engineering: React.FC = () => {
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
      aria-label="Engineering & Technologies"
      className="relative py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-precision-grid pointer-events-none select-none"
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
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

        <div className="engineering-inventory" aria-label="Technology inventory">
          <div><strong>{skillCategories.length}</strong><span>Focus areas</span></div>
          <div><strong>{skillCategories.reduce((count, category) => count + category.skills.length, 0)}</strong><span>Listed technologies</span></div>
          <span className="inventory-note">Grouped by discipline, not scored by percentage.</span>
        </div>
        <div className="engineering-board" aria-hidden="true">
          <svg viewBox="0 0 420 150" fill="none" stroke="currentColor" strokeWidth="1.45">
            <path d="M0 28h72v47h43M0 122h72V75M305 75h43V28h72M348 75v47h72" opacity=".65"/>
            <path d="M24 28h16m-8-8v16m-8 86h16m-8-8v16M380 28h16m-8-8v16m-8 86h16m-8-8v16" opacity=".8"/>
            <rect x="115" y="22" width="190" height="106" rx="8"/>
            <rect x="133" y="39" width="154" height="72" rx="3" opacity=".5"/>
            <path d="M167 57l-20 18 20 18m86-36 20 18-20 18M225 50l-30 50" strokeWidth="3"/>
            <path d="M145 22V9m22 13V9m22 13V9m22 13V9m22 13V9m22 13V9m22 13V9M145 128v13m22-13v13m22-13v13m22-13v13m22-13v13m22-13v13m22-13v13" opacity=".65"/>
            <g fill="currentColor" stroke="none"><circle cx="72" cy="28" r="3"/><circle cx="72" cy="122" r="3"/><circle cx="348" cy="28" r="3"/><circle cx="348" cy="122" r="3"/></g>
          </svg>
          <div className="engineering-board-label"><span>ENGINEERING WORKBENCH</span><span>TOOLS / SYSTEMS / SOFTWARE</span></div>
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
                <span className="engineering-count">{cat.skills.length}</span>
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
    </section>
  );
};
