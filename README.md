# Sai Nithin Reddy — Engineering Portfolio

**Software Engineering · Applied AI · Full-Stack Development · Systems Engineering**

A full-stack engineering portfolio showcasing software projects, applied artificial intelligence, technical case studies and practical system development.

Built to combine a professional public-facing portfolio with an authenticated content management system, backend services, persistent storage and external integrations.

[Live Portfolio](https://sai-nithin-portfolio.onrender.com/) · [GitHub](https://github.com/sainithinreddy06)

---

## Overview

I am a Computer Science and Engineering student at Chaitanya Bharathi Institute of Technology (CBIT), Hyderabad, with interests in software engineering, applied artificial intelligence, automation and system architecture.

This portfolio presents my engineering projects, technical capabilities, academic experiences and professional development.

Unlike a conventional static portfolio, the application provides a full-stack architecture that supports dynamic content management, project synchronization, media management and backend-controlled publication.

## Selected Work

| Project | Domain | Description |
|---|---|---|
| [PRAVAAH](https://github.com/sainithinreddy06/PRAVAAH) | Enterprise Automation | Approval workflow automation, evidence management and compliance monitoring. |
| [TAPAS](https://github.com/sainithinreddy06/TAPAS) | Geospatial Intelligence | Heat exposure analytics and public-health advisory systems. |
| [SureStep](https://github.com/sainithinreddy06/SureStep) | Applied AI and Computer Vision | Outdoor navigation assistance and terrain-risk information. |
| TRAFFIQ | Predictive Analytics | Traffic congestion and accident-risk modelling. |
| VidyaVistaar | Educational Technology | AI-assisted educational content and learning activities. |

Project case studies, implementation details and demonstration videos are available through the live portfolio where published.

## Core Features

### Public Portfolio

- Responsive desktop and mobile interface.
- Professional profile and technical skills.
- Engineering project showcases.
- Dedicated project case studies.
- Integrated project demonstration videos.
- Résumé viewing and downloading.
- Interactive navigation and motion effects.
- Academic and professional experience.
- Legal and privacy information.

### Content Management

- Authenticated administration interface.
- Project creation, editing and publication.
- Draft and published content separation.
- Profile and résumé management.
- Project video and poster management.
- Managed media storage.
- GitHub repository synchronization.
- Optional AI-assisted résumé parsing.

### Backend Services

- Express-based HTTP APIs.
- Supabase PostgreSQL persistence.
- Private media storage.
- Publication-aware asset authorization.
- Temporary signed media URLs.
- GitHub webhook integration.
- Local development storage fallback.
- Centralized validation and error handling.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, React Router |
| Styling | Tailwind CSS |
| Animations | Motion |
| Icons | Lucide React |
| Backend | Node.js, Express |
| Database | Supabase PostgreSQL |
| Object Storage | Supabase Storage |
| Build Tools | Vite, esbuild, tsx |
| AI Integration | Google Gemini |
| External Integration | GitHub API, GitHub Webhooks |
| Testing | Node.js Test Runner |
| Code Quality | TypeScript, ESLint |
| CI/CD | GitHub Actions |
| Security Analysis | CodeQL, Gitleaks, npm audit |
| Hosting | Render |

## System Architecture

The application follows a unified full-stack architecture in which Express serves the compiled React application alongside backend APIs.

```mermaid
flowchart TD
    U[Public Visitor] --> FE[React Frontend]
    A[Portfolio Administrator] --> FE

    FE --> API[Express Backend]

    API --> AUTH[Authentication and Authorization]
    API --> CONTENT[Content Management]
    API --> MEDIA[Media Management]
    API --> INTEGRATION[External Integrations]

    AUTH --> DB[(Supabase PostgreSQL)]
    CONTENT --> DB
    MEDIA --> STORAGE[Supabase Storage]

    INTEGRATION --> GH[GitHub API]
    INTEGRATION --> AI[Google Gemini]

    CONTENT --> LOCAL[Local Development Fallback]
```

The frontend handles presentation and user interactions, while the backend manages authentication, validation, content publication, storage access and external integrations.

## Repository Structure

```text
Portfolio/
│
├── .agents/
│   └── skills/
│       └── ponytail/              # Development skill instructions
│
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                # Continuous integration
│   │   ├── codeql-analysis.yml   # Static security analysis
│   │   └── deployed-security.yml # Deployment security checks
│   └── dependabot.yml            # Dependency update automation
│
├── src/                          # Frontend application
│   │
│   ├── components/
│   │   ├── admin/
│   │   │   ├── ProjectConfirmation.tsx
│   │   │   ├── ProjectForm.tsx
│   │   │   ├── ProjectPreview.tsx
│   │   │   └── ProjectVideoUpload.tsx
│   │   │
│   │   ├── common/
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── EngineeringModeBadge.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── PhotoFrame.tsx
│   │   │   ├── ResumeModal.tsx
│   │   │   ├── SocialIcons.ts
│   │   │   └── WarpedMeshBackground.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   │
│   │   └── sections/
│   │       ├── Hero.tsx
│   │       ├── About.tsx
│   │       ├── Architecture.tsx
│   │       ├── Engineering.tsx
│   │       ├── ExperienceEducation.tsx
│   │       ├── SelectedWork.tsx
│   │       ├── ProjectShowcase.tsx
│   │       ├── ProjectVideoPlayer.tsx
│   │       ├── ResumeSection.tsx
│   │       └── ContactSection.tsx
│   │
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── AdminPage.tsx
│   │   ├── CaseStudyPage.tsx
│   │   ├── LegalPage.tsx
│   │   └── NotFoundPage.tsx
│   │
│   ├── content/
│   │   ├── index.tsx
│   │   ├── portfolioData.ts
│   │   ├── legalRoutes.ts
│   │   ├── projectVideo.ts
│   │   ├── posterUpload.ts
│   │   ├── videoUpload.ts
│   │   └── types.ts
│   │
│   ├── services/
│   │   └── apiResponse.ts
│   │
│   ├── utils/
│   │   └── resumeManager.ts
│   │
│   ├── App.tsx                   # Application composition
│   ├── main.tsx                  # React entry point
│   └── index.css                 # Global styling
│
├── server/                       # Backend services
│   ├── authService.ts            # Authentication and sessions
│   ├── assetManager.ts           # Managed media operations
│   ├── cloudStorage.ts           # Cloud storage integration
│   ├── discovery.ts              # Search discovery functionality
│   ├── githubPublication.ts      # GitHub publication rules
│   ├── githubService.ts          # GitHub API integration
│   ├── portfolioStore.ts         # Content persistence
│   ├── portfolioValidation.ts    # Content validation
│   ├── projectVideoStorage.ts    # Video storage management
│   ├── resumeService.ts          # Resume processing
│   └── types.ts                  # Backend type definitions
│
├── server.ts                     # Express server entry point
│
├── supabase/
│   └── migrations/               # Database schema and permissions
│
├── public/
│   ├── images/                   # Profile and optimized images
│   ├── resume.pdf                # Public resume
│   ├── favicon.svg               # Website identity
│   ├── og-preview.png            # Social sharing preview
│   ├── site.webmanifest          # Website manifest
│   ├── robots.txt                # Crawler directives
│   ├── sitemap.xml               # Search indexing
│   ├── theme-init.js             # Theme initialization
│   └── ...                       # Icons and verification assets
│
├── data/                         # Local content and assets
│   ├── syncedPortfolio.json
│   ├── profile-photo.png
│   └── uploaded-resume.pdf
│
├── tests/
│   ├── fixtures/
│   ├── discovery.test.ts
│   ├── github-publication.test.ts
│   ├── legal-routes.test.ts
│   ├── local-storage.test.ts
│   ├── portfolio-core.test.ts
│   ├── portfolio-privileges.sql
│   ├── project-video-api.test.ts
│   ├── project-video-poster.test.ts
│   ├── project-video-upload.test.ts
│   ├── project-video.test.ts
│   ├── session.test.ts
│   └── storage-recovery.test.ts
│
├── scripts/
│   ├── check-browser.mjs
│   ├── check-built-client.mjs
│   ├── check-deployed-security.mjs
│   └── check-media-browser.mjs
│
├── docs/                         # Technical documentation
├── AGENTS.md                     # Development guidelines
├── SECURITY.md                   # Security documentation
├── .env.example                  # Local configuration template
├── .gitignore                    # Version control exclusions
├── index.html                    # HTML entry point
├── metadata.json                 # Project metadata
├── package.json                  # Dependencies and scripts
├── package-lock.json             # Dependency lockfile
├── eslint.config.js              # Linting configuration
├── tsconfig.json                 # TypeScript configuration
├── vite.config.ts                # Build configuration
└── README.md                     # Project documentation
```

## Engineering Quality

### Security and Privacy

The application incorporates server-side authentication, route protection, request validation, rate limiting, publication-aware media access and automated security checks.

Sensitive credentials are managed through server-side configuration. Managed uploads use private storage and temporary authorized access.

Additional information is available in [SECURITY.md](SECURITY.md).

### Performance and Accessibility

The project prioritizes responsive layouts, efficient asset delivery, accessible interface components, cross-device compatibility and reliable media playback.

Browser-based verification and Lighthouse audits support continuous performance and accessibility improvements.

### Search Discoverability

The application includes sitemap and robots files, social sharing metadata and search-engine verification assets.

SEO, Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO) remain ongoing discoverability objectives.

## Getting Started

### Prerequisites

- Git
- npm
- Node.js 22.18+ on the 22.x release line, or Node.js 24.11+

### Installation

```powershell
git clone https://github.com/sainithinreddy06/Portfolio.git
cd Portfolio
npm ci
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:3000`, or the address displayed by the development server.

The public portfolio supports local development content. External integrations can be configured using the supplied configuration template when required.

## Development and Testing

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Generate production builds |
| `npm start` | Start production application |
| `npm run typecheck` | Validate TypeScript |
| `npm run lint` | Run static code checks |
| `npm test` | Execute regression tests |
| `npm run lighthouse` | Generate Lighthouse audit report |

The regression suite covers authentication, content publication, storage operations, search discovery, legal routes and project media functionality.

Before releasing changes, run:

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

GitHub Actions supports automated integration and security verification.

## Deployment

The application is deployed on Render using a unified Node.js service, with Supabase supporting persistent content and managed media storage.

Production configuration, service availability and external integration settings determine deployment behaviour.

[View Live Deployment](https://sai-nithin-portfolio.onrender.com/)

## Limitations

- Hosting performance depends on the configured Render service.
- External integrations depend on their respective providers.
- Durable content management requires persistent storage.
- Externally hosted media remains subject to provider restrictions.

## Technical Documentation

| Document | Description |
|---|---|
| [SECURITY.md](SECURITY.md) | Security and deployment guidance |
| [AGENTS.md](AGENTS.md) | Development and engineering guidelines |
| [Deployment Readiness](docs/READINESS.md) | Production readiness and verification |
| [Privacy and Accessibility](docs/PRIVACY-ACCESSIBILITY.md) | Privacy and accessibility considerations |
| [Search Discovery](docs/SEARCH-DISCOVERY.md) | Search visibility and discovery |
| [Project Video Uploads](docs/PROJECT-VIDEO-UPLOAD.md) | Media configuration and playback verification |
| [GitHub Workflows](.github/workflows/) | Automated integration and security checks |

## Author

**Sai Nithin Reddy**

Computer Science and Engineering  
Chaitanya Bharathi Institute of Technology, Hyderabad

Software Engineering · Applied AI · Full-Stack Development · System Architecture

[Portfolio](https://sai-nithin-portfolio.onrender.com/) · [GitHub](https://github.com/sainithinreddy06)

---

A portfolio focused on presenting software projects alongside the engineering decisions, architecture and implementation behind them.
