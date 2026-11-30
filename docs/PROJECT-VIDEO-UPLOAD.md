# Project video upload

Create two distinct Supabase Storage buckets before enabling uploads:

- `project-video-staging`: private, maximum file size 50 MiB (52428800 bytes), allowed MIME types video/mp4 and video/webm only.
- `project-videos`: public read, same MIME and file size restrictions. No anonymous insert/update/delete policies.
- Neither bucket should allow ordinary authenticated users to write or overwrite objects. The existing server service role issues object-scoped signed upload URLs, then copies verified media.
- Optionally override names using SUPABASE_VIDEO_STAGING_BUCKET and SUPABASE_VIDEO_BUCKET. Existing photo/resume buckets are unchanged.
- Ensure the frontend CSP (if customized) permits the storage origin in connect-src and media-src. Check cross-origin PUT and byte-range playback on the actual host.

Uploads bypass Render's large request buffers. Only upload authorization and verification metadata travel to the portfolio API. Verification checks MIME, byte size and basic container signature; it is not full codec validation, malware scanning or a guarantee of playback. Preview the video before saving. Signed storage upload URLs are valid according to Supabase's expiry policy; do not share them. The public file is accessible by URL after storage finalization, even before project publication.

Files are never overwritten or deleted on replacement/removal or failed project save. This deliberately preserves existing references and prevents destructive rollback. Cancelled, failed and abandoned uploads can leave staging or unassociated public files. Periodically review storage usage, removing only files confirmed unreferenced across current and retained portfolio snapshots, after signed URLs have expired. No automated destructive cleanup is included. Poster and caption URLs remain optional; the built-in project cover is generated in the UI, not extracted from video frames.

Run typecheck, lint, tests and production build, then verify both MP4/WebM with real configured buckets, actual CORS, upload cancellation, playback/seek, and a failed save. Do not deploy or change live bucket policies without owner approval.

## Google Drive sharing links

The External URL field also accepts public Google Drive file sharing links (file/d/ID/view, file/d/ID/preview, open?id=ID, uc?id=ID). A strict origin and file ID parser constructs a Drive preview URL; no arbitrary iframe URL or backend download is used. On desktop, the inline 16:9 frame loads only on explicit visitor interaction. On narrow or coarse-pointer screens, the initial action offers the original Drive player and an opt-in inline preview instead of immediately mounting Google's unreliable mobile controls. For reliable inline playback across devices, replace the Drive share link using the existing MP4/WebM upload or a verified direct HTTPS media URL; no automatic Drive download or migration is performed. Drive controls playback format and captions; the portfolio supplies its own cover before playback. The 50 MiB upload limit applies only to direct uploads, not external files. Make the video accessible to anyone with the link as a viewer, check that Drive has finished processing it, and verify playback in the admin preview and a signed-out browser. A custom CSP must permit https://drive.google.com in frame-src. Drive's permissions, third-party browser restrictions, service quotas and player behavior are outside the portfolio's control; a valid URL does not guarantee playback. The frame is sandboxed without popup or top-navigation permission. Actual Drive playback must be checked before merge.

## Project-specific video covers

All three video sources use the same responsive 16:9 cover. Leave Poster Image URL blank to render a built-in cover from the existing project name, category and tagline. A custom HTTPS image overrides the default; image-load failure restores the default. The cover uses existing theme tokens and does not require an AI service, new storage or a database migration. The admin preview uses the public component. Clicking the cover reveals native controls or loads the Drive frame; native autoplay is attempted only after the explicit click and can be blocked by the browser. Verify keyboard interaction, mobile layout, broken-image fallback and real playback before release. Direct custom image upload and extracting an actual video frame are not included.

Poster troubleshooting: use a public direct HTTPS image URL (such as a public Supabase Storage image URL), not a Drive file sharing HTML page. The admin showcase preview now reports image loading, success or failure; public visitors still see the built-in fallback without diagnostics. Replacing a video by upload preserves the selected project cover.

## Drive poster links and direct poster uploads

A saved Google Drive image sharing URL is converted to Google's thumbnail endpoint at display time; existing records need no migration. Public sharing is required and the thumbnail endpoint is not guaranteed stable, so use the admin image-load check. Direct HTTPS images still work and failures fall back to the built-in cover.

For reliable poster uploads create a public Supabase Storage bucket named `project-posters` (or set SUPABASE_POSTER_BUCKET), with a 5 MiB maximum file size and allowed MIME types image/jpeg, image/png and image/webp. Deny anonymous and ordinary authenticated writes; the existing service role uploads through the protected API. Custom CSP must allow the chosen image host in img-src, including Google's thumbnail redirect origin if using Drive. The API limits raw requests to 5 MiB after authentication, rejects mismatched file signatures and content types, and assigns unique keys. Signature checks are not full image decoding. Images are public as soon as stored; the project association is published only after confirming the project save. Failed or abandoned saves can leave unreferenced images; no automatic deletion. No video bucket changes are needed. Test real Drive thumbnail rendering and poster uploads against configured storage before release.
