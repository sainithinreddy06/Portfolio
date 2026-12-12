import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Github, Linkedin } from '../common/SocialIcons';
import { Mail, Copy, Check, Code2, ExternalLink } from 'lucide-react';

// Sample the supplied artwork itself so the original handshake stays recognizable.
function ContactParticles({ running }: { running: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef(running);
  const playback = useRef<() => void>(() => {});
  useEffect(() => { active.current = running; playback.current(); }, [running]);

  useEffect(() => {
    const element = canvas.current;
    const layer = element?.parentElement;
    const ctx = element?.getContext('2d');
    if (!element || !layer || !ctx) return;
    const source = new Image();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const forced = window.matchMedia('(forced-colors: active)');
    const particles: { x: number; y: number; ink: number; phase: number }[] = [];
    let width = 1, height = 1, frame = 0, last = 0, time = 0;
    let light = document.documentElement.classList.contains('light');
    let disposed = false;
    const hash = (n: number) => {
      const value = Math.sin(n * 127.1 + 78.233) * 43758.5453;
      return value - Math.floor(value);
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (forced.matches || particles.length === 0) return;
      const artWidth = light
        ? Math.min(width * 1.28, height * 2.48, 2112)
        : Math.min(width * 1.16, height * 2.4, 1920);
      const scale = artWidth / 520;
      const left = (width - artWidth) / 2;
      const top = height / 2 - 346 * scale * .56 + Math.sin(time * .48) * 2;
      ctx.fillStyle = light ? '#05090d' : '#57d5e4';
      for (const p of particles) {
        // Keep motion smaller than the spacing between pins so the fingers never deform.
        const x = left + (p.x + Math.sin(time * .9 + p.phase) * .32) * scale;
        const y = top + (p.y + Math.cos(time * .75 + p.phase) * .45) * scale;
        const size = light
          ? Math.max(.85, Math.min(3.7, scale * (.66 + p.ink * .48)))
          : Math.max(.75, Math.min(3.4, scale * (.58 + p.ink * .48)));
        ctx.globalAlpha = Math.min(1, (light ? .68 + p.ink * .8 : .48 + p.ink * .8) * (.94 + .06 * Math.sin(time * 1.2 + p.phase)));
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      width = Math.max(1, element.clientWidth);
      height = Math.max(1, element.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(4_000_000 / (width * height)));
      element.width = Math.max(1, Math.round(width * dpr));
      element.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(element.width / width, 0, 0, element.height / height, 0, 0);
      draw();
    };
    const tick = (now: number) => {
      if (!last || now - last >= 30) {
        time += last ? Math.min((now - last) / 1000, .06) : 0;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (particles.length && active.current && !document.hidden && !reduced.matches && !forced.matches) {
        frame = requestAnimationFrame(tick);
      } else draw();
    };
    source.onload = () => {
      if (disposed) return;
      const sample = document.createElement('canvas');
      sample.width = 520;
      sample.height = 346;
      const pixels = sample.getContext('2d');
      if (!pixels) return;
      try {
        pixels.drawImage(source, 0, 0, 520, 346);
        const data = pixels.getImageData(0, 0, 520, 346).data;
        for (let y = 90; y < 298; y++) {
          for (let x = 0; x < 520; x++) {
            // Match the existing crop, excluding the template heading and arrow.
            if (x >= 520 * .34 && x <= 520 * .66 && y < 346 * .40) continue;
            const i = y * 520 + x;
            const offset = i * 4;
            const ink = 1 - (data[offset] * .2126 + data[offset + 1] * .7152 + data[offset + 2] * .0722) / 255;
            if (ink < .08 || data[offset + 3] === 0 || hash(i) > .58 + ink * .4) continue;
            particles.push({ x: x + (hash(i + 1) - .5) * .55, y: y + (hash(i + 2) - .5) * .55, ink, phase: hash(i + 3) * Math.PI * 2 });
          }
        }
        if (particles.length < 100) return;
        resize();
        layer.dataset.particlesReady = 'true';
        sync();
      } catch {
        // Retain the existing image background if pixel sampling is unavailable.
      }
    };
    source.src = '/contact-reference.webp';
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const theme = new MutationObserver(() => { light = document.documentElement.classList.contains('light'); draw(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    forced.addEventListener('change', sync);
    playback.current = sync;
    resize();
    return () => {
      disposed = true;
      source.onload = null;
      playback.current = () => {};
      cancelAnimationFrame(frame);
      observer.disconnect();
      theme.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      forced.removeEventListener('change', sync);
      delete layer.dataset.particlesReady;
    };
  }, []);

  return <span className="contact-handshake" aria-hidden="true">
    <canvas className="contact-particle-canvas" ref={canvas} />
  </span>;
}

export const ContactSection: React.FC = () => {
  const { content } = usePortfolio();
  const { profile } = content;
  const [copied, setCopied] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');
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


  const handleCopyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser.');
      }
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setCopyMessage('Email address copied.');
    } catch {
      setCopied(false);
      setCopyMessage('Copy was unavailable. Please select the email address above.');
    }
    window.setTimeout(() => {
      setCopied(false);
      setCopyMessage('');
    }, 3000);
  };

  return (
    <section
      id="contact"
      ref={section}
      data-handshake-motion={inView && !motionPaused}
      aria-label="Contact Sai Nithin Reddy"
      className="py-20 sm:py-28 bg-[var(--bg-primary)] border-b border-[var(--border-subtle)]"
    >
      <ContactParticles running={inView && !motionPaused} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <EngineeringModeBadge
            componentName="ContactSection"
            notes="Direct Verified Channels · No Mock Contact Forms"
            className="mb-3"
          />
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
              08 / CONTACT
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
            LET&apos;S BUILD SOMETHING WORTH SHIPPING.
          </h2>
          <div className="border-b border-dashed border-[var(--border-subtle)] my-3 w-full" />
          <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] max-w-xl">
            I&apos;m open to meaningful engineering projects, collaborations and opportunities to build useful systems.
          </p>
          <button type="button" className="contact-motion-toggle" onClick={() => setMotionPaused(value => !value)}>{motionPaused ? 'Resume background motion' : 'Pause background motion'}</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl">
          <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] flex flex-col justify-between hover:border-[var(--text-primary)]/50 transition-colors shadow-xs">
            <div>
              <div className="p-2.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-[var(--accent-primary)] w-fit mb-3">
                <Mail className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Email</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 font-mono break-all line-clamp-1">
                {profile.email}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[var(--border-subtle)] flex items-center gap-2">
              <a
                href={`mailto:${profile.email}`}
                className="flex-1 min-h-11 text-center py-2 px-2.5 rounded-sm bg-[var(--text-primary)] hover:opacity-90 text-[var(--bg-primary)] text-xs font-mono tracking-wider uppercase font-semibold transition-opacity"
              >
                Send Email
              </a>
              <button
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--text-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                title="Copy email to clipboard"
              >
                {copied ? <Check className="w-4 h-4 text-[var(--color-success)]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p role="status" aria-live="polite" className="sr-only">{copyMessage}</p>
          </div>

          <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] flex flex-col justify-between hover:border-[var(--text-primary)]/50 transition-colors shadow-xs">
            <div>
              <div className="p-2.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-[var(--accent-secondary)] w-fit mb-3">
                <Github className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">GitHub</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 font-mono">
                sainithinreddy06
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[var(--border-subtle)]">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-11 text-center py-2 px-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-mono tracking-wider uppercase font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <span>View Profile</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              </a>
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] flex flex-col justify-between hover:border-[var(--text-primary)]/50 transition-colors shadow-xs">
            <div>
              <div className="p-2.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-[var(--color-success)] w-fit mb-3">
                <Linkedin className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">LinkedIn</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 font-mono truncate">
                sai-nithin-reddy-tadugam
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[var(--border-subtle)]">
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-11 text-center py-2 px-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--text-primary)] text-[var(--text-primary)] text-xs font-mono tracking-wider uppercase font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Connect</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              </a>
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] flex flex-col justify-between hover:border-[#FFA116]/50 transition-colors shadow-xs">
            <div>
              <div className="p-2.5 rounded-lg bg-[#FFA116]/10 border border-[#FFA116]/30 text-[var(--leetcode-text)] w-fit mb-3">
                <Code2 className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">LeetCode</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 font-mono truncate">
                {profile.leetcodeUsername || 'Nithinreddy_06'}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[var(--border-subtle)]">
              <a
                href={profile.leetcodeUrl || 'https://leetcode.com/u/Nithinreddy_06/'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-11 text-center py-2 px-2.5 rounded-sm border border-[#FFA116]/40 hover:bg-[#FFA116]/10 text-[var(--leetcode-text)] text-xs font-mono tracking-wider uppercase font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Solve</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--leetcode-text)]" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
