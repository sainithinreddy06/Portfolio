import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Github, Linkedin } from '../common/SocialIcons';
import { Mail, Copy, Check, Code2, ExternalLink } from 'lucide-react';

// Original wireframe handshake: two interlocking silhouettes and a triangulated data mesh.
const leftHand = 'M-40 178 L210 205 Q270 210 320 192 L397 160 Q421 153 444 168 L518 207 Q536 220 526 235 Q516 250 492 238 L446 219 L480 254 L540 291 Q558 304 547 320 Q536 334 518 324 L461 287 L509 331 Q523 345 510 357 Q498 368 481 355 L437 315 L470 358 Q480 371 466 380 Q453 389 438 373 L406 339 L425 373 Q433 387 419 395 Q405 403 393 385 L358 340 Q324 314 292 280 L-40 302 Z';
const rightHand = 'M1240 42 L920 123 L758 172 Q709 186 675 183 L608 161 Q583 152 559 165 L494 197 L449 242 Q434 257 447 272 Q459 284 477 271 L518 240 L549 230 L578 262 L548 293 Q532 310 544 325 Q555 336 569 327 L597 302 L568 340 Q557 354 570 365 Q582 374 596 361 L626 329 L605 367 Q598 382 613 389 Q627 393 638 377 L660 344 Q680 319 710 291 L752 249 L1240 165 Z';
const contactNodes = Array.from({length: 15 * 8}, (_, i) => ({
  x: -15 + (i % 15) * 88 + Math.sin(i * 13.7) * 28,
  y: 25 + Math.floor(i / 15) * 56 + Math.cos(i * 8.9) * 22,
}));
const contactMesh = contactNodes.flatMap((p, i) => {
  const neighbors = [i % 15 < 14 ? i + 1 : -1, i + 15, i % 15 < 14 ? i + 16 : -1];
  return neighbors.filter(j => j >= 0 && j < contactNodes.length).map(j => {
    const q = contactNodes[j];
    return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  });
}).join(' ');

function ContactHandshake() {
  const id = React.useId();
  return <svg className="contact-handshake" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id={id+'-left'}><path d={leftHand}/></clipPath>
      <clipPath id={id+'-right'}><path d={rightHand}/></clipPath>
    </defs>
    <g fill="none" stroke="var(--contact-mesh-ink)" strokeLinecap="round" strokeLinejoin="round">
      <g opacity=".28"><path d={contactMesh} strokeWidth=".55" vectorEffect="non-scaling-stroke"/>
        {contactNodes.map(({x,y},i)=><circle key={i} cx={x} cy={y} r={i%4===0?2.6:1.15} fill="currentColor" stroke="none"/>)}
      </g>
      {[{d:leftHand,clip:id+'-left'},{d:rightHand,clip:id+'-right'}].map(({d,clip},i)=><g key={i}>
        <path d={d} fill="var(--contact-hand-fill)" strokeWidth="1.7" vectorEffect="non-scaling-stroke"/>
        <g clipPath={`url(#${clip})`}>
          <path d={contactMesh} strokeWidth=".9" opacity=".8" vectorEffect="non-scaling-stroke"/>
          <path d={contactMesh} className="contact-mesh-signal" stroke="var(--contact-mesh-signal)" strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
          {contactNodes.map(({x,y},j)=><circle key={j} cx={x} cy={y} r={j%3===0?3.2:1.5} fill="var(--contact-mesh-signal)" stroke="none" opacity={.45+j%4*.13}/>)}
        </g>
      </g>)}
      <path d="M446 219L493 197 M477 271L518 240L549 230 M578 262L597 302 M597 302L626 329 M626 329L660 344 M358 340L406 339 M437 315L461 287" strokeWidth="1.2" opacity=".85" vectorEffect="non-scaling-stroke"/>
      {Array.from({length: 45},(_,i)=><circle key={i} className="contact-mesh-node" cx={340+(i*71)%420} cy={153+(i*43)%250} r={.8+(i%4)*.45} fill="var(--contact-mesh-signal)" stroke="none" style={{animationDelay: -(i%11)*.7+'s'}}/>)}
    </g>
  </svg>;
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
      <ContactHandshake />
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
