import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Github, Linkedin } from '../common/SocialIcons';
import { Mail, Copy, Check, Code2, ExternalLink } from 'lucide-react';

// Layered hand surfaces give the network a solid, illuminated form rather than a flat icon.
const handSurfaces = [
  { d: 'M-80 128 C80 143 185 166 294 173 C347 176 390 149 440 146 C492 142 534 174 563 215 L626 276 C644 296 635 322 611 327 C583 331 550 310 522 292 L469 271 C438 309 394 318 345 306 C297 294 262 276 216 268 L-80 246 Z', paint: 'left' },
  { d: 'M1280 -20 C1111 8 1007 49 892 87 L762 133 C718 148 688 153 652 148 C606 140 576 130 548 146 C520 163 498 183 475 204 L439 242 C425 259 431 276 450 280 C471 284 493 258 518 239 L555 219 C578 231 598 251 617 273 C648 302 693 301 731 274 C776 239 816 209 874 189 L1280 92 Z', paint: 'right' },
  { d: 'M408 270 C429 260 450 273 467 292 L503 334 C516 350 507 367 492 370 C478 373 468 362 456 350 L414 311 C396 295 394 280 408 270Z', paint: 'finger' },
  { d: 'M447 281 C461 269 479 277 494 292 L535 337 C551 355 545 377 528 382 C511 387 498 371 485 359 L446 319 C431 302 434 290 447 281Z', paint: 'finger' },
  { d: 'M488 282 C503 272 522 280 539 298 L573 336 C587 353 581 374 565 380 C548 386 537 372 524 359 L489 321 C474 306 475 291 488 282Z', paint: 'finger' },
  { d: 'M529 273 C545 263 562 271 579 288 L609 320 C625 338 619 355 602 361 C587 367 575 354 562 342 L529 309 C515 295 516 281 529 273Z', paint: 'finger' },
  { d: 'M323 185 C363 163 400 146 442 150 C478 154 509 172 536 187 L589 218 C610 230 615 250 603 263 C590 279 567 273 547 261 L499 238 L459 230 C429 247 402 254 371 243 C349 235 330 214 323 185Z', paint: 'thumb' },
  { d: 'M656 154 C616 140 580 141 548 159 L492 199 L455 232 C434 251 437 272 457 278 C477 284 496 261 517 244 L555 221 C575 223 597 239 618 256 C641 274 666 269 684 250 C707 225 700 177 656 154Z', paint: 'right' },
];
const contactNodes = Array.from({length: 27 * 13}, (_, i) => ({
  x: -20 + (i % 27) * 48 + Math.sin(i * 13.7) * 18,
  y: -15 + Math.floor(i / 27) * 42 + Math.cos(i * 8.9) * 17,
}));
const contactMesh = contactNodes.flatMap((p, i) => {
  const neighbors = [i % 27 < 26 ? i + 1 : -1, i + 27, i % 27 < 26 ? i + 28 : -1];
  return neighbors.filter(j => j >= 0 && j < contactNodes.length).map(j => {
    const q = contactNodes[j];
    return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  });
}).join(' ');
const contactSpecks = Array.from({length: 1450}, (_, i) => {
  const hash = (n: number) => { const v = Math.sin(n * 127.1 + 78.233) * 43758.5453; return v - Math.floor(v); };
  return { x: hash(i * 3 + 1) * 1240 - 20, y: hash(i * 3 + 2) * 460, r: .35 + hash(i * 3 + 3) * 1.15, alpha: .15 + hash(i * 5 + 4) * .75 };
});

function ContactHandshake() {
  const id = React.useId();
  const url = (key: string) => `url(#${id}-${key})`;
  return <svg className="contact-handshake" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id+'-left'} x1="0" y1="0" x2=".12" y2="1">
        <stop offset="0" stopColor="var(--contact-skin-rim)" />
        <stop offset=".22" stopColor="var(--contact-skin-mid)" />
        <stop offset=".65" stopColor="var(--contact-skin-deep)" />
        <stop offset="1" stopColor="var(--contact-skin-shadow)" />
      </linearGradient>
      <linearGradient id={id+'-right'} x1=".25" y1="0" x2=".55" y2="1">
        <stop offset="0" stopColor="var(--contact-skin-rim)" />
        <stop offset=".24" stopColor="var(--contact-skin-mid)" />
        <stop offset=".8" stopColor="var(--contact-skin-deep)" />
        <stop offset="1" stopColor="var(--contact-skin-shadow)" />
      </linearGradient>
      <linearGradient id={id+'-finger'} x1="0" y1=".25" x2="1" y2=".65">
        <stop stopColor="var(--contact-skin-shadow)" />
        <stop offset=".4" stopColor="var(--contact-skin-mid)" />
        <stop offset=".63" stopColor="var(--contact-skin-deep)" />
        <stop offset="1" stopColor="var(--contact-skin-shadow)" />
      </linearGradient>
      <linearGradient id={id+'-thumb'} x1=".1" y1="0" x2=".6" y2="1">
        <stop stopColor="var(--contact-skin-rim)" />
        <stop offset=".35" stopColor="var(--contact-skin-mid)" />
        <stop offset="1" stopColor="var(--contact-skin-shadow)" />
      </linearGradient>
      <radialGradient id={id+'-halo'}>
        <stop stopColor="var(--contact-mesh-signal)" stopOpacity=".45"/>
        <stop offset="1" stopColor="var(--contact-mesh-signal)" stopOpacity="0"/>
      </radialGradient>
      <clipPath id={id+'-hands'}>{handSurfaces.map(({d},i)=><path key={i} d={d}/>)}</clipPath>
    </defs>
    <g fill="none" stroke="var(--contact-mesh-ink)" strokeLinecap="round" strokeLinejoin="round">
      {Array.from({length: 25},(_,i)=><circle key={i} cx={(i*137)%1200} cy={(i*91)%460} r={15+(i%5)*11} fill={url('halo')} stroke="none" opacity=".16"/>)}
      <g opacity=".12"><path d={contactMesh} strokeWidth=".55" vectorEffect="non-scaling-stroke"/></g>
      {handSurfaces.map(({d,paint},i)=><path key={i} d={d} fill={url(paint)} stroke="var(--contact-skin-deep)" strokeWidth="1.5"/>)}
      <g clipPath={url('hands')}>
        <path d="M-20 155Q180 190 300 195T440 166M0 239Q210 260 318 281M1230 22Q1040 70 912 115T710 158M1210 126Q1000 170 840 217T685 263" stroke="var(--contact-skin-rim)" strokeWidth="3" opacity=".45"/>
        <path d="M390 184Q438 166 480 195M402 204Q442 184 478 211M508 225Q535 205 555 209M600 180Q636 171 659 194M431 306L448 322M477 313L493 330M519 312L536 329M559 301L576 318" stroke="var(--contact-skin-shadow)" strokeWidth="3" opacity=".65"/>
        {contactSpecks.map(({x,y,r,alpha},i)=><circle key={i} cx={x} cy={y} r={r} fill="var(--contact-mesh-signal)" stroke="none" opacity={alpha * .78}/>)}
        <path d={contactMesh} strokeWidth=".8" opacity=".62" vectorEffect="non-scaling-stroke"/>
        <path d={contactMesh} className="contact-mesh-signal" stroke="var(--contact-mesh-signal)" strokeWidth="1.6" vectorEffect="non-scaling-stroke"/>
        {contactNodes.map(({x,y},i)=><circle key={i} cx={x} cy={y} r={i%7===0?3:1.3} fill="var(--contact-mesh-signal)" stroke="none" opacity={.25+i%5*.14}/>)}
      </g>
      {contactNodes.filter((p,i)=>i%8===0&&p.y>75&&p.y<390).map(({x,y},i)=><g key={i} className="contact-mesh-node" style={{animationDelay: -(i%11)*.7+'s'}}><circle cx={x} cy={y} r="11" fill={url('halo')} stroke="none"/><circle cx={x} cy={y} r="2" fill="var(--contact-mesh-signal)" stroke="none"/></g>)}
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
