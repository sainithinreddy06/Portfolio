# Portfolio audit · 13 December 2026

[Draft PR 55](https://github.com/sainithinreddy06/Portfolio/pull/55) · audit/post-design → main · base 77527ef8 · no release authorized

Phase 1 established the baseline and addressed the highest-priority request boundaries. Keep the PR in draft. The production security backlog remains open until verified on the relevant revision. This tracker governs the new 16-phase audit. Earlier work remains in [READINESS](docs/READINESS.md) and [SECURITY_AUDIT](SECURITY_AUDIT.md).

## Tracker

Use AGENTS.md throughout. Each phase records reproduction, implementation, tests, observed outcome, rollback and residual issues here. The later phase names are a working sequence pending the owner's detailed prompts.

| Phase | Scope | Exit evidence | State |
|---|---|---|---|
| 01 | Inventory, baseline, urgent hardening | Map, PR, CI, visual comparison and risk register below | Audited, release gated |
| 02 | Spacing, sizing and alignment | Responsive measurements, screenshots and browser regression checks below | Complete |
| 03 | Design consistency and usability | Navigation, feedback, matte surfaces, both themes | Implemented · manual coverage partial |
| 04 | Responsive layout | 23 emulated sizes, both themes, touch and reflow | Browser checks passed · physical devices open |
| 05 | Day and night themes | Contrast, persistence and screenshot comparisons | Implemented · manual coverage partial |
| 06 | Motion, scrolling and interaction | Chromium profiles and browser journeys | Implemented · hardware checks open |
| 07 | Mobile and touch | Navigation, gestures and rotation on phones | Pending |
| 08 | Components, TypeScript and typography | Dependency diff, contract tests and type scale | Pending |
| 09 | Accessibility | Keyboard, screen reader, reduced motion and axe | Pending |
| 10 | Motion and rendering | Frame traces, idle and cleanup checks | Pending |
| 11 | Work and media | Project links, dialogs, streaming and fallbacks | Pending |
| 12 | Admin and publishing | Fixture-based edit, sync, upload, rollback | Pending |
| 13 | Performance | Repeated mobile lab runs, cold/warm and field data where available | Pending |
| 14 | Discovery and privacy | Metadata, sitemap, policies, consent and embeds | Pending |
| 15 | CI and deployment parity | Fresh checks and preview API verification | Pending |
| 16 | Release review | Re-test all findings, record remaining risk and await owner approval | Pending |

## Phase 2 · Visual spacing and proportions · 13 December 2026

The owner's Phase 2 brief supersedes the provisional sequence. Security issues P0-01 and P0-02 remain release gates. All work stays on PR #55. No production edits.

| Observed before | Adjustment | Verification |
|---|---|---|
| P2-05 · At 820px the 340px portrait reached x830 in an 814px content area. Hero and nav gutters differed from later sections. | Constrain picture and image by their parent, retain the original aspect ratio and size caps. Share the 16–32px responsive inset. | Portrait measured 300×366 ending at x790. Hero CTA heights match at 44px. |
| P2-06 · Poster edges crossed the copy and Case Study link on desktop and tablet. | Give the rotating scene its own clipped viewport. Keep a 16px gap beside the details on desktop and a 12px gap above them below 1024px. Scale the active poster using both available width and height. | At 1280×720 the details end at x330 and the scene starts at x346. At 820×1024 the scene ends at y738 and copy starts at y750. Verified mobile dialog, wrapping and close control. Only the decorative orbit can crop at the edges. |
| P2-07 · Index header and engineering switch wrapped awkwardly at 320px. Footer icons measured 16px. | Compact header spacing, allow separate header rows and multiline labels, bound the palette by dynamic viewport height. Stack the footer through tablet and expand action targets. | Checked 320px index, keyboard dismissal, focus return and footer control heights. |
| P2-08 · Tablet handshake intersected body copy and contact rows. | Reposition and cap the artwork in the 768–1023px range. | Day preview at 820px shows the illustration above the description. Contact action rows remain aligned. |
| P2-09 · At 1365×820 the published PRAVAAH player was 576×324 with desktop controls wrapped onto two lines. | Size the control row by available player width. Remove redundant project title in compact controls and reduce gaps while retaining the buttons. | Live baseline playback confirmed on desktop and at 390px (331×186 video). Updated control layout tested in the compiled dialog with media requests blocked. |
| P3-03 · Login input, password reveal and submit had different heights. | Use 44px minimum targets and reserve 48px for password visibility. | Sign-in layout captured in both themes. Existing disposable admin session test retained. |

**Evidence.** [Before screenshots](https://github.com/sainithinreddy06/Portfolio/actions/runs/49142135624/artifacts/16687139089) use the Phase 1 application and expanded capture script. [After screenshots](https://github.com/sainithinreddy06/Portfolio/actions/runs/49142859860/artifacts/16688805809) include 104 images. [CI on 845c4785](https://github.com/sainithinreddy06/Portfolio/actions/runs/49142859860) passed 62 tests, typecheck, lint, audit, build, database and browser checks. [CodeQL](https://github.com/sainithinreddy06/Portfolio/actions/runs/49142859834) passed. Mobile lab CLS was 0 and LCP 3.27 s. Both archives are fixture renders retained for seven days. Compare matching theme, width and view filenames. Motion phase and selected items can differ.

The browser sweep covered header, eight home sections and footer at 320, 390, 768, 820, 1024, 1280 and approximately 1365 CSS pixels in both themes. No offscreen or intersecting control boxes among 46–51 visible links, buttons and fields per layout, excluding rotated posters checked separately. CI checks 56 route/theme/viewport combinations, including all five legal paths, sign-in, missing page and PRAVAAH. It also navigates all five sitemap studies. Axe runs on all home widths and the 390px secondary routes. Tests check the portrait, gallery separation, action bounds, footer and player geometry. Editorial spacing in About, Engineering, Architecture, Experience and Resume was retained.

**Limits.** Chromium emulation only. No physical device, exhaustive authenticated editor state review or production writes. The Vercel preview returned a host 404 on direct /admin and displayed a cached-data warning. Secondary-route checks used the Express build. A floating preview control was outside the app's fixed elements and was left unchanged. Revert the Phase 2 diff after be719487 on this branch to roll back. Keep the screenshot workflow from Phase 1.

## Phase 3 · UI consistency and interaction feedback · 13 December 2026

The owner specified design and usability for this phase. The provisional security review (alerts, asset visibility, auth, origin, quota, input and error handling) remains a release gate. No P0 is closed by visual testing.

- **P2-04** — Opening /#work could leave the introduction visible. Home now focuses the destination after the route mounts, clears the fixed header by 76px and respects reduced motion. Hero, index and search share router navigation. Test direct entry, Privacy → Contact and browser Back.
- **P2** — Work could suggest that a failed refresh succeeded. Public refresh reads published content only. A failed request keeps the saved list and offers Retry. Admin sync stays separate. Removed the stale grade from search. The preview showed the fallback in both themes, so fresh production data remains unverified.
- **P2** — Search was easy to miss without a keyboard. Added Search to the index and footer, improved selection and focus visibility, trimmed mobile metadata and added examples plus a clear action that restores focus. Resume modes expose selection and compact PDF controls. Unavailable actions are hidden in the resume section.
- **P3** — Replaced prominent blur and heavy overlay shadows with matte surfaces and existing theme borders. Preserved display type, mono labels, Lucide icons, intentional radii, spiral, particles, posters and contact artwork. Kept existing page-specific proportions and form styles. Admin notices announce outcomes, have named dismiss controls and share one cleanup timer. The error boundary offers reload.

### Evidence and limits

Manual mobile preview checks included the Work destination, day/night fallback, index, empty search and structured resume. Automated browser coverage includes landing sections, contact, footer, dialogs, project details, case-study routing, legal pages, missing route and admin. Authenticated editor checks use disposable data. Screenshots are samples. Individual hover, disabled, transient error and authenticated editing states were not all visually inspected. No physical-device or production write tests.

Rollback by reverting Phase 3 changes after fd16d7f on the audit branch. No migration or new dependency.

[CI cce360fa](https://github.com/sainithinreddy06/Portfolio/actions/runs/49144191332) passed 62 tests, 56 theme/viewport/route checks, five case studies, editor and accessibility checks. CodeQL passed. [122 screenshots](https://github.com/sainithinreddy06/Portfolio/actions/runs/49144191332/artifacts/16688469185) have limited retention. Initial network-idle timeout resolved by waiting for the destination itself. Mobile lab sample measured FCP 0.91s, LCP 3.47s, CLS 0 and blocking time 644ms. Carry loading and main-thread performance forward.

## Phase 4 · Responsive layout · 13 December 2026

The owner set Phase 4 to responsive design. The proposed Supabase migration, concurrent-write and recovery drills remain open before release.

| CSS viewport (width × height) | Both themes | Coverage |
| --- | --- | --- |
| 320×568, 360×800, 375×667, 390×844, 414×896, 480×854 | PASS | Narrow phones including editor regression |
| 600×960, 768×1024, 820×1180, 1024×1366 | PASS | Portrait and tablet breakpoints |
| 568×320, 667×375, 844×390, 1024×768, 1180×820 | PASS | Landscape and short index |
| 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1080 | PASS | Laptop through ultrawide |
| 390×640, 390×360 | PASS | Reduced available height |
| 320×568, 768×1024, 1280×720 | PASS | 125% root font size on public routes and sign-in |

Each standard size checks document and container overflow and visible control/text bounds on Home, five legal routes, five sitemap case studies, admin login and 404. Also measured the index, search, resume and six authenticated tabs with a disposable account. Gallery checks compare poster viewport and caption geometry. One inline video fixture covers 23 sizes and playsInline, with a separate 576×324 control test. No external stream or codec playback claim.

- **P2** — At 320px both themes pushed the editor outside the page. Wrap PDF actions, stack URL fields with Apply on phones and enlarge admin targets.
- **P2** — Below 601px tall the unpinned spiral retained an empty scroll track. Use the gallery height to drive rotation there. Keep drag, poster selection and the motion control. The short index scrolls as a single panel. Its social links now have 44px minimum height.
- **P3** — Request keyboard-aware layout resizing in supporting browsers and keep coarse-pointer text inputs at least 16px. Retain the browser's default safe viewport and user zoom.

[Browser run](https://github.com/sainithinreddy06/Portfolio/actions/runs/49145567602) · [130 screenshots](https://github.com/sainithinreddy06/Portfolio/actions/runs/49145567602/artifacts/16690035371) (limited retention). No reported bounds failures. The check now rejects regressions. The initial reduced-motion probe expected rotating actions in the static list. The rotation sweep now uses normal motion and the separate reduced-motion check remains.

Chromium emulation only. Touch checks covered cursor fallback, index, project opening and rotation, a focused email input after reducing height and 2× pinch scale. Manual preview samples included 320px Work, landscape navigation and both contact themes. Contact uses email links. Representative screenshots do not prove every animation frame, text truncation or hit area. Physical phones, Safari/Firefox, nonzero notch insets, actual browser chrome and virtual keyboards, desktop zoom UI and live admin edits remain unverified. No changes to the artwork or production data. Roll back Phase 4 commits after 3722f3eb and rerun CI.

## Phase 5 · Day and night themes · 14 December 2026

The requested theme review takes the provisional Phase 5 slot. Component contracts remain on the Phase 8 checklist.

| Priority | Reproduction and change | Result |
|---|---|---|
| P2 Medium | Open Backup & Export in day mode. Axe measured 3.83:1 on the reset action. Darkened the danger token and adjusted muted text and placeholder colors. Restricted the night chapter override to night. | No confirmed failures across 50 Chromium color-contrast scans after the change. |
| P2 Medium | Inspect field edges against raised surfaces. Use a dedicated control border instead of a decorative divider. | Day #777d84 on #eae6dd measures 3.34:1. Night #748195 on #0e131d measures 4.71:1. |
| P2 Medium | Switch themes and reload against the opposite system setting. Previously a default night choice could be saved automatically. | Resolve the palette before React, save explicit choices only, handle storage exceptions and synchronize browser chrome and native controls. Existing saved choices still win, including old defaults. System preference is sampled on load. |
| P2 Medium | Compare desktop Work copy over moving smoke and white video controls over bright frames. | Taper canvas opacity beneath the left column from 1024px up. Keep the posters independent. Strengthen the player backing from the end of its top padding and use light focus outlines. |
| P3 Low | Compare header geometry while swapping the theme label. | Reserve label space and avoid competing root transitions. The browser compares x position, width and height of header buttons and sections. |

**Evidence** · [Before, 176 PNGs](https://github.com/sainithinreddy06/Portfolio/actions/runs/49305831467/artifacts/16761017768) · [After, 176 PNGs](https://github.com/sainithinreddy06/Portfolio/actions/runs/49308213544/artifacts/16763570723). GitHub retains these archives temporarily. Run the browser check with PORTFOLIO_SCREENSHOTS set to reproduce. Each theme covers home, five policy/preferences pages, five case studies, admin sign-in, missing route, six disposable editor views, search and empty results, Index, résumé, project details and the inline player. No production data was changed.

The after archive caught a transient mismatch in the player dialog during theme switching. A follow-up synchronizes article and dialog backgrounds, checks their computed colors immediately and waits for remaining CSS transitions before capturing the player. The storage regression also simulates denied preference reads and writes.

**Visual review** · Reviewed public desktop samples in both palettes. About retains warm pin particles. The spiral carries the fog and steam. Contact uses a moving silver handshake. Preserved both treatments. Browser checks exercise canvas drawing, theme initialization, reload, switching, cursor, overlays, reduced motion and responsive geometry.

**Open verification** · Automated checks leave image and composited backgrounds for manual review. Counts in the contrast logs include repeat nodes across states. This is partial WCAG AA evidence. The offline video fixture exercises retry and controls. Verify bright live footage, opening and transition frames, notifications, private editor states and physical devices separately. Roll back Phase 5 by reverting its commits in reverse order through the coverage change after 38cab884.

## Phase 6 · Motion, scrolling and interaction · 14 December 2026

[Baseline Chromium run](https://github.com/sainithinreddy06/Portfolio/actions/runs/49310334670) · [After](https://github.com/sainithinreddy06/Portfolio/actions/runs/49311974077) · [Before screenshots](https://github.com/sainithinreddy06/Portfolio/actions/runs/49310334670/artifacts/16763791040) · [After screenshots](https://github.com/sainithinreddy06/Portfolio/actions/runs/49311974077/artifacts/16765241039)

**Method** · Run the compiled app with the disposable CI browser fixture. Search the check log for Motion. At 1365×820 in day mode, wait 500 ms per state and sample roughly 1.2 s. Count stage and track rectangle reads, canvas clears and browser animation callbacks. Chromium DevTools metrics supply page-wide LayoutCount and TaskDuration deltas. The profile hooks exist in the test document only. Task time varies by runner and includes the probe. Browser callbacks do not measure presented frames or GPU load.

| Scenario | Before | After |
|---|---|---|
| Scroll 2 px per frame above Work | 142 spiral reads, 70 layouts, 418 ms tasks | 0 reads, 12 layouts, 418 ms tasks |
| About centered | 23 paints, 268 ms tasks | 24 paints, 356 ms tasks |
| Work centered | 70 paints, 70 callbacks, 1232 ms tasks | 37 paints, 73 callbacks, 878 ms tasks |
| Work paused | 0 paints, 117 ms tasks | 0 paints, 146 ms tasks |

**Findings and changes**

- P2 Medium · Scrolling above Work still measured the spiral. Subscribe to passive scroll and resize only while the stage intersects. Cancel queued frames on exit. Cache drag travel per gesture and retain native vertical touch panning. Header progress uses a clamped scale and body resize observation instead of React width updates.
- P2 Medium · Keep the poster's 45% enlargement and depth lift using centered transforms. Caption sizing still follows the active poster. Ambient canvas painting targets about 30 Hz independently of scrolling. Pointer coordinates are projected once per paint. Pause, hidden tabs, forced colors and reduced motion gate the loop.
- P2 Medium · Work previously baked night textures on mount and also baked day textures for light visitors. Generate only the visible palette, reuse integer noise samples and skip transparent corners. An isolated comparison of 10 generated 192×192 textures found identical alpha and RGB at every nontransparent pixel. RGB can differ at zero alpha. About and Experience also skip hidden or offscreen drawing. Engineering rain, architecture workflow, résumé network and Contact handshake retain their existing visibility and pause controls.
- P3 Low · Reuse the video inactivity timer during pointer movement. Keep native media cursors and the browser-managed custom CSS pointer on eligible controls. Repeated Contact copy attempts supersede stale results and cancel pending feedback on unmount. Résumé buttons reset when download preparation finishes, removing delayed resets.

**Interaction coverage** · Browser assertions check active poster scale and stable layout width, scroll selection, double activation with Escape twice, rapid Work → Résumé → About focus, Index and search, reduced motion, touch, rotation, theme switching and cursor fallback on the project video and fullscreen fixture. The public entry uses a loading status, hash navigation and local feedback. No separate opening movie or standalone notifications panel was found. Hover, page loading, CSS transitions and feedback received source review. The browser suite does not capture every transition frame.

**Limitations** · Mobile Lighthouse recorded LCP 3.25 → 3.19 s, CLS 0.083 → 0 and total blocking time 192 → 170 ms. An [intermediate run](https://github.com/sainithinreddy06/Portfolio/actions/runs/49311259623) reached 498 ms blocking before texture deferral. About and paused task times increased. Repeat on matched devices before inferring a site-wide speedup. No physical devices, OS cursor tracking, live streaming, GPU counters, long-session heap snapshots or production CPU measurements. The cursor freeze did not reproduce in emulation. Keep hardware playback, background-tab soak tests and frame traces open for Phase 10. Roll back Phase 6 in reverse commit order through 86dcb9da, retaining Phase 5 at 2e3c2465.

## Findings and decisions

P0 Critical blocks release pending triage. P1 High needs correction before release. P2 Medium affects reliability, access or speed. P3 Low covers maintainability. Scanner severity indicates review priority, not proof of exploitation.

| ID | Evidence and impact | Action and verification |
|---|---|---|
| P0-01 | [Code scanning on main](https://github.com/sainithinreddy06/Portfolio/security/code-scanning) showed nine critical outbound-request findings in githubService (#10, #17–18, #21–24, #81–82). Hosts were fixed, but redirect handling differed across requests. | Added repository segment checks, encoded branch components and rejected redirects on GitHub metadata and raw reads. Existing positive integer deployment checks retained. Offline mocks and publication tests passed. Reconcile scanner paths before release. |
| P0-02 | #63–64 flag poster request type confusion. Existing route already checked Buffer and MIME. | Narrow unknown body before reading byteLength, repeat Buffer check inside signature validator. Existing HTTP tests cover unauthorized, malformed, oversized and mismatched media. No confirmed bypass. |
| P1-01 | 18 High on main. README host substring checks #25–35, DOM handling #68–69, file paths #12–14 and #50–51. | README now uses the same parsed HTTPS host policy as verification, including Netlify. No alerts dismissed. Validate remaining DOM and path flows with isolated fixtures. |
| P1-02 | Three legacy public buckets still contain objects. Public media may be intentional. No evidence here establishes that all are approved for publication. | Review intended visibility and references before any migration. Do not delete or change bucket visibility automatically. |
| P1-03 | Audit Vercel preview showed cached repository notice at Work while Render displayed live content without that notice. | Treat preview as visual only until API origin, CORS and response contract are verified. Never point a preview editor at production for tests. |
| P2-01 | Production 1280×720 clipped the wrapped GitHub Repo action below the Work stage. Fixed percentage top competed with variable copy height. | Bottom-anchor the details with 1rem clearance, preserving artwork and action order. Preview screenshot showed all three actions. Added bounds check in both themes. |
| P2-02 | Mobile LCP above 2.5 s in both lab runs. Blocking time varied substantially. Render presented its wake screen first. | Measure cold start independently, profile homepage work and repeat runs before attributing a regression. |
| P2-03 | Three Medium redirect findings #11, #15, #16. Dependabot alerts disabled despite update config. | Review signed redirect destinations, enable alert monitoring only with approval. Secret scanning showed 0 open and 0 closed. |
| P2-04 | Direct preview /#work retained the hash but showed Hero in the captured frame. | Fixed on audit branch in Phase 3. Direct entry and return navigation tested. |
| P3-01 | server.ts combines middleware, endpoints, metadata and startup. AdminPage combines editing and asset flows. Work rules override earlier declarations. | Separate only when changing a tested boundary. Avoid wholesale rewrites. |
| P3-02 | Optional pdf-parse import is absent from manifest. Static public sitemap overlaps Express generation. README tree omits current scene modules. | Check extraction fidelity and sitemap parity before removing fallback paths. No runtime dependency proved unused. |

## Verification

[CI 49140720713](https://github.com/sainithinreddy06/Portfolio/actions/runs/49140720713) on 745deda8 passed typecheck, lint, npm audit, 62/62 tests (0 skipped), production build, client leakage check, Gitleaks, disposable PostgreSQL permissions, and browser tests. [CodeQL 49140720709](https://github.com/sainithinreddy06/Portfolio/actions/runs/49140720709) completed successfully. Workflow success does not close the 32 open main alerts. Two new tests also passed locally with Node 26.13.1. Full suite ran on Actions Node 22 because local Git DNS was unavailable.

| Mobile Lighthouse lab | [Prior PR 54](https://github.com/sainithinreddy06/Portfolio/actions/runs/49021768253) | PR 55 first passing run |
|---|---:|---:|
| FCP | 1,044 ms | 981 ms |
| LCP | 3,180 ms | 3,192 ms |
| CLS | 0 | 0 |
| Total blocking time | 271 ms | 540 ms |
| Transfer | 322,013 B | 322,017 B |
| Requests | 15 | 15 |

Single runs against compiled Express with disposable data, not field measurements. No INP or Render latency percentile inferred. Current transfer gate is 450,000 bytes. Entry JS 92.95 kB gzip, HomePage 35.35 kB gzip. Check repeatability before changing budgets.

Browser evidence includes production Work and preview Hero/Work at 1280×720, eight sections and four canvases. CI checked light and dark home at 390 and 1365 × 820, mobile case study, admin and 404, axe, skip link, palette, five case studies and authenticated resume editor using fixtures. No real phone or live admin writes.

[Repeat CI on eebd84c4](https://github.com/sainithinreddy06/Portfolio/actions/runs/49141097678) passed all jobs with screenshot capture enabled. [Download the visual baseline](https://github.com/sainithinreddy06/Portfolio/actions/runs/49141097678/artifacts/16687269136) within seven days. CI captures only public fixture Home and Work views at both widths and themes. Run the browser step with PORTFOLIO_SCREENSHOTS set to a dedicated output folder to regenerate. Repeat LCP 3,249 ms, FCP 906 ms, CLS 0, TBT 571 ms, 322,017 bytes over 15 requests. [Repeat CodeQL](https://github.com/sainithinreddy06/Portfolio/actions/runs/49141097662) passed. Treat the two higher blocking-time samples as a follow-up, not a causal diagnosis.

## Architecture and repository coverage

Compared the GitHub tree with the main-revision graph and source imports. All 49 src files, 11 server modules and server.ts were included. Reviewed code, configuration, docs, tests and file roles. Binary assets and private content were inventoried without extracting personal records. The map below includes local type imports and lazy imports. HTTP, DOM events, context and external providers are described separately.

- Root index.html and public/theme-init.js bootstrap the SPA. main.tsx clears obsolete tokens and mounts React 19. App wraps BrowserRouter in PortfolioProvider and places navigation, palette, resume modal and footer around lazy pages with Suspense and an error boundary. usePortfolio provides editor, loading, sync and content state. There is no separate hooks directory.
- / renders Hero → About → SelectedWork → Engineering → Architecture → ExperienceEducation → ResumeSection → ContactSection. Motion, CSS and canvas drive presentation. The Work dialog uses ProjectShowcase and inline video. /work/:slug uses CaseStudyPage. /admin loads AdminPage. /privacy-policy, /terms-and-conditions, /cookie-policy, /accessibility and /cookie-preferences share LegalPage. Unknown paths use NotFoundPage. Express handles initial metadata and 404 status in production.
- src/services/apiResponse maps API and resume URLs and carries session requests. The provider requests /api/portfolio, falls back to bundled content, and verifies admin state before requesting sync. Admin uses project forms, photo and resume history, poster uploads and video authorization/finalization. Server validation shares types, poster, video and legal rules with the client.
- Express 5 applies security headers, allowed origins, 240 requests/minute limit, session origin and header checks, per-operation quotas and bounded body parsers. Health, readiness, login, logout and verify precede store-dependent routes. Scrypt and HMAC support authentication. Login cookies are HTTP-only and secure in production. Error handling and API 404 precede static fallback.
- Public reads cover portfolio, projects, GitHub projects, photo/resume metadata and delivery, managed assets and videos. Admin routes cover storage health, private portfolio, save/reset, history, rollback, version deletion, uploads, GitHub status/sync and resume parse/apply. Webhooks verify signatures. githubPublication coordinates visibility checks and githubService reads public repository metadata. resumeService optionally calls Gemini. discovery supplies project metadata, sitemap and llms.txt.
- Supabase uses server REST and Storage calls without a client SDK. Live metadata confirmed public.portfolio_state (id text, state jsonb, updated_at timestamptz), RLS enabled and no direct anon/authenticated grants in the returned grant list. Service role has broad table privileges. portfolioStore checks previous revision, rejects concurrent/stale saves, and uses temporary file plus rename locally. supabase/migrations and tests/portfolio-privileges.sql cover access controls.
- Private portfolio-private-assets (15 MiB) handles new managed files. Private project-video-staging (50 MiB) holds staged and verified objects with signed reads. Legacy public portfolio-files, portfolio-assets and project-videos held 3, 1 and 1 objects respectively at inspection. No object bodies or credentials retrieved for this check.
- data contains the seed snapshot, photo and PDF. public contains optimized portraits, contact artwork, icons, social preview, static resume, manifest, robots, sitemap and ownership files. docs covers privacy/accessibility, upload, readiness and discovery. .agents vendors Ponytail, .claude defines local launch, .github holds workflows and Dependabot. Root security docs, ignore rules, metadata, lockfile and strict bundler TS, Babel ESLint and Vite settings support the build.
- Vite uses React and Tailwind plugins, disabled production source maps and an explicit VITE_API_ORIGIN definition. esbuild packages the Express entry with external dependencies. npm start runs the production bundle. npm run preview serves Vite assets only. scripts checks browser, media, client output and deployed security. tests uses a loopback publication server with fixture fetches, API, storage, auth, discovery, geometry and media tests.
- Environment names reviewed against .env.example, with values omitted. Admin email, password/hash, session secret and cookie policy remain server-side alongside GitHub identity/token/webhook secret, Gemini key, Supabase URL/service key/bucket names, APP_URL, allowed origins, CSP, port and runtime controls. Browser tooling uses isolated paths. No live secret comparison performed.

## Deployment and rollback

[Render](https://sai-nithin-portfolio.onrender.com/) is the owner-designated production URL. No render.yaml or vercel.json on main. Render dashboard commands and exact deployed SHA were unavailable. Vercel independently labeled main 77527ef8 production and preview/vercel 563d9e9a preview. GitHub comparison showed 168 ahead and 14 behind for preview/vercel. Use the PR deployment for review, not a merge of the divergent branch. Confirm API origin and approved cross-origin behavior before making a parity claim.

Changes are branch-only. To roll back, revert the affected commits on the audit branch, rerun CI and compare the same viewports. No schema, data, account settings or production environment changes are needed. Do not merge without owner approval.

## Direct application import map

Targets omit src/ and components/ for brevity. A dash means no local source import. External packages are tracked in package.json and package-lock.json. This is a static source map, not a runtime call trace.

| Source | Direct local targets |
|---|---|
| server.ts | server/githubService.ts, server/githubPublication.ts, server/resumeService.ts, server/portfolioStore.ts, server/authService.ts, server/assetManager.ts, server/cloudStorage.ts, content/posterUpload.ts, content/legalRoutes.ts, content/projectVideo.ts, server/projectVideoStorage.ts, server/portfolioValidation.ts, server/discovery.ts |
| server/assetManager.ts | content/posterUpload.ts, server/portfolioStore.ts, content/types.ts, server/cloudStorage.ts |
| server/authService.ts | server/portfolioStore.ts |
| server/cloudStorage.ts | server/portfolioStore.ts |
| server/discovery.ts | content/types.ts |
| server/githubPublication.ts | content/portfolioData.ts, content/types.ts, server/githubService.ts, server/portfolioStore.ts |
| server/githubService.ts | — |
| server/portfolioStore.ts | server/portfolioValidation.ts, content/types.ts, content/portfolioData.ts, server/githubService.ts, server/types.ts |
| server/portfolioValidation.ts | content/types.ts, content/projectVideo.ts |
| server/projectVideoStorage.ts | server/cloudStorage.ts, server/portfolioStore.ts, content/videoUpload.ts |
| server/resumeService.ts | content/types.ts, server/types.ts |
| server/types.ts | content/types.ts |
| src/App.tsx | content/index.tsx, common/ErrorBoundary.tsx, layout/Navbar.tsx, layout/Footer.tsx, common/CommandPalette.tsx, common/ResumeModal.tsx, content/legalRoutes.ts, pages/LegalPage.tsx, pages/HomePage.tsx, pages/CaseStudyPage.tsx, pages/AdminPage.tsx, pages/NotFoundPage.tsx |
| src/components/admin/ProjectConfirmation.tsx | — |
| src/components/admin/ProjectForm.tsx | content/posterUpload.ts, content/types.ts, content/projectVideo.ts, admin/ProjectPreview.tsx, admin/ProjectVideoUpload.tsx, admin/ProjectConfirmation.tsx |
| src/components/admin/ProjectPreview.tsx | content/types.ts, sections/ProjectShowcase.tsx |
| src/components/admin/ProjectVideoUpload.tsx | content/videoUpload.ts |
| src/components/common/CommandPalette.tsx | content/index.tsx |
| src/components/common/EngineeringModeBadge.tsx | content/index.tsx |
| src/components/common/ErrorBoundary.tsx | — |
| src/components/common/PhotoFrame.tsx | services/apiResponse.ts, content/types.ts |
| src/components/common/ResumeModal.tsx | content/index.tsx, common/SocialIcons.ts, utils/resumeManager.ts |
| src/components/common/SocialIcons.ts | — |
| src/components/common/WarpedMeshBackground.tsx | — |
| src/components/layout/Footer.tsx | content/legalRoutes.ts, content/index.tsx, common/SocialIcons.ts |
| src/components/layout/Navbar.tsx | content/index.tsx |
| src/components/sections/About.tsx | content/index.tsx, common/PhotoFrame.tsx, common/EngineeringModeBadge.tsx, sections/AboutParticleBackground.tsx |
| src/components/sections/AboutParticleBackground.tsx | sections/aboutParticleGeometry.ts |
| src/components/sections/Architecture.tsx | content/index.tsx, content/types.ts, common/EngineeringModeBadge.tsx, sections/ArchitectureScene.tsx, sections/architectureSimulation.ts, sections/ArchitectureProcess.tsx, sections/SelectedWork.tsx |
| src/components/sections/ArchitectureProcess.tsx | content/types.ts, sections/architectureSimulation.ts |
| src/components/sections/ArchitectureScene.tsx | content/types.ts |
| src/components/sections/ContactSection.tsx | content/index.tsx, common/EngineeringModeBadge.tsx, common/SocialIcons.ts |
| src/components/sections/Engineering.tsx | content/types.ts, content/index.tsx, common/EngineeringModeBadge.tsx, sections/engineeringGlass.ts |
| src/components/sections/ExperienceEducation.tsx | sections/ExperienceJourney.tsx, content/index.tsx, common/EngineeringModeBadge.tsx |
| src/components/sections/ExperienceJourney.tsx | — |
| src/components/sections/Hero.tsx | content/index.tsx, common/PhotoFrame.tsx, common/EngineeringModeBadge.tsx, common/WarpedMeshBackground.tsx, common/SocialIcons.ts |
| src/components/sections/ProjectShowcase.tsx | content/types.ts, content/projectVideo.ts, common/SocialIcons.ts, sections/ProjectVideoPlayer.tsx |
| src/components/sections/ProjectVideoPlayer.tsx | content/types.ts, content/projectVideo.ts |
| src/components/sections/ResumeSection.tsx | content/index.tsx, common/EngineeringModeBadge.tsx, utils/resumeManager.ts |
| src/components/sections/SelectedWork.tsx | content/index.tsx, content/types.ts, common/SocialIcons.ts, sections/ProjectShowcase.tsx, sections/WorkSculpture.tsx, sections/workSpiralGeometry.ts, content/projectVideo.ts |
| src/components/sections/WorkSculpture.tsx | — |
| src/components/sections/aboutParticleGeometry.ts | — |
| src/components/sections/architectureSimulation.ts | content/types.ts |
| src/components/sections/engineeringGlass.ts | — |
| src/components/sections/workSpiralGeometry.ts | — |
| src/content/index.tsx | services/apiResponse.ts, content/types.ts, content/portfolioData.ts |
| src/content/legalRoutes.ts | — |
| src/content/portfolioData.ts | content/types.ts |
| src/content/posterUpload.ts | — |
| src/content/projectVideo.ts | content/posterUpload.ts, content/types.ts, services/apiResponse.ts |
| src/content/types.ts | — |
| src/content/videoUpload.ts | — |
| src/main.tsx | App.tsx, index.css |
| src/pages/AdminPage.tsx | services/apiResponse.ts, content/index.tsx, common/PhotoFrame.tsx, content/types.ts, admin/ProjectForm.tsx, admin/ProjectConfirmation.tsx, utils/resumeManager.ts |
| src/pages/CaseStudyPage.tsx | content/index.tsx, common/EngineeringModeBadge.tsx, common/SocialIcons.ts |
| src/pages/HomePage.tsx | sections/Hero.tsx, sections/SelectedWork.tsx, sections/Engineering.tsx, sections/Architecture.tsx, sections/ExperienceEducation.tsx, sections/About.tsx, sections/ResumeSection.tsx, sections/ContactSection.tsx |
| src/pages/LegalPage.tsx | content/index.tsx, content/legalRoutes.ts |
| src/pages/NotFoundPage.tsx | — |
| src/services/apiResponse.ts | — |
| src/utils/resumeManager.ts | services/apiResponse.ts, content/types.ts |
