# Privacy and accessibility review

Source review, 9 December 2026. No claim of legal or WCAG certification.

## Changes
- Public policy routes, footer, sitemap and production SPA status handling.
- Data inventory and contact channel, browser storage reset, external Drive notice and suppression of Drive-hosted poster in public Drive player.
- No public form or advertising consent banner added: current contact is mailto, not a form. No optional tracking SDK identified in reviewed entry points.
- Existing skip link, focus styles, portrait alt text, labelled video controls and optional captions retained.

## Required before merge/deployment
- Confirm actual Render/Supabase logging, regions, retention, any tracking and external media/poster hosts via network/storage inspection. Direct media can load on playback and external poster images may load on page view; verify consent needs for each host. Verify email retention and owner-approved contact wording.
- Review Indian DPDP Act/Rules phased commencement and applicable copyright/privacy law with qualified advice; do not claim compliance.
- Verify every certificate, metric, testimonial (if any), image/video/font licence and third-party attribution. Remove unsupported claims and unlicensed assets; no fabricated business details.
- Run npm ci, npm run typecheck, npm run lint, npm test, npm run build. Directly load all five policy URLs in production-mode server, including trailing slashes, verify 200; unknown URL remains 404.
- Run keyboard-only, screen reader, contrast and mobile checks across home, case studies, admin forms, video, resume and legal pages; captions and accessible PDF alternatives must be evaluated individually. Verify Drive embed requests and closing behavior. Existing media browser script may contain stale mobile expectations; reconcile with actual baseline before treating as regression.
- Verify browser preference reset and third-party requests; add consent controls only where justified by actual processing. Review production before publishing.
