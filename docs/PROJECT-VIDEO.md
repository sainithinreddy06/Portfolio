# Unified project showcase — implementation and verification handoff

Date: 30 November 2026. Branch: `feat/unified-project-showcase`.

## Status

Implementation and repository-level verification are complete. The branch already contained
unfinished changes to project rendering, types, validation, and the admin form when this work
resumed. Those changes were preserved and applied onto a fresh branch from current `origin/main`
because the original local baseline was not part of the GitHub history.
No production data, deployment, traffic, database permissions, or credentials were changed.

## Implemented

- One showcase for video and non-video projects, also reused for the admin preview.
- Centred title, metadata, optional 16:9 video, description, and a wrapping tools/links footer.
- Automatic height, 1000px maximum showcase width, 480px maximum video width, 16px mobile padding.
- Native inline controls with no autoplay and `preload="none"`; previous playback pauses when another video plays.
- Accessible playback status/error text and optional English WebVTT captions.
- Admin Yes/No selection, direct HTTPS URLs, detected or explicit MP4/WebM format, poster and caption fields.
- Shared browser/server validation, including extension/MIME agreement, URL credentials, unsafe schemes, and invalid media types.
- Existing project metadata retained when editing. Empty stacks are no longer replaced with invented technologies.
- Failed add/edit saves keep the editor and draft open; uncertain saves are reported rather than treated as success.
- Existing ordering, filtering, case study routing, and curated live-link decisions retained.

## Files

Created: `src/components/sections/ProjectShowcase.tsx`,
`src/content/projectVideo.ts`, `tests/project-video.test.ts`, `tests/project-video-api.test.ts`, and this document.

Modified: `src/components/sections/SelectedWork.tsx`, `src/components/admin/ProjectForm.tsx`,
`src/components/admin/ProjectPreview.tsx`, `src/pages/AdminPage.tsx`, `src/content/types.ts`,
`server/portfolioValidation.ts`, and the Windows cleanup in `tests/github-publication.test.ts`.
No files removed. No dependencies added or lockfile changes.

## Data, storage, and rollback

The existing `portfolio_state.state` JSON snapshot and local snapshot fallback carry the optional fields
`videoUrl`, `videoMimeType`, `videoPoster`, and `videoCaptions`. No SQL migration or RLS change is needed.
GitHub merging spreads existing project data and retains these fields.

Existing uploads are specialised photo/PDF handlers with buffered JSON bodies, not a general video pipeline.
This implementation uses direct HTTPS media URLs rather than adding large buffered video uploads.
The administrator must host an actual project demonstration separately; no sample media was added to real projects.

To roll back presentation, revert the feature code after committing it. Optional JSON fields can remain;
the older schema ignores them. Back up the snapshot before any rollback; do not delete project records.

## Administrator workflow

1. Sign in to the existing admin dashboard and add or edit a project.
2. Select Yes for demonstration video availability and enter a direct public HTTPS MP4 or WebM URL.
3. Leave format detection selected for URLs ending in `.mp4` or `.webm`; otherwise select MP4 or WebM explicitly. Query parameters are supported.
4. Optionally add a poster URL and an English `.vtt` caption URL. Check the showcase preview.
5. Confirm and save. To replace a video, change the URL and update or reset its format.
6. To remove a video association, select No, confirm, and save. This does not delete the hosted media file.
7. If saving cannot be confirmed, retain the draft and reload the server state before retrying.

Choose a trusted host that serves the correct Content-Type, supports byte-range seeking and caching,
and permits cross-origin media/captions when captions are configured. URL validation cannot establish
codec support, real file contents, reachability, or rights to distribute the media.

## Security review

The existing authenticated `/api/portfolio/save` endpoint invokes shared video validation before persistence.
No backend fetch of an administrator-provided media URL was added, so this feature introduces no server-side
media URL fetching. Existing CORS, CSP, authentication, and storage permissions are unchanged.
The default CSP has no media restriction; deployments with a custom restrictive CSP must explicitly allow
their chosen media/poster origin in the relevant directives without broadening unrelated directives.
Arbitrary HTTPS hosts are allowed for administrators; an origin allowlist was not invented without a chosen host.
The browser contacts the selected host for posters and playback, which may expose the visitor's IP to that host.

## Verification results and limitations

| Check | Result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed with zero warnings |
| `npm test` | Passed: 19 tests, 0 failed |
| `npm run build` | Passed |
| Video unit and API integration coverage | Passed: absent media, MP4/WebM, signed and extensionless explicit-format URLs, unsafe/mismatched inputs, captions/posters, authenticated replacement/removal, invalid save rejection, and failed-write preservation |
| Existing stored snapshot accepted by updated server validator | Passed within the focused tests |
| Production build sizes | Main entry 304.74 kB (91.87 kB gzip); showcase chunk 12.70 kB (4.53 kB gzip) |
| `scripts/check-browser.mjs` | Blocked: Chrome is installed, but the required isolated `puppeteer-core`, `lighthouse`, and `axe-core` packages are not installed and `BROWSER_TOOLS` is not configured |
| Real hosted video playback | Not exercised because no production MP4/WebM asset was supplied |

The full test suite initially required permission for its disposable loopback servers. With loopback
enabled it passed all 19 tests. A Windows-safe publication-fixture cleanup closes the child server
before removing its temporary directory; this changes test cleanup only, not application behavior.

The API test exercises the real production routes with disposable credentials and mocked upstream services:
unauthorised rejection, MP4/WebM replacement, reload, invalid URL rejection, failed storage write preservation,
and removal.

`preload="none"` is a browser hint, not a measured guarantee of zero initial media bytes. Verify the actual
network trace before release. No real video was supplied, so codecs, seeking, volume, fullscreen,
caption delivery, mobile Safari behaviour, and slow/offline playback still need real media testing.
Render cold starts, screenshots, network transfer, and Core Web Vitals were not measured or changed by this feature.

## Remaining release work

Install the isolated browser toolchain documented in `docs/READINESS.md`, then run
`scripts/check-browser.mjs` and extend browser coverage
for mixed video/non-video projects and the admin media workflow. Verify both themes at 320, 375, 390, 768,
1024, 1280, 1440, and 1920px, including long titles/stacks, link operation, keyboard controls, and no overflow.
Capture baseline and final screenshots and comparable performance measurements.

The original local commit `d47fb64` was not an ancestor of GitHub `main`. The complete arriving work
was preserved on local backup branch `backup/unified-project-showcase-local-20261130` at `d8e8559`,
then applied without force-pushing onto this feature branch based on `origin/main` at `46aa6a0`.
Deployment and traffic changes still require approval.
