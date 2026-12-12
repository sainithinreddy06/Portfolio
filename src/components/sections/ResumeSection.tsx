import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../content';
import { EngineeringModeBadge } from '../common/EngineeringModeBadge';
import { FileText, Download, ExternalLink } from 'lucide-react';
import { downloadResume, getResumeFileUrl } from '../../utils/resumeManager';

// Decorative low-poly paper flight, following the supplied resume reference.
const planeMesh = 'M485 203L511.4 216.9 M485 203L570 182.9 M511.4 216.9L537.9 230.7 M511.4 216.9L591.1 194.7 M511.4 216.9L570 182.9 M537.9 230.7L564.3 244.6 M537.9 230.7L628.6 209 M537.9 230.7L591.1 194.7 M564.3 244.6L590.7 258.4 M564.3 244.6L651.5 228.7 M564.3 244.6L628.6 209 M590.7 258.4L617.1 272.3 M590.7 258.4L668.7 233.4 M590.7 258.4L651.5 228.7 M617.1 272.3L643.6 286.1 M617.1 272.3L703.8 255.2 M617.1 272.3L668.7 233.4 M643.6 286.1L670 300 M643.6 286.1L728.6 266 M643.6 286.1L703.8 255.2 M670 300L728.6 266 M570 182.9L591.1 194.7 M570 182.9L655 162.7 M591.1 194.7L628.6 209 M591.1 194.7L678.3 176.7 M591.1 194.7L655 162.7 M628.6 209L651.5 228.7 M628.6 209L714.7 187 M628.6 209L678.3 176.7 M651.5 228.7L668.7 233.4 M651.5 228.7L733.6 209.3 M651.5 228.7L714.7 187 M668.7 233.4L703.8 255.2 M668.7 233.4L754.2 214.1 M668.7 233.4L733.6 209.3 M703.8 255.2L728.6 266 M703.8 255.2L787.1 232 M703.8 255.2L754.2 214.1 M728.6 266L787.1 232 M655 162.7L678.3 176.7 M655 162.7L740 142.6 M678.3 176.7L714.7 187 M678.3 176.7L766.1 158.6 M678.3 176.7L740 142.6 M714.7 187L733.6 209.3 M714.7 187L799.7 165.7 M714.7 187L766.1 158.6 M733.6 209.3L754.2 214.1 M733.6 209.3L815.8 188.9 M733.6 209.3L799.7 165.7 M754.2 214.1L787.1 232 M754.2 214.1L845.7 198 M754.2 214.1L815.8 188.9 M787.1 232L845.7 198 M740 142.6L766.1 158.6 M740 142.6L825 122.4 M766.1 158.6L799.7 165.7 M766.1 158.6L854 140.2 M766.1 158.6L825 122.4 M799.7 165.7L815.8 188.9 M799.7 165.7L883.4 145.1 M799.7 165.7L854 140.2 M815.8 188.9L845.7 198 M815.8 188.9L904.3 164 M815.8 188.9L883.4 145.1 M845.7 198L904.3 164 M825 122.4L854 140.2 M825 122.4L910 102.3 M854 140.2L883.4 145.1 M854 140.2L941.4 121 M854 140.2L910 102.3 M883.4 145.1L904.3 164 M883.4 145.1L962.9 130 M883.4 145.1L941.4 121 M904.3 164L962.9 130 M910 102.3L941.4 121 M910 102.3L995 82.1 M941.4 121L962.9 130 M941.4 121L1021.4 96 M941.4 121L995 82.1 M962.9 130L1021.4 96 M995 82.1L1021.4 96 M995 82.1L1080 62 M1021.4 96L1080 62 M670 300L667.1 309.3 M670 300L728.6 266 M667.1 309.3L664.3 318.6 M667.1 309.3L718.7 270.7 M667.1 309.3L728.6 266 M664.3 318.6L661.4 327.9 M664.3 318.6L724.6 289.3 M664.3 318.6L718.7 270.7 M661.4 327.9L658.6 337.1 M661.4 327.9L726 291.3 M661.4 327.9L724.6 289.3 M658.6 337.1L655.7 346.4 M658.6 337.1L712.1 302.2 M658.6 337.1L726 291.3 M655.7 346.4L652.9 355.7 M655.7 346.4L711.1 316.4 M655.7 346.4L712.1 302.2 M652.9 355.7L650 365 M652.9 355.7L711.4 321.7 M652.9 355.7L711.1 316.4 M650 365L711.4 321.7 M728.6 266L718.7 270.7 M728.6 266L787.1 232 M718.7 270.7L724.6 289.3 M718.7 270.7L777.8 236.3 M718.7 270.7L787.1 232 M724.6 289.3L726 291.3 M724.6 289.3L785.8 254.2 M724.6 289.3L777.8 236.3 M726 291.3L712.1 302.2 M726 291.3L782.6 259.4 M726 291.3L785.8 254.2 M712.1 302.2L711.1 316.4 M712.1 302.2L769.1 266.2 M712.1 302.2L782.6 259.4 M711.1 316.4L711.4 321.7 M711.1 316.4L772.9 278.4 M711.1 316.4L769.1 266.2 M711.4 321.7L772.9 278.4 M787.1 232L777.8 236.3 M787.1 232L845.7 198 M777.8 236.3L785.8 254.2 M777.8 236.3L838 202.8 M777.8 236.3L845.7 198 M785.8 254.2L782.6 259.4 M785.8 254.2L846.2 218.4 M785.8 254.2L838 202.8 M782.6 259.4L769.1 266.2 M782.6 259.4L838.6 227.5 M782.6 259.4L846.2 218.4 M769.1 266.2L772.9 278.4 M769.1 266.2L834.3 235.1 M769.1 266.2L838.6 227.5 M772.9 278.4L834.3 235.1 M845.7 198L838 202.8 M845.7 198L904.3 164 M838 202.8L846.2 218.4 M838 202.8L899.1 170.2 M838 202.8L904.3 164 M846.2 218.4L838.6 227.5 M846.2 218.4L905.6 182.3 M846.2 218.4L899.1 170.2 M838.6 227.5L834.3 235.1 M838.6 227.5L895.7 191.9 M838.6 227.5L905.6 182.3 M834.3 235.1L895.7 191.9 M904.3 164L899.1 170.2 M904.3 164L962.9 130 M899.1 170.2L905.6 182.3 M899.1 170.2L960.5 138.1 M899.1 170.2L962.9 130 M905.6 182.3L895.7 191.9 M905.6 182.3L957.1 148.6 M905.6 182.3L960.5 138.1 M895.7 191.9L957.1 148.6 M962.9 130L960.5 138.1 M962.9 130L1021.4 96 M960.5 138.1L957.1 148.6 M960.5 138.1L1018.6 105.3 M960.5 138.1L1021.4 96 M957.1 148.6L1018.6 105.3 M1021.4 96L1018.6 105.3 M1021.4 96L1080 62 M1018.6 105.3L1080 62 M650 365L676.1 370 M650 365L711.4 321.7 M676.1 370L702.3 375 M676.1 370L732.4 328.7 M676.1 370L711.4 321.7 M702.3 375L728.4 380 M702.3 375L760.6 333.3 M702.3 375L732.4 328.7 M728.4 380L754.6 385 M728.4 380L796.7 332.4 M728.4 380L760.6 333.3 M754.6 385L780.7 390 M754.6 385L815.3 346.6 M754.6 385L796.7 332.4 M780.7 390L806.9 395 M780.7 390L835.6 343.7 M780.7 390L815.3 346.6 M806.9 395L833 400 M806.9 395L868.3 351.7 M806.9 395L835.6 343.7 M833 400L868.3 351.7 M711.4 321.7L732.4 328.7 M711.4 321.7L772.9 278.4 M732.4 328.7L760.6 333.3 M732.4 328.7L792.4 283.3 M732.4 328.7L772.9 278.4 M760.6 333.3L796.7 332.4 M760.6 333.3L824.8 291.9 M760.6 333.3L792.4 283.3 M796.7 332.4L815.3 346.6 M796.7 332.4L858.1 288.4 M796.7 332.4L824.8 291.9 M815.3 346.6L835.6 343.7 M815.3 346.6L874 302.4 M815.3 346.6L858.1 288.4 M835.6 343.7L868.3 351.7 M835.6 343.7L903.6 303.4 M835.6 343.7L874 302.4 M868.3 351.7L903.6 303.4 M772.9 278.4L792.4 283.3 M772.9 278.4L834.3 235.1 M792.4 283.3L824.8 291.9 M792.4 283.3L853.5 237.9 M792.4 283.3L834.3 235.1 M824.8 291.9L858.1 288.4 M824.8 291.9L889.1 249.8 M824.8 291.9L853.5 237.9 M858.1 288.4L874 302.4 M858.1 288.4L918.3 245.4 M858.1 288.4L889.1 249.8 M874 302.4L903.6 303.4 M874 302.4L938.9 255.1 M874 302.4L918.3 245.4 M903.6 303.4L938.9 255.1 M834.3 235.1L853.5 237.9 M834.3 235.1L895.7 191.9 M853.5 237.9L889.1 249.8 M853.5 237.9L915.7 192.9 M853.5 237.9L895.7 191.9 M889.1 249.8L918.3 245.4 M889.1 249.8L953 206.9 M889.1 249.8L915.7 192.9 M918.3 245.4L938.9 255.1 M918.3 245.4L974.1 206.9 M918.3 245.4L953 206.9 M938.9 255.1L974.1 206.9 M895.7 191.9L915.7 192.9 M895.7 191.9L957.1 148.6 M915.7 192.9L953 206.9 M915.7 192.9L979.1 148.7 M915.7 192.9L957.1 148.6 M953 206.9L974.1 206.9 M953 206.9L1009.4 158.6 M953 206.9L979.1 148.7 M974.1 206.9L1009.4 158.6 M957.1 148.6L979.1 148.7 M957.1 148.6L1018.6 105.3 M979.1 148.7L1009.4 158.6 M979.1 148.7L1044.7 110.3 M979.1 148.7L1018.6 105.3 M1009.4 158.6L1044.7 110.3 M1018.6 105.3L1044.7 110.3 M1018.6 105.3L1080 62 M1044.7 110.3L1080 62';
const planeNodes = [[485,203],[564.3,244.6],[643.6,286.1],[628.6,209],[703.8,255.2],[678.3,176.7],[754.2,214.1],[740,142.6],[815.8,188.9],[883.4,145.1],[941.4,121],[995,82.1],[664.3,318.6],[655.7,346.4],[718.7,270.7],[712.1,302.2],[787.1,232],[782.6,259.4],[846.2,218.4],[899.1,170.2],[962.9,130],[676.1,370],[754.6,385],[833,400],[711.4,321.7],[796.7,332.4],[868.3,351.7],[824.8,291.9],[903.6,303.4],[853.5,237.9],[938.9,255.1],[895.7,191.9],[974.1,206.9],[1009.4,158.6],[1044.7,110.3],[1080,62]];
const paperPlanes = [
  { x: 80, y: 150, scale: .66, delay: -2 },
  { x: 280, y: 350, scale: 1.15, delay: -7 },
  { x: 420, y: 410, scale: .6, delay: -4 },
  { x: 900, y: 420, scale: .82, delay: -9 },
  { x: 1100, y: 265, scale: .45, delay: -5 },
  { x: 165, y: 245, scale: .32, delay: -10 },
];

function ResumeFlight() {
  return <svg className="resume-flight" viewBox="0 0 1200 500" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false" fill="none">
    <defs>
      <linearGradient id="resume-flight-ink" x1="485" y1="400" x2="1080" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="var(--resume-flight-ink)" />
        <stop offset=".72" stopColor="var(--resume-flight-ink)" />
        <stop offset="1" stopColor="var(--resume-flight-gold)" />
      </linearGradient>
    </defs>
    <g className="resume-flight-main" stroke="url(#resume-flight-ink)" strokeLinecap="round" strokeLinejoin="round">
      <path d="M485 203L1080 62L670 300L485 203ZM670 300L1080 62L650 365ZM650 365L1080 62L833 400Z" fill="var(--resume-flight-ink)" fillOpacity=".025" strokeWidth="1.4" />
      <path d={planeMesh} strokeWidth=".8" />
      {planeNodes.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="1.35" fill="var(--resume-flight-ink)" stroke="none" />)}
      <path d="M1040 86L1080 62L1049 102" stroke="var(--resume-flight-gold)" strokeWidth="1.8" />
    </g>
    {paperPlanes.map(({x,y,scale,delay},i) => <g key={i} transform={`translate(${x} ${y}) scale(${scale})`} stroke="var(--resume-flight-ink)" strokeWidth="1.15" strokeLinejoin="round">
      <g className="resume-flight-small" style={{ animationDelay: delay+'s' }}>
        <path d="M-74 9L72 -50L4 53L-21 21L-74 9ZM-21 21L72 -50L-11 31L-17 43Z" />
      </g>
    </g>)}
    <g className="resume-flight-particles" fill="var(--resume-flight-ink)">
      {Array.from({length: 64}, (_,i) => <circle key={i} cx={80+(i*137)%690} cy={175+(i*83)%300} r={.65+(i%4)*.3} opacity={.18+(i%5)*.1} />)}
    </g>
  </svg>;
}

export const ResumeSection: React.FC = () => {
  const { content } = usePortfolio();
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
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
  const resume = content.profile.resume;
  const resumeFileUrl = getResumeFileUrl(content);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDownloading(true);
    try {
      await downloadResume(content);
    } finally {
      setTimeout(() => setIsDownloading(false), 800);
    }
  };

  return (
    <section
      id="resume"
      ref={section}
      data-flight-motion={inView && !motionPaused}
      aria-label="Resume"
      className="py-20 sm:py-28 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <ResumeFlight />
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <EngineeringModeBadge
            componentName="ResumeSection"
            notes="Original Resume PDF"
            className="mb-3"
          />
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
              07 / RESUME
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Original Resume
          </h2>
          <div className="border-b border-dashed border-[var(--border-subtle)] my-2 w-full" />
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl">
            View or download my original resume.
          </p>
          <button type="button" className="resume-flight-toggle" onClick={() => setMotionPaused(value => !value)}>{motionPaused ? 'Resume background motion' : 'Pause background motion'}</button>
        </div>

        <div className="p-0 sm:p-2">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--accent-primary)] shrink-0 shadow-xs">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">
                  Sai Nithin Reddy — Resume
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Chaitanya Bharathi Institute of Technology (CBIT)
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Computer Science &amp; Engineering
                  {typeof content.profile.cgpa === 'number' && ` · CGPA: ${content.profile.cgpa.toFixed(2)}`}
                </p>
                {resume.isAvailable === false && (
                  <p role="status" className="text-xs text-[var(--text-secondary)] mt-1">
                    The original resume PDF is currently unavailable.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={resumeFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View original resume PDF in a new tab"
                className="px-5 py-2.5 rounded-sm bg-[var(--text-primary)] text-[var(--bg-primary)] font-mono text-xs tracking-wider uppercase font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-xs cursor-pointer focus-visible:outline-hidden"
              >
                <ExternalLink className="w-4 h-4" />
                <span>VIEW RESUME</span>
              </a>

              <button
                onClick={handleDownload}
                disabled={isDownloading}
                aria-label="Download original resume PDF"
                className="px-5 py-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--text-primary)] text-[var(--text-primary)] font-mono text-xs tracking-wider uppercase font-semibold transition-colors flex items-center gap-2 cursor-pointer focus-visible:outline-hidden shadow-xs disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-[var(--color-success)]" />
                <span>{isDownloading ? 'DOWNLOADING...' : 'DOWNLOAD RESUME'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
