import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { Github, Linkedin } from '../common/SocialIcons';
import { Mail, Copy, Check, Code2, ExternalLink } from 'lucide-react';

// Dense facets at the clasp transition into open, fragmented wireframes at the wrists.
const handSurfaces = [
  { d: 'M55 106 L121 132 L226 175 L345 216 L410 229 L456 205 L497 194 L544 200 L589 229 L625 269 L605 313 L554 337 L495 327 L446 302 L381 340 L322 366 L258 330 L186 288 L103 221 Z', tone: .58 },
  { d: 'M1145 105 L1077 130 L974 174 L864 208 L787 233 L745 219 L692 191 L643 190 L590 210 L536 251 L511 281 L535 300 L566 290 L603 260 L634 252 L676 282 L714 323 L765 341 L810 364 L874 331 L956 290 L1052 220 Z', tone: .68 },
  { d: 'M463 285 L487 272 L514 284 L553 323 L559 344 L545 362 L522 360 L477 323 L462 306 Z', tone: .42 },
  { d: 'M502 301 L524 287 L548 296 L590 338 L595 357 L579 377 L556 375 L512 337 L500 319 Z', tone: .37 },
  { d: 'M546 310 L568 294 L592 303 L633 343 L637 365 L620 384 L598 379 L555 343 L543 327 Z', tone: .30 },
  { d: 'M591 305 L613 292 L638 301 L675 335 L683 353 L668 373 L646 370 L603 338 L588 321 Z', tone: .36 },
  { d: 'M429 234 L465 209 L502 202 L541 210 L578 237 L620 258 L670 287 L707 315 L712 333 L696 348 L674 343 L629 312 L586 289 L544 267 L510 254 L481 266 L450 258 Z', tone: .83 },
  { d: 'M756 239 L719 211 L680 193 L641 194 L603 210 L568 237 L531 269 L517 286 L529 304 L550 306 L580 284 L614 257 L640 251 L675 269 L706 291 L735 287 L758 266 Z', tone: .64 },
];
const meshHash = (n: number) => {
  const v = Math.sin(n * 127.1 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};
function makeContactFacets() {
  const columns = 43, rows = 19;
  const points = Array.from({ length: columns * rows }, (_, i) => {
    const u = (i % columns) / (columns - 1);
    // Fine triangles near the handshake, larger ones toward the ends.
    const offset = u * 2 - 1;
    return {
      x: 600 + Math.sign(offset) * Math.pow(Math.abs(offset), 1.55) * 610 + (meshHash(i * 3 + 1) - .5) * 14,
      y: 70 + Math.floor(i / columns) * 20 + (meshHash(i * 3 + 2) - .5) * 16,
    };
  });
  const triangles: { points: string; x: number; y: number; shade: number; fill: boolean }[] = [];
  const add = (ids: number[], seed: number) => {
    const vertices = ids.map(i => points[i]);
    const x = vertices.reduce((sum,p) => sum+p.x,0)/3;
    const y = vertices.reduce((sum,p) => sum+p.y,0)/3;
    const core = Math.max(0, 1 - Math.abs(x - 600) / 470);
    triangles.push({
      points: vertices.map(p => p.x.toFixed(1)+','+p.y.toFixed(1)).join(' '),
      x, y, shade: meshHash(seed + 3000),
      fill: core > .63 || meshHash(seed + 6000) < core * core * .8,
    });
  };
  for(let row=0;row<rows-1;row++) for(let col=0;col<columns-1;col++) {
    const i=row*columns+col;
    if((row+col)%2===0) {
      add([i,i+1,i+columns],i*2);
      add([i+1,i+columns,i+columns+1],i*2+1);
    } else {
      add([i,i+1,i+columns+1],i*2);
      add([i,i+columns,i+columns+1],i*2+1);
    }
  }
  return { points, triangles };
}
const contactFacets = makeContactFacets();
const facetBounds = [
  [35,650,85,385], [490,1165,85,385], [440,580,250,380], [480,615,270,395],
  [525,655,280,405], [570,705,275,395], [410,730,180,370], [495,780,170,325],
];
const surfaceFacets = facetBounds.map(([left,right,top,bottom]) => contactFacets.triangles.filter(t => t.x >= left && t.x <= right && t.y >= top && t.y <= bottom));

function ContactHandshake() {
  const id = React.useId();
  return <svg className="contact-handshake" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <defs>
      {handSurfaces.map(({d},i)=><clipPath key={i} id={id+'-facet-'+i}><path d={d}/></clipPath>)}
      <clipPath id={id+'-hands'}>{handSurfaces.map(({d},i)=><path key={i} d={d}/>)}</clipPath>
    </defs>
    {handSurfaces.map(({d,tone},i)=><g key={i}>
      <path d={d} fill="var(--contact-facet-shadow)" fillOpacity={i<2?.035:.7} stroke="none"/>
      <g clipPath={`url(#${id}-facet-${i})`} stroke="var(--contact-mesh-ink)" strokeWidth=".65" strokeLinejoin="round">
        {surfaceFacets[i].map((t,j)=>{
          const core = Math.max(0,1-Math.abs(t.x-600)/470);
          const light = Math.max(0,Math.min(1,tone+(t.shade-.5)*.66-(t.y-260)*.0018));
          return <polygon key={j} points={t.points} fill={t.fill ? `color-mix(in srgb, var(--contact-facet-light) ${Math.round(light*100)}%, var(--contact-facet-shadow))` : 'none'} fillOpacity={t.fill?(.35+core*.6):0} strokeOpacity={.24+core*.48}/>;
        })}
      </g>
    </g>)}
    <g clipPath={`url(#${id}-hands)`} fill="var(--contact-mesh-ink)">
      {contactFacets.points.filter((p,i)=>i%3===0&&Math.abs(p.x-600)>155).map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={1+meshHash(i+900)*1.7} opacity=".8"/>)}
    </g>
    <g fill="var(--contact-mesh-signal)" stroke="var(--contact-mesh-ink)" strokeWidth=".65">
      {Array.from({length: 90},(_,i)=>{
        const side=i%2===0?-1:1;
        const x=600+side*(355+meshHash(i*5+1)*225);
        const y=95+meshHash(i*5+2)*235;
        return <g key={i} className="contact-mesh-node" style={{animationDelay: -(i%13)*.55+'s'}}>
          {i%4===0&&<path d={`M${x} ${y}l${side*18} -12`} fill="none" opacity=".5"/>}
          <circle cx={x} cy={y} r={.8+meshHash(i*5+3)*2.1} stroke="none"/>
        </g>;
      })}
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
