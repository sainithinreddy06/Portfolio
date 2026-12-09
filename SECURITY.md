# Portfolio security

Report suspected exposure privately using GitHub private vulnerability reporting when enabled, or the owner's contact address on the portfolio. Include the affected feature, time, version and redacted evidence. Keep credentials, session cookies, signed URLs, resumes and customer data out of issues and logs.

## Admin sign-in

The browser receives a revocable, seven-day HttpOnly cookie scoped to `/api`. Production sets Secure and defaults to SameSite=Strict. The editor sends a custom header on requests. Cookie mutations require that header and browser-originated session requests require an approved origin. Public reads use the filtered portfolio snapshot. Existing bearer API clients can continue using the documented login, verification and logout routes. A user with an old browser token signs in again after release.

Set `ADMIN_EMAIL` and prefer `ADMIN_PASSWORD_HASH`. A nonempty malformed verifier disables login. `ADMIN_PASSWORD` supports migration. To generate a verifier in PowerShell, run the following on a trusted workstation. The prompt masks input and the final pipeline puts the verifier on the clipboard for the hosting secret field. Clear the clipboard after saving.

```powershell
$OutputEncoding = [Text.UTF8Encoding]::new($false)
$portfolioPassword = Read-Host 'Portfolio admin password' -AsSecureString
([Net.NetworkCredential]::new('', $portfolioPassword)).Password | node -e "const fs=require('node:fs'),c=require('node:crypto'),p=fs.readFileSync(0,'utf8').replace(/[\r\n]+$/,''),s=c.randomBytes(16);const h=c.scryptSync(p,s,64,{N:131072,r:8,p:1,maxmem:192*1024*1024});process.stdout.write(['scrypt-v1',s.toString('hex'),h.toString('hex')].join(':'))" | Set-Clipboard
$portfolioPassword.Dispose()
```

Verify the new login in a second browser session before removing the legacy password. Configure `SESSION_SECRET` as at least 32 random bytes encoded as hex or base64. Replacing it invalidates existing sessions after restart. Configure a single writer and durable, access-controlled storage for the local session and login-limit files. A multi-instance deployment needs shared session and rate-limit storage. The current single-admin design has no MFA.

## Environment and deployment

| Settings | Scope and purpose |
| --- | --- |
| `VITE_API_ORIGIN` | Only custom client setting. Use an HTTPS origin for a split frontend or a loopback origin for development. Leave blank for same-origin hosting. |
| `APP_URL`, `ALLOWED_ORIGINS` | Server-side CORS settings. List exact trusted frontend origins. Use the same site for the editor and API where possible. |
| `ADMIN_CROSS_SITE_COOKIE` | Set to `true` only for an explicitly allowlisted cross-site frontend on HTTPS. Browser third-party-cookie restrictions can still block cross-site login. |
| `GITHUB_USERNAME`, `GITHUB_TOKEN`, `GITHUB_WEBHOOK_SECRET` | Server-only repository integration. Use a least-privileged read token and independent webhook secret. Rotate them separately. |
| `GEMINI_API_KEY` | Optional server-only resume parsing. Apply provider quota and billing limits. PDFs can be sent to Google when configured. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Server-only Data API and Storage access over HTTPS. Keep credentials in the hosting secret store. |
| `SUPABASE_PRIVATE_ASSET_BUCKET` | Private bucket for new photos, resumes and posters. Defaults to `portfolio-private-assets`. |
| `SUPABASE_VIDEO_STAGING_BUCKET` | Private upload bucket for new managed videos. Defaults to `project-video-staging`. |
| `PORT`, `NODE_ENV`, `CSP_HEADER_VALUE` | Use production mode behind HTTPS. A custom CSP replaces the full default. Verify the policy, the editor, PDFs, captioned videos and Drive frames after changing it. |

## Database and media rollout

1. Create the private asset bucket before release. Set its file limit to 15 MiB and allow PDF, JPEG, PNG and WebP. Keep the video bucket private with exactly MP4 and WebM and a 50 MiB limit. The app enforces smaller limits for photos and posters. Check that ordinary users cannot list, upload, replace or delete objects.
2. Review the included `portfolio_state` migration. The service requires SELECT, INSERT and UPDATE. The disposable SQL test checks browser roles, RLS and service-role writes. Apply after approval, then verify grants on the actual table and its columns.
3. New managed media uses server-generated paths. Express checks current publication or admin access before redirecting to a two-minute Supabase signed URL. Keep verified video objects under `verified/`. Deletion or unpublication stops issuing fresh URLs. Previously downloaded files and already issued links have their own lifetimes.
4. Older public buckets, external Drive files and files committed to Git retain their prior access. Inventory retained versions, re-upload anything requiring access control and verify the replacement. Get owner approval before revoking links, deleting objects or changing a public bucket to private. A public repository can permanently expose material even after deletion from its current branch.
5. Smoke-test login, reload, logout, original resume rollback, photo changes, poster upload, both video formats, seek, and publication toggling in staging. Deploy only after approval, then run the read-only deployed observation and compare headers.

## Responding to a real credential exposure

Revoke or rotate the affected provider credential first. Update the hosting secret, invalidate affected sessions, and review provider access logs for the exposure window. A source edit cannot revoke a credential. Coordinate history cleanup privately after rotation. The exact Gitleaks exception in this repository identifies one reviewed sentence in a historical document.

## Verification

Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm audit --audit-level=moderate`, `npm run build` and `node scripts/check-built-client.mjs`. CI also runs Gitleaks over reachable history, a database permissions test, browser checks and CodeQL. The separate deployed observation visits the public homepage and admin sign-in screen in a fresh browser and logs aggregate evidence. Use the [security audit](SECURITY_AUDIT.md) for findings and residual risks.
