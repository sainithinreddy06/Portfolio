# Project video upload

Create two distinct Supabase Storage buckets before enabling uploads:

- `project-video-staging`: private, maximum file size 25 MiB (26214400 bytes), allowed MIME types video/mp4 and video/webm only.
- `project-videos`: public read, same MIME and file size restrictions. No anonymous insert/update/delete policies.
- Neither bucket should allow ordinary authenticated users to write or overwrite objects. The existing server service role issues object-scoped signed upload URLs, then copies verified media.
- Optionally override names using SUPABASE_VIDEO_STAGING_BUCKET and SUPABASE_VIDEO_BUCKET. Existing photo/resume buckets are unchanged.
- Ensure the frontend CSP (if customized) permits the storage origin in connect-src and media-src. Check cross-origin PUT and byte-range playback on the actual host.

Uploads bypass Render's large request buffers. Only upload authorization and verification metadata travel to the portfolio API. Verification checks MIME, byte size and basic container signature; it is not full codec validation, malware scanning or a guarantee of playback. Preview the video before saving. Signed storage upload URLs are valid according to Supabase's expiry policy; do not share them. The public file is accessible by URL after storage finalization, even before project publication.

Files are never overwritten or deleted on replacement/removal or failed project save. This deliberately preserves existing references and prevents destructive rollback. Cancelled, failed and abandoned uploads can leave staging or unassociated public files. Periodically review storage usage, removing only files confirmed unreferenced across current and retained portfolio snapshots, after signed URLs have expired. No automated destructive cleanup is included. Poster and caption URLs remain optional; automatic thumbnail creation is deferred.

Run typecheck, lint, tests and production build, then verify both MP4/WebM with real configured buckets, actual CORS, upload cancellation, playback/seek, and a failed save. Do not deploy or change live bucket policies without owner approval.
