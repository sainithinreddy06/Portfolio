import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Github, Linkedin } from '../common/SocialIcons';
import { Mail, Copy, Check, Code2, ExternalLink } from 'lucide-react';

function ContactHandshake() {
  const id = React.useId();
  return (
    <svg className="contact-handshake" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id+'-hand-a'} x1="0" y1="0" x2=".35" y2="1">
          <stop stopColor="var(--contact-hand-a-light)" />
          <stop offset="1" stopColor="var(--contact-hand-a-dark)" />
        </linearGradient>
        <linearGradient id={id+'-hand-b'} x1=".3" y1="0" x2=".7" y2="1">
          <stop stopColor="var(--contact-hand-b-light)" />
          <stop offset="1" stopColor="var(--contact-hand-b-dark)" />
        </linearGradient>
      </defs>
      <g className="contact-grip" stroke="var(--contact-hand-outline)" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
        {/* The forearms and clasp move together, maintaining the grip. */}
        <path d="M-30 78 L310 144 Q344 153 373 178 L408 219 L360 291 L295 268 L-30 201Z" fill="var(--contact-sleeve-a)" />
        <path d="M1030 68 L721 142 Q688 150 662 171 L620 218 L663 289 L727 262 L1030 194Z" fill="var(--contact-sleeve-b)" />
        <path d="M289 139 L344 153 L391 199 L346 280 L292 267Z" fill="var(--contact-cuff)" />
        <path d="M711 139 L656 155 L614 201 L658 280 L715 262Z" fill="var(--contact-cuff)" />
        {/* Far palm and forearm. */}
        <path d="M345 157 C377 163 394 183 417 186 C445 178 471 164 493 171 C527 180 548 199 571 220 L636 264 C649 278 645 295 628 303 C612 309 598 299 585 292 L554 273 C536 287 507 303 481 306 C452 310 427 297 403 281 C379 266 357 264 334 258Z" fill={`url(#${id}-hand-a)`} />
        {/* Near wrist and palm cross over the other hand. */}
        <path d="M659 157 C632 166 605 184 580 182 C558 180 541 167 516 169 C491 171 471 189 449 209 L416 237 C404 249 407 265 419 272 C431 280 444 274 458 263 L490 239 C503 233 514 233 526 240 L565 268 C584 282 606 290 627 281 C646 273 660 262 680 258Z" fill={`url(#${id}-hand-b)`} />
        {/* Rounded, overlapping fingers wrap around the opposing palm. */}
        <path d="M432 265 C442 253 458 255 469 266 L500 296 C510 307 508 321 497 327 C486 333 476 328 466 319 L433 289 C425 281 425 273 432 265Z" fill={`url(#${id}-hand-a)`} />
        <path d="M464 269 C475 257 489 261 501 273 L536 305 C547 316 545 332 533 338 C521 344 510 338 500 328 L465 296 C455 286 456 277 464 269Z" fill={`url(#${id}-hand-a)`} />
        <path d="M498 270 C508 258 523 262 535 273 L570 305 C583 317 579 333 568 339 C555 346 544 338 534 328 L500 297 C491 289 489 278 498 270Z" fill={`url(#${id}-hand-a)`} />
        <path d="M532 263 C544 253 557 258 569 269 L598 295 C610 307 608 321 596 328 C585 334 574 328 564 319 L534 291 C524 282 523 272 532 263Z" fill={`url(#${id}-hand-a)`} />
        {/* Thumb sits over the back of the other hand, with a soft knuckle crease. */}
        <path d="M570 183 C548 174 526 174 509 183 C492 191 478 204 461 217 L425 242 C415 250 417 261 426 267 C436 273 447 266 458 259 L493 235 C508 225 521 225 535 234 L566 255 C578 263 592 263 600 253" fill={`url(#${id}-hand-b)`} stroke="none" />
        <path d="M570 183 C548 174 526 174 509 183 C492 191 478 204 461 217 L425 242 C415 250 417 261 426 267 C436 273 447 266 458 259 L493 235 C508 225 521 225 535 234 L566 255 C578 263 592 263 600 253" fill="none" stroke="var(--contact-hand-outline)" />
        <g fill="none" stroke="var(--contact-hand-outline)" strokeWidth="1.3" opacity=".38">
          <path d="M378 187 Q392 201 395 220 M602 199 Q622 210 631 231 M447 282 L459 294 M480 289 L493 301 M515 290 L528 302 M550 285 L563 297 M515 194 Q531 188 548 192" />
        </g>
      </g>
    </svg>
  );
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
