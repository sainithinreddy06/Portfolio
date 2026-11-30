# Responsive project media player verification

30 November 2026 · `feat/professional-video-audio-player`

## Findings and decisions

| Classification | Finding |
|---|---|
| Confirmed | The previous direct player was limited to 480px, even on desktop. It used native controls and had no project-specific responsive control layout. |
| Confirmed | The previous Drive poster click mounted a provider iframe. The portfolio cannot command playback inside that cross-origin iframe, so Drive may ask for another click. |
| Confirmed | The previous direct MP4/WebM player already called `play()` during the poster click. A second click did not reproduce with a local WebM fixture in desktop Chrome. |
| Confirmed | No checked-in project currently references video; the repository has no standalone audio player. The existing upload flow enforces 50 MiB and keeps staging private until verification. |
| Suspected | Reported phone failures may depend on mobile browser activation rules, the actual media host, codec, redirects, or Drive restrictions. No physical phone or real project asset was available to isolate them. |
| Unverified | Public Drive permissions and quota, real Supabase bucket behavior, real hosted video startup, 1080p availability, and physical Safari/Android behavior. |

Direct MP4/WebM uses one stable native `<video>` with a custom React control layer. `play()` runs synchronously in the original poster click. The browser continues to decode, buffer, seek, synchronize embedded audio, and select supported codecs. A blocked play promise shows a manual retry. Other direct videos pause when a new one starts. Drive remains a sandboxed inline preview with a clear provider-control note and an external fallback link. No server-side media proxy, transcoder, adaptive streaming, extra audio stream, fabricated caption, or fake quality menu was added.

The player grows to 1024 × 576 within a video showcase and uses `object-fit: contain`; project cards without video keep their existing 1000px cap. On narrow screens the timeline and action bar sit below the 16:9 image to avoid obscuring the picture. Controls include play/pause/replay, ten-second skips, seeking with buffered progress and timestamp preview, volume/mute where practical, speed from 0.5× to 2×, available WebVTT captions, source resolution display, supported picture-in-picture and fullscreen, keyboard shortcuts, control auto-hide, and a close action that returns focus to the poster. Without thumbnail metadata, the timeline shows time only. The volume slider is hidden for coarse pointer devices; mobile hardware volume remains controlled by the operating system.

The existing manual poster URL/upload and built-in project cover remain in place. Failed custom images fall back to the built-in cover. MP4/WebM uploads remain limited to 50 MiB. Extensionless external URLs still require an explicit MP4/WebM type: accepting every HTTPS path as video would also accept HTML watch pages. Actual 1080p depends on the uploaded or linked source; the player reports decoded dimensions without upscaling.

## Verification

The checked-in browser check (`node scripts/check-media-browser.mjs`) runs the built production routes with disposable portfolio data. It generates a 95,719-byte 640 × 360 WebM with one embedded audio track and caches a 1,128,375-byte [CC0 MDN MP4 sample](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4) outside the repository. An isolated `puppeteer-core` and `axe-core` install is required in `%TEMP%\portfolio-browser-tools`, or point `BROWSER_TOOLS` to another isolated installation. `--screenshots` writes disposable Chrome screenshots there. The committed screenshots below show synthetic test media, not a real portfolio demonstration:

- [375px Chrome emulation](media-player/chrome-375.png)
- [1440px desktop Chrome](media-player/chrome-1440.png)

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` | Passed; 27 repository tests passed. |
| Built-site media check | Passed at 320, 360, 375, 390, 414, 480, 768, 1024, 1440, and 1920px in headless Chrome. One click started WebM with its embedded audio track; no video bytes were requested before the poster click. No horizontal overflow or clipped visible controls. |
| Browser interaction check | WebM and MP4 playback, other-player pause, keyboard play/pause and skip, mute, captions, speed, fullscreen button/state, PiP or its supported fallback, control auto-hide, error/retry display, broken-poster fallback, Drive iframe presentation, close/focus restoration, and axe WCAG 2 A/AA checks passed. |
| Existing built-site browser check | Light and dark routes passed axe; mobile Lighthouse LCP 2,465ms, CLS 0.083, total blocking time 176ms, and transfer 253,472 bytes across 14 homepage requests. INP requires real interaction data and was not measured. |
| Dependency audit at install | `npm ci` found 0 reported vulnerabilities. |

### Before and after, same local fixture

| Measurement | Previous player | Updated player |
|---|---:|---:|
| Desktop video surface at 1440px viewport | 480 × 270px | 1024 × 576px |
| Poster click to playing at 375px | 86ms | 80ms |
| Poster click to playing at 1440px | 68ms | 90ms |
| First 320px cold run | 538ms | 761ms |
| Showcase JavaScript chunk, gzip | 5.95 kB | 10.10 kB |
| Stylesheet, gzip | 9.83 kB | 10.33 kB |
| Main entry JavaScript, gzip | 91.88 kB | 91.88 kB |

These single-run timings use an intercepted local fixture, not a network or production host. They do not show a reproducible startup-speed gain. On the final ten-width run, metadata arrived in 44–379ms after the click; first frame arrived in 70–406ms except for the cold first run (761ms). The 768px result was an outlier at 406ms despite an 11ms fixture time to first byte. Intercepted media time to first byte was 10–25ms. Video bytes, redirects, CDN cache behavior, Render cold starts, and initial buffering for real hosted files remain unmeasured. The synthetic source is 640 × 360, so it cannot verify 1080p quality. The larger control chunk adds about 4.15 kB gzip when the showcase is loaded; this is the cost of the requested custom controls.

## Security, accessibility, and release limits

The media change does not modify server fetches, database permissions, storage policies, or credentials. Existing administrator authentication, MIME/signature/size checks, URL validation, strict Drive file parser, iframe sandbox, and failed-write preservation remain. The player does not proxy arbitrary URLs or collect playback analytics. A light-theme secondary text token was darkened slightly after axe found project tags at 4.49:1; the site check then passed in both themes. Controls are native buttons/ranges/selects with labels and keyboard focus; poster focus is restored on close.

Before merging or deploying, test an actual published MP4/WebM with its audio, captions, poster, CORS, MIME type, byte-range seeking and encoded resolution on the configured host. Verify public Drive links while signed out, and run physical Android Chrome, Samsung Internet, iOS Safari/Chrome, Firefox, Edge and Safari checks. Check real 1080p upload duration against the 50 MiB limit. Review the [existing storage setup](PROJECT-VIDEO-UPLOAD.md). Deployment, bucket policy changes, traffic changes, and merge into the production branch still require owner approval.

## Native mobile controls follow-up

Direct MP4/WebM uses browser-native controls at widths up to 639px or on coarse-pointer devices. Desktop keeps the existing custom controls. The video remains mounted before the poster click with preload="none" and playsInline; the initial play request stays in the click handler. The native player has a separate close button and no overlapping custom transport controls. Existing loading/retry handling remains. This applies to verified direct media URLs including Supabase Storage; a saved Drive sharing URL still uses the separate Drive fallback until the owner replaces it with an uploaded video. The browser script now asserts native vs custom control selection, inline attribute, single-click playback, mobile MP4 and WebM playback, and close behavior with intercepted fixtures. These new checks have not been executed in this session; real Supabase URL and physical Android/iOS playback still require verification.
