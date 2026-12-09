# Sai Nithin Reddy | Engineering Portfolio

[Visit the portfolio](https://sai-nithin-portfolio.onrender.com/) · [Selected work](#selected-work) · [Run locally](#run-locally)

I'm Sai Nithin Reddy, a third-year Computer Science and Engineering student at Chaitanya Bharathi Institute of Technology (CBIT), Hyderabad. I build full-stack applications and applied AI projects, with interests ranging from public-health mapping to education. My work has received two college-level nominations for the Smart India Hackathon.

This repository powers my portfolio and the editor I use to maintain it. Visitors can explore case studies, watch project demonstrations where available, and download my résumé. I can update projects and media through the editor without rebuilding the frontend.

## Selected work

| Project | What it does |
| --- | --- |
| **PRAVAAH** | Tracks obligations, compliance checks and alerts across the AICTE approval workflow. |
| **TAPAS** | Maps heat exposure and presents public-health advisories in a geospatial dashboard. |
| **SureStep** | Explores how terrain, weather and camera observations can inform outdoor navigation. |
| **TRAFFIQ** | Models traffic congestion and accident risk. |
| **VidyaVistaar** | Applies AI to educational content and learning activities. |

## How the portfolio works

Express serves the compiled React application and the API from one Render web service. Public routes return the published portfolio. The authenticated editor can also retrieve drafts and asset histories.

```mermaid
flowchart TD
    Visitor["Visitor"] -->|Browse portfolio| Web["React application"]
    Editor["Portfolio owner"] -->|Edit content| Web
    Web -->|Page and API requests| API["Express on Render"]
    API -->|Read and save content| DB["Supabase PostgreSQL"]
    API -->|Authorize media access| Media["Supabase Storage"]
    API -->|Sync public repositories| GitHub["GitHub API"]
    API -->|Optional résumé parsing| Gemini["Google Gemini"]
```

### From draft to published media

New managed uploads stay in private storage. Express checks publication status before issuing a two-minute signed read URL. External videos, including Google Drive embeds, follow their host's sharing settings.

```mermaid
flowchart TD
    Request["Request a managed asset"] --> Published{"Currently published?"}
    Published -->|Yes| Sign["Issue signed read URL"]
    Published -->|No| Session{"Valid admin session?"}
    Session -->|Yes| Sign
    Session -->|No| Hidden["Return 404"]
    Sign --> Read["Browser reads file from Storage"]
```

## Tools and their roles

| Area | Tools | Role in this repository |
| --- | --- | --- |
| Frontend | React, TypeScript, React Router | Render portfolio pages, case studies and the admin editor. |
| Interface | Tailwind CSS, Lucide React, Motion | Style responsive layouts, provide icons and animate interactions. |
| Build | Vite, esbuild, tsx | Run local development, bundle the client and compile the production server. |
| Backend | Node.js, Express, express-rate-limit | Serve pages and APIs, verify sessions and limit requests before authorization. |
| Persistence | Supabase PostgreSQL, Supabase Storage, local JSON | Store portfolio state and uploaded files. JSON provides a local fallback. |
| Integrations | GitHub API, signed GitHub webhooks, Google Gemini | Synchronize public project information and optionally extract résumé updates for review. |
| Verification | Node.js test runner, TypeScript, ESLint, Puppeteer, axe-core, Lighthouse | Check API behavior, types, browser workflows, accessibility and page delivery. |
| Delivery and security | Render, GitHub Actions, CodeQL, Gitleaks, npm audit | Host the application and check changes for regressions, exposed credentials and vulnerable dependencies. |

## Run locally

Use Node.js 22.18 or newer on the 22.x line, or Node.js 24.11 or newer, with npm. Run the following in PowerShell.

```powershell
git clone https://github.com/sainithinreddy06/Portfolio.git
cd Portfolio
npm ci
Copy-Item .env.example .env
npm run dev
```

Open [localhost:3000](http://localhost:3000), or the port printed by the server. The public portfolio can run with local content. Configure integrations in `.env` when you need the editor, durable storage or résumé parsing.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Express with Vite development middleware. |
| `npm run typecheck` · `npm run lint` | Check TypeScript types and lint the source. |
| `npm test` | Run API, publication, session, storage and media regression tests. |
| `npm run build` | Write the client to `dist/` and compile `portfolio-server.mjs`. |
| `npm start` | Serve the production client and API together after building. |
| `npm run preview` | Preview the built frontend using Vite. |

## Configuration and deployment

**Render** runs one Node web service. Set the build command to `npm ci --include=dev && npm run build`, the start command to `npm start`, and the health check path to `/api/health`. Use Supabase for durable edits and uploads because Render's local filesystem is ephemeral.

| Feature | Configuration |
| --- | --- |
| Admin login | `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` |
| Durable content and private media | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PRIVATE_ASSET_BUCKET`, `SUPABASE_VIDEO_STAGING_BUCKET` |
| GitHub synchronization | `GITHUB_USERNAME`, optional `GITHUB_TOKEN`, and `GITHUB_WEBHOOK_SECRET` for webhook delivery |
| Optional résumé parsing | `GEMINI_API_KEY` |
| Hosting and origins | `PORT`, `NODE_ENV`, `APP_URL`, `ALLOWED_ORIGINS`. Set `VITE_API_ORIGIN` only for a separately hosted frontend. |

Keep service credentials in the hosting provider's secret settings. The client API origin is public. For bucket limits, password-verifier setup and release checks, see the [environment template](.env.example), [security guide](SECURITY.md) and [deployment readiness review](docs/READINESS.md).

## Repository guide

| Path | Start here for |
| --- | --- |
| [src/](src/) | React pages, the editor, media players and shared content types |
| [server.ts](server.ts) · [server/](server/) | HTTP routes, authentication, publication rules and storage services |
| [data/](data/) · [public/](public/) | Seed content and public assets |
| [supabase/migrations/](supabase/migrations/) | Versioned database permission changes |
| [tests/](tests/) · [scripts/](scripts/) | Regression tests, browser checks and production-bundle verification |
| [.github/workflows/](.github/workflows/) | CI and security scanning |

## Contact

[GitHub](https://github.com/sainithinreddy06) · [LinkedIn](https://www.linkedin.com/in/sai-nithin-reddy-tadugam-906825372) · [Email](mailto:sainithinreddytadugam@gmail.com)
