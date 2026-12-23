import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../../content';
import { Sun, Moon, X, Terminal, ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCommandPalette }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const { content, engineeringMode, toggleEngineeringMode, theme, toggleTheme } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();
  const indexButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = totalHeight > 0 ? Math.max(0, Math.min(1, currentScroll / totalHeight)) : 0;
      if (progress.current) progress.current.style.transform = `scaleX(${fraction})`;
      setIsScrolled(currentScroll > 20);
    };
    handleScroll();
    const resize = new ResizeObserver(handleScroll);
    resize.observe(document.body);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!indexOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    document.body.style.overflow = 'hidden';

    const getFocusableElements = () => Array.from(
      dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      ) || []
    );

    getFocusableElements()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIndexOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      if (indexButtonRef.current?.isConnected) {
        indexButtonRef.current.focus();
      } else {
        previouslyFocused?.focus();
      }
    };
  }, [indexOpen]);

  const handleNavClick = (sectionId: string) => {
    setIndexOpen(false);
    navigate('/#' + sectionId);
  };

  const allSections = [
    { num: '01', label: 'INTRO', target: 'hero', desc: 'Identity, Degree & Core Focus' },
    { num: '02', label: 'ABOUT', target: 'about', desc: 'Engineering Mindset & Personal Profile' },
    { num: '03', label: 'WORK', target: 'work', desc: 'Project spiral gallery' },
    { num: '04', label: 'ENGINEERING', target: 'engineering', desc: 'Technical Stack & Focus Areas' },
    { num: '05', label: 'ARCHITECTURE', target: 'architecture', desc: 'System Pipeline Diagrams & Ingestion Flows' },
    { num: '06', label: 'EXPERIENCE & EDUCATION', target: 'experience', desc: 'CBIT Education, Club Leadership & Competitions' },
    { num: '07', label: 'RESUME', target: 'resume', desc: 'Resume Viewer & Download' },
    { num: '08', label: 'CONTACT', target: 'contact', desc: 'Direct Channels (Email, GitHub, LinkedIn)' },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-[var(--accent-primary)] text-white font-medium text-xs rounded-md shadow-lg outline-none font-mono"
      >
        Skip to main content
      </a>
      <div
        className="fixed top-0 left-0 h-[2px] bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] z-50 w-full origin-left transition-transform duration-75"
        ref={progress}
        style={{ transform: 'scaleX(0)' }}
        aria-hidden="true"
      />
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-[padding] duration-200 border-b ${
          isScrolled
            ? 'bg-[var(--bg-primary)] border-[var(--border-subtle)] py-3'
            : 'bg-transparent border-transparent py-4'
        }`}
      >
        <div className="max-w-6xl mx-auto px-[clamp(1rem,3vw,2rem)] flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center max-[360px]:text-xs text-sm sm:text-base font-bold font-mono tracking-widest uppercase text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors focus-visible:outline-hidden"
            onClick={() => {
              if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
              }
            }}
          >
            {content.profile.wordmark}
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
            <nav className="hidden md:flex items-center gap-4 lg:gap-6 [&>*]:min-h-11 font-mono text-xs tracking-wider uppercase text-[var(--text-secondary)]">
              <button
                onClick={() => handleNavClick('about')}
                className="hover:text-[var(--text-primary)] transition-colors focus-visible:outline-hidden cursor-pointer"
              >
                ABOUT
              </button>
              <button
                onClick={() => handleNavClick('work')}
                className="hover:text-[var(--text-primary)] transition-colors focus-visible:outline-hidden cursor-pointer"
              >
                WORK
              </button>
              <button
                onClick={() => handleNavClick('engineering')}
                className="hover:text-[var(--text-primary)] transition-colors focus-visible:outline-hidden cursor-pointer"
              >
                ENGINEERING
              </button>
              <button
                onClick={() => handleNavClick('resume')}
                className="hover:text-[var(--text-primary)] transition-colors focus-visible:outline-hidden cursor-pointer"
              >
                RESUME
              </button>
              <a
                href={content.profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors focus-visible:outline-hidden inline-flex items-center gap-1 cursor-pointer"
              >
                <span>GITHUB</span>
                <span className="text-[10px] text-[var(--text-muted)]">↗</span>
              </a>
            </nav>
            <button
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'day' ? 'Night' : 'Day'} theme`}
              className="min-h-11 w-[5.25rem] shrink-0 justify-center px-2 py-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--border-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[11px] font-mono tracking-widest uppercase transition-colors flex items-center gap-1.5 focus-visible:outline-hidden cursor-pointer"
            >
              {theme === 'day' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>NIGHT</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[var(--color-warning)]" />
                  <span>DAY</span>
                </>
              )}
            </button>
            <button
              ref={indexButtonRef}
              onClick={() => setIndexOpen(true)}
              aria-expanded={indexOpen}
              aria-controls="site-index-dialog"
              aria-haspopup="dialog"
              aria-label="Open index menu"
              className="min-h-11 px-3 py-2 rounded-sm border border-[var(--text-primary)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)] text-[11px] font-mono tracking-widest uppercase font-semibold transition-all duration-150 focus-visible:outline-hidden cursor-pointer"
            >
              INDEX
            </button>
          </div>
        </div>
      </header>

      {indexOpen && (
        <div
          id="site-index-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Site Index Navigation"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65"
          onClick={() => setIndexOpen(false)}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            className="w-full max-w-2xl rounded-lg border border-[var(--border-card)] bg-[var(--bg-primary)] p-4 sm:p-8 shadow-sm text-[var(--text-primary)] overflow-hidden flex flex-col max-h-[90dvh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 max-[380px]:flex-wrap pb-4 border-b border-[var(--border-subtle)] mb-4 sm:mb-6">
              <div>
                <span className="text-xs font-mono text-[var(--accent-secondary)] tracking-widest uppercase block font-semibold">
                  SYSTEM DIRECTORY
                </span>
                <h2 className="text-xl font-bold font-mono tracking-tight text-[var(--text-primary)]">
                  SITE INDEX
                </h2>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={toggleEngineeringMode}
                  title="Toggle Engineering Mode"
                  className={`min-h-11 px-2.5 py-1.5 rounded text-[11px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                    engineeringMode
                      ? 'bg-[var(--accent-primary)]/20 border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>ENG MODE: {engineeringMode ? 'ON' : 'OFF'}</span>
                  </span>
                </button>
                <button
                  onClick={() => setIndexOpen(false)}
                  aria-label="Close index dialog"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <nav className="overflow-y-auto space-y-2 pr-1 flex-1 py-1">
              {allSections.map((sec) => (
                <button
                  key={sec.target}
                  onClick={() => handleNavClick(sec.target)}
                  className="w-full text-left p-3 sm:p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                    <span className="text-sm font-mono text-[var(--accent-primary)] font-bold tracking-widest shrink-0">
                      {sec.num} /
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-mono font-bold uppercase tracking-wider text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors break-words">
                        {sec.label}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] truncate hidden sm:block mt-0.5">
                        {sec.desc}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                </button>
              ))}
            </nav>

            <div className="pt-3 mt-3 sm:pt-4 sm:mt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <a
                  href={content.profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-[var(--text-primary)] transition-colors"
                >
                  GITHUB ↗
                </a>
                <span>·</span>
                <a
                  href={content.profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-[var(--text-primary)] transition-colors"
                >
                  LINKEDIN ↗
                </a>
                <span>·</span>
                <a
                  href={`mailto:${content.profile.email}`}
                  className="inline-flex min-h-11 items-center hover:text-[var(--text-primary)] transition-colors"
                >
                  EMAIL ↗
                </a>
              </div>
              <button type="button" className="min-h-11 text-xs hover:text-[var(--text-primary)]" onClick={() => { setIndexOpen(false); onOpenCommandPalette(); }}>Search pages and actions</button>
              <div className="hidden text-[10px] lg:block">
                PRESS <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">ESC</kbd> TO CLOSE
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
