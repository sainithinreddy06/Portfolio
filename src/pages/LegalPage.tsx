import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePortfolio } from '../content';
import { legalRoutes } from '../content/legalRoutes';

const sections: Record<string, { heading: string; text: string }[]> = {
  '/privacy-policy': [
    { heading: 'Scope and operator', text: 'This personal portfolio presents educational and software engineering work. This notice concerns the portfolio, not separately hosted projects or external websites.' },
    { heading: 'Information processed', text: 'The website serves public portfolio content and stores display preferences and a public content cache in your browser. Hosting and media providers may process IP addresses, browser and request information for delivery, security and troubleshooting. The admin login uses IP addresses for abuse prevention. If you contact the owner by email, your email address, message and any information you choose to send are processed to respond. There is no public contact form or public account registration in this version.' },
    { heading: 'Purpose and service providers', text: 'Information is used to deliver the website, remember settings, protect the admin system and respond to enquiries. Render hosts the site; configured Supabase storage may deliver assets and portfolio content; GitHub supplies project information. Google Drive and other media hosts may receive network information when their media is requested. Optional Gemini resume parsing is an admin-only function and may send an uploaded resume to Google when configured. External profile and project links have their own privacy practices.' },
    { heading: 'Retention and security', text: 'Browser preferences remain until changed or cleared. The admin session expires after seven days or ends when the administrator signs out. Contact correspondence is retained as needed for the enquiry and applicable obligations. Provider logs are subject to provider settings and policies; no fixed provider retention period is asserted. Access controls and rate limiting help protect the administration system, but no system is completely secure.' },
    { heading: 'Your choices and requests', text: 'You can clear site data, avoid external media and contact the owner to ask about access, correction, deletion, withdrawal of consent or privacy concerns, where applicable. Requests may require proportionate identity verification. Please do not send sensitive information unnecessarily.' },
  ],
  '/terms-and-conditions': [
    { heading: 'Use of this portfolio', text: 'This is a personal educational and professional showcase, not a commercial service or a guarantee of project suitability. Do not interfere with the website, attempt unauthorized access or misuse its content.' },
    { heading: 'Project information', text: 'Project descriptions, prototypes, demonstrations and repository information are provided for illustration. Features and availability may change. Verify any important technical or performance claims independently before relying on them.' },
    { heading: 'Intellectual property', text: 'Original content belongs to its respective rights holders. Third-party software, icons, fonts, images and media remain subject to their applicable licences and permissions. Public availability is not permission to reuse copyrighted content. Repository-specific licences govern reuse of code where provided.' },
    { heading: 'External services and applicable law', text: 'External sites operate independently. These terms are subject to applicable law, including mandatory rights that cannot be excluded. They do not waive any rights you have under applicable law.' },
  ],
  '/cookie-policy': [
    { heading: 'Browser storage', text: 'The portfolio uses local storage for theme, engineering mode and a cache of public portfolio content. The admin login uses an essential HttpOnly session cookie.' },
    { heading: 'Third-party content', text: 'Google Drive video previews load after a playback choice. Project gallery images hosted on Google Drive or other external image hosts may load when the gallery is viewed. External media and image hosts may receive network information when content is requested. Their cookies and storage are controlled by their own policies and your browser settings.' },
    { heading: 'Managing storage', text: 'Use Cookie Preferences for guidance on clearing site data or your browser settings to block cookies and storage. Clearing data may reset display preferences or sign out the administrator. The reviewed application does not contain a dedicated advertising or analytics consent system.' },
  ],
  '/accessibility': [
    { heading: 'Our accessibility goal', text: 'The portfolio aims to follow WCAG 2.2 Level AA. This is an improvement target, not a certification or a claim that every page and embedded service has been independently audited.' },
    { heading: 'Available features', text: 'The site includes keyboard navigation, a skip link, visible focus styles, labelled controls and support for reduced motion in parts of the interface. Video captions are available when supplied for a project.' },
    { heading: 'Known limitations and feedback', text: 'Third-party video previews, individual project captions and downloadable documents may have accessibility limitations. If you encounter a barrier, contact the owner with the page and a description of the issue. An accessible alternative can be requested.' },
  ],
  '/cookie-preferences': [
    { heading: 'Essential and functional storage', text: 'Theme, engineering mode, public content cache and the admin session cookie support the site. There is no separate optional analytics or advertising toggle in the reviewed application.' },
    { heading: 'External media choices', text: 'Choose whether to open external media. Closing a Drive preview removes its embedded player. Browser settings govern third-party cookies and any data already stored by external providers.' },
    { heading: 'Clear your preferences', text: 'You can clear the portfolio’s non-authentication browser preferences below, or clear all site data using your browser settings.' },
  ],
};

export function LegalPage() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '');
  const route = legalRoutes.find(item => item.path === path);
  const { content } = usePortfolio();
  useEffect(() => {
    if (!route) return;
    const previous = document.title;
    document.title = route.title + ' | Portfolio';
    document.getElementById('legal-heading')?.focus();
    window.scrollTo(0, 0);
    return () => { document.title = previous; };
  }, [route]);

  if (!route) return null;
  return <article className="mx-auto max-w-3xl px-5 py-24 sm:px-8 sm:py-28">
    <Link to="/" className="inline-flex min-h-11 items-center underline text-[var(--text-secondary)]">Back to portfolio</Link>
    <h1 id="legal-heading" tabIndex={-1} className="mt-5 text-3xl sm:text-4xl font-bold">{route.title}</h1>
    <p className="mt-3 text-sm text-[var(--text-secondary)]">Last updated: 9 December 2026</p>
    {sections[path]?.map(section => <section key={section.heading} className="mt-8">
      <h2 className="text-xl font-semibold">{section.heading}</h2>
      <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">{section.text}</p>
    </section>)}
    {path === '/cookie-preferences' && <button type="button" className="mt-5 min-h-11 rounded border border-[var(--text-secondary)] px-4 py-2 font-medium" onClick={() => {
      try {
        for (const key of ['sai_nithin_theme_pref', 'sai_nithin_engineering_mode_v2', 'sai_nithin_portfolio_content_v3']) localStorage.removeItem(key);
        window.location.reload();
      } catch { window.alert('Storage could not be cleared. Use your browser site data settings.'); }
    }}>Reset display preferences and cache</button>}
    <section className="mt-10 border-t border-[var(--border-subtle)] pt-6">
      <h2 className="text-xl font-semibold">Contact</h2>
      <p className="mt-3 text-[var(--text-secondary)]">For privacy, copyright or accessibility concerns, use the portfolio contact email:</p>
      <a className="inline-flex min-h-11 items-center break-all underline" href={'mailto:' + content.profile.email}>{content.profile.email}</a>
    </section>
    <nav aria-label="Related policies" className="mt-6 flex flex-wrap gap-x-5 gap-y-2">{legalRoutes.filter(item => item.path !== path).map(item => <Link className="inline-flex min-h-11 items-center underline" key={item.path} to={item.path}>{item.title}</Link>)}</nav>
  </article>;
}
