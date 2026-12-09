# Project video and poster uploads

The editor authorizes a single MP4 or WebM upload to the private staging bucket. It verifies the stored size, content type and file signature before copying the object to `verified/` in the same bucket. The API returns a stable portfolio path. The browser can preview it while signed in. Visitors can play it once a visible project references that path. Removing the reference stops new playback URLs. Issued URLs expire in two minutes.

Configure `SUPABASE_VIDEO_STAGING_BUCKET` as private, with MP4 and WebM MIME types and a 50 MiB limit. Keep the verified prefix when cleaning up expired staging uploads. Uploaded posters use `SUPABASE_PRIVATE_ASSET_BUCKET` and the same publication check. External Drive and HTTPS media retain their provider permissions.

Previously returned links in public storage keep their original visibility. Review the migration and verification instructions in [SECURITY.md](../SECURITY.md) before changing those buckets.

## Google Drive sharing links

The External URL field also accepts public Google Drive file sharing links (file/d/ID/view, file/d/ID/preview, open?id=ID, uc?id=ID). A strict origin and file ID parser constructs a Drive preview URL; no arbitrary iframe URL or backend download is used. On desktop, the inline 16:9 frame loads only on explicit visitor interaction. On narrow or coarse-pointer screens, the initial action offers the original Drive player and an opt-in inline preview instead of immediately mounting Google's unreliable mobile controls. For reliable inline playback across devices, replace the Drive share link using the existing MP4/WebM upload or a verified direct HTTPS media URL; no automatic Drive download or migration is performed. Drive controls playback format and captions; the portfolio supplies its own cover before playback. The 50 MiB upload limit applies only to direct uploads, not external files. Make the video accessible to anyone with the link as a viewer, check that Drive has finished processing it, and verify playback in the admin preview and a signed-out browser. A custom CSP must permit https://drive.google.com in frame-src. Drive's permissions, third-party browser restrictions, service quotas and player behavior are outside the portfolio's control; a valid URL does not guarantee playback. The frame is sandboxed without popup or top-navigation permission. Actual Drive playback must be checked before merge.

## Project-specific video covers

All three video sources use the same responsive 16:9 cover. Leave Poster Image URL blank to render a built-in cover from the existing project name, category and tagline. A custom HTTPS image overrides the default; image-load failure restores the default. The cover uses existing theme tokens and does not require an AI service, new storage or a database migration. The admin preview uses the public component. Clicking the cover reveals native controls or loads the Drive frame; native autoplay is attempted only after the explicit click and can be blocked by the browser. Verify keyboard interaction, mobile layout, broken-image fallback and real playback before release. Direct custom image upload and extracting an actual video frame are not included.

Poster troubleshooting: use a public direct HTTPS image URL (such as a public Supabase Storage image URL), not a Drive file sharing HTML page. The admin showcase preview now reports image loading, success or failure; public visitors still see the built-in fallback without diagnostics. Replacing a video by upload preserves the selected project cover.

## Drive poster links and direct poster uploads

A saved Google Drive image sharing URL is converted to Google's thumbnail endpoint at display time; existing records need no migration. Public sharing is required and the thumbnail endpoint is not guaranteed stable, so use the admin image-load check. Direct HTTPS images still work and failures fall back to the built-in cover.

Uploaded posters use the private asset bucket. The editor checks image signatures, MIME and the 5 MiB upload limit. Treat externally hosted posters and Drive thumbnails as public media.

## Playback release verification

Use a real published MP4/WebM and check single-click inline playback, audio, captions, poster, MIME type, byte-range seeking, CORS, encoded resolution, fullscreen, keyboard access, broken-media recovery and mobile layout. Verify public Drive playback signed out and check physical Android and iOS devices as well as desktop browsers. Run the built-site browser checks in `scripts/check-media-browser.mjs` and `scripts/check-browser.mjs`; synthetic fixtures do not prove real hosted playback or 1080p quality. The media check can write disposable screenshots with `--screenshots` to the isolated browser-tools directory. Verify network requests and media licensing before release. Deployment and storage-policy changes require owner approval.

Historical implementation and benchmark evidence: [initial showcase report](https://github.com/sainithinreddy06/Portfolio/blob/75e09400ac24da45fc631ab8ba2b80930619a00a/docs/PROJECT-VIDEO.md) and [player verification report](https://github.com/sainithinreddy06/Portfolio/blob/75e09400ac24da45fc631ab8ba2b80930619a00a/docs/PROJECT-VIDEO-PLAYER.md).
