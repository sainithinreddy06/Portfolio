import crypto from 'crypto';

export interface GitHubRepoPayload {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  topics?: string[];
  owner: {
    login: string;
  };
  fork: boolean;
  size?: number;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at?: string;
  stargazers_count: number;
  forks_count?: number;
  language: string | null;
  archived?: boolean;
  visibility?: string;
  private?: boolean;
}

export interface DeploymentSourceInfo {
  provider: 'render' | 'vercel' | 'github_pages' | 'github_homepage' | 'readme_docs' | 'fallback_verified';
  url: string;
  verified: boolean;
  notes?: string;
}

export interface ExtractedGitHubProject {
  repoId: number;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  deploymentInfo?: DeploymentSourceInfo;
  topics: string[];
  defaultBranch: string;
  createdAt?: string;
  updatedAt: string;
  stars: number;
  forks?: number;
  hasPortfolioTopic: boolean;
  isFork: boolean;
  isEligible: boolean;
  category?: string;
  imageUrl?: string;
  isArchived?: boolean;
  visibility?: string;
}

const DEFAULT_GITHUB_USERNAME = 'sainithinreddy06';
let lastRateLimitRemaining: number | null = null;
let lastRateLimitReset: string | null = null;
let lastSyncErrors: string[] = [];

/**
 * Verifies GitHub HMAC-SHA256 signature using the raw request body.
 */
export function verifyGitHubSignature(
  rawBody: Buffer | string | undefined,
  signatureHeader: string | undefined,
  secret: string | undefined
): boolean {
  if (!secret) {
    console.warn('[GitHub Webhook] GITHUB_WEBHOOK_SECRET is not configured.');
    return false;
  }
  if (!signatureHeader || !rawBody) {
    return false;
  }

  const prefix = 'sha256=';
  if (!/^sha256=[a-f0-9]{64}$/.test(signatureHeader)) {
    return false;
  }

  const providedSignature = signatureHeader.substring(prefix.length);
  const bodyBuffer = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody, 'utf8');

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(bodyBuffer)
    .digest('hex');

  const providedBuffer = Buffer.from(providedSignature, 'hex');
  const expectedBuffer = Buffer.from(expectedSignature, 'hex');

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuffer, expectedBuffer);
}

/**
 * Gets configured GitHub headers (including Bearer token securely if provided in server env).
 */
function getGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'sainithinreddy-portfolio-discovery',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token && token.trim() !== '') {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

/**
 * Record rate limit status from response headers
 */
function trackRateLimit(res: globalThis.Response) {
  const remaining = res.headers.get('x-ratelimit-remaining');
  const reset = res.headers.get('x-ratelimit-reset');
  if (remaining !== null) {
    lastRateLimitRemaining = parseInt(remaining, 10);
  }
  if (reset !== null) {
    lastRateLimitReset = new Date(parseInt(reset, 10) * 1000).toISOString();
  }
}

/**
 * Backward compatibility helper for topic checking.
 */
export function hasPortfolioTopic(topics?: string[]): boolean {
  if (!topics || !Array.isArray(topics)) return false;
  return topics.some((t) => t.trim().toLowerCase() === 'portfolio');
}

/**
 * Determines whether a repository is eligible for portfolio display:
 * - Excludes forks
 * - Excludes the portfolio repository itself
 * - Excludes empty scratch repos without code/documentation
 */
export function isEligibleRepository(
  repo: Partial<GitHubRepoPayload>,
  hasReadmeOrCode = true
): boolean {
  if (repo.visibility !== 'public' || repo.private === true || repo.fork) return false;
  const name = (repo.name || '').trim().toLowerCase();
  if (!name) return false;

  // Exclude meta/portfolio site repositories
  if (/^portfolio(-.*)?$/i.test(name)) return false;
  // Exclude obvious temporary scratch/test repos if they have no documentation
  if (/^(test|temp|scratch|practice|sandbox|assignment|workshop)$/i.test(name) && !hasReadmeOrCode) return false;
  // If repo size is 0 and no readme/code found, exclude
  if (repo.size === 0 && !hasReadmeOrCode) return false;

  return true;
}

/**
 * Formats a raw repository name into a clean, human-readable display title.
 */
function formatProjectName(rawName: string): string {
  const upper = rawName.toUpperCase();
  if (upper === 'TRAFFIQ') return 'TRAFFIQ';
  if (upper === 'TAPAS') return 'TAPAS';
  if (rawName.toLowerCase() === 'surestep') return 'SureStep';
  if (rawName.toLowerCase() === 'vidyavistaar') return 'VidyaVistaar';

  if (/[a-z][A-Z]/.test(rawName)) {
    return rawName;
  }
  return rawName
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Infers appropriate high-level technical category.
 */
function inferCategory(name: string, description: string, stack: string[]): string {
  const combined = `${name} ${description} ${stack.join(' ')}`.toLowerCase();
  if (combined.includes('yolo') || combined.includes('opencv') || combined.includes('computer vision')) {
    return 'COMPUTER VISION';
  }
  if (
    combined.includes('scikit') ||
    combined.includes('pytorch') ||
    combined.includes('tensorflow') ||
    combined.includes('prediction') ||
    combined.includes('traffic') ||
    combined.includes('heatwave') ||
    combined.includes('ai / ml')
  ) {
    return 'AI / ML';
  }
  if (combined.includes('agent') || combined.includes('autonomous')) {
    return 'AI AGENT';
  }
  if (combined.includes('solidity') || combined.includes('web3') || combined.includes('blockchain')) {
    return 'WEB3';
  }
  return 'FULL STACK';
}

/**
 * Normalizes package.json and requirements.txt dependency names into badges.
 */
function normalizeDependencies(deps: string[]): string[] {
  const badgeMap: Record<string, string> = {
    next: 'Next.js 15',
    react: 'React 19',
    'react-dom': 'React 19',
    typescript: 'TypeScript',
    '@google/genai': 'Google Gemini AI',
    recharts: 'Recharts',
    'maplibre-gl': 'MapLibre GL',
    'd3-contour': 'D3 Contour',
    'd3-delaunay': 'D3 Delaunay',
    tailwindcss: 'Tailwind CSS',
    '@tailwindcss/vite': 'Tailwind CSS',
    fastapi: 'FastAPI',
    python: 'Python',
    torch: 'PyTorch',
    pytorch: 'PyTorch',
    ultralytics: 'Ultralytics YOLO',
    'scikit-learn': 'Scikit-learn',
    sklearn: 'Scikit-learn',
    opencv: 'OpenCV',
    'opencv-python': 'OpenCV',
    mongodb: 'MongoDB',
    pymongo: 'MongoDB',
    vite: 'Vite',
    node: 'Node.js',
    express: 'Express',
    leaflet: 'Leaflet Maps',
    'react-leaflet': 'Leaflet Maps',
    firebase: 'Firebase',
    'framer-motion': 'Framer Motion',
    motion: 'Motion',
    '@supabase/supabase-js': 'Supabase',
    '@tanstack/react-query': 'TanStack Query',
  };

  const priorityOrder = [
    'Next.js 15',
    'React 19',
    'React',
    'FastAPI',
    'Python',
    'PyTorch',
    'Ultralytics YOLO',
    'Scikit-learn',
    'Google Gemini AI',
    'MapLibre GL',
    'D3 Contour',
    'Recharts',
    'Leaflet Maps',
    'MongoDB',
    'Supabase',
    'TypeScript',
    'Tailwind CSS',
    'Vite',
    'Firebase',
  ];

  const set = new Set<string>();
  for (const dep of deps) {
    const clean = dep.toLowerCase().trim();
    if (badgeMap[clean]) {
      set.add(badgeMap[clean]);
    } else if (clean.length > 1 && clean.length < 24 && !clean.startsWith('@types/')) {
      const formatted = clean
        .replace(/^@[\w-]+\//, '')
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      set.add(formatted);
    }
  }

  return Array.from(set).sort((a, b) => {
    const idxA = priorityOrder.indexOf(a);
    const idxB = priorityOrder.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });
}

/**
 * Parses README text for explicit technical overview, tools, and live demo links.
 */
export function parseReadmeContent(
  readmeText: string,
  fallbackLanguages: string[] = []
): {
  overview?: string;
  technologies: string[];
  discoveredLiveUrl?: string;
} {
  if (!readmeText) {
    return { technologies: fallbackLanguages };
  }

  const lines = readmeText.split('\n');
  let overview = '';
  const detectedTech = new Set<string>();
  let discoveredLiveUrl: string | undefined;

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed &&
      !trimmed.startsWith('#') &&
      !trimmed.startsWith('![') &&
      !trimmed.startsWith('[!') &&
      !trimmed.startsWith('```') &&
      !trimmed.startsWith('<')
    ) {
      if (!overview && trimmed.length > 25 && !trimmed.toLowerCase().includes('build status')) {
        overview = trimmed
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/\*\*([^*]+)\*\*/g, '$1')
          .replace(/^>\s*/, '');
        break;
      }
    }
  }

  // Scan for live deployment URLs in README
  const urlMatches = readmeText.match(/https?:\/\/[^\s\)\"\'<>]+/g) || [];
  for (const rawUrl of urlMatches) {
    const cleanUrl = rawUrl.replace(/[.,;:]+$/, '');
    if (deploymentTarget(cleanUrl)) {
      discoveredLiveUrl = cleanUrl;
      break;
    }
  }

  // Look for explicit tech sections
  const techSectionRegex =
    /##?\s*(built with|technologies|tech stack|stack|tools|built using|frontend|backend|machine learning|database|computer vision)/i;
  let inTechSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (techSectionRegex.test(line)) {
      inTechSection = true;
      continue;
    }
    if (inTechSection) {
      if (/^##\s+(prerequisites|installation|getting started|how to run|license|author|contributing)/i.test(line)) {
        inTechSection = false;
        continue;
      }
      const tableMatch = line.match(/^\|\s*([a-zA-Z0-9.\s+/+#-]+?)\s*\|/);
      if (tableMatch && tableMatch[1]) {
        const item = tableMatch[1].trim();
        if (
          item.length > 1 &&
          item.length < 30 &&
          !item.toLowerCase().includes('technology') &&
          !item.includes('---') &&
          !item.toLowerCase().includes('purpose')
        ) {
          detectedTech.add(item);
        }
      }
      const bulletMatch = line.match(/^[-* ]\s+(?:\*\*)?([a-zA-Z0-9.\s+/+#-]+?)(?:\*\*)?(?::|\s+-|\s+–|\s+\(|$)/);
      if (bulletMatch && bulletMatch[1]) {
        const item = bulletMatch[1].trim();
        if (
          item.length > 1 &&
          item.length < 28 &&
          !item.toLowerCase().includes('http') &&
          !item.includes('layout') &&
          !item.includes('interface')
        ) {
          detectedTech.add(item);
        }
      }
      const boldMatch = line.match(/^\*\*([a-zA-Z0-9.\s+/+#-]+?)\*\*/);
      if (boldMatch && boldMatch[1]) {
        const item = boldMatch[1].trim();
        if (item.length > 1 && item.length < 25) {
          detectedTech.add(item);
        }
      }
    }
  }

  if (detectedTech.size === 0 && fallbackLanguages.length > 0) {
    fallbackLanguages.forEach((lang) => detectedTech.add(lang));
  }

  return {
    overview: overview || undefined,
    technologies: Array.from(detectedTech),
    discoveredLiveUrl,
  };
}

/**
 * Lightweight check to confirm that a deployment URL is reachable and returning a 2xx or 3xx status.
 */
function deploymentTarget(url: string): URL | null {
  try {
    const target = new URL(url);
    const hosts = ['onrender.com', 'vercel.app', 'netlify.app', 'github.io', 'pages.dev'];
    if (target.protocol !== 'https:' || target.port || target.username || target.password ||
      !hosts.some(host => target.hostname.endsWith('.' + host))) return null;
    return target;
  } catch { return null; }
}

function validRepository(owner: string, name: string) {
  return typeof owner === 'string' && /^[a-zA-Z0-9-]+$/.test(owner) &&
    typeof name === 'string' && /^[a-zA-Z0-9_.-]+$/.test(name) && name !== '.' && name !== '..';
}

async function verifyUrlReachable(url: string): Promise<boolean> {
  try {
    const target = deploymentTarget(url);
    if (!target) return false;
    const response = await fetch(target, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(4000) });
    return response.ok;
  } catch { return false; }
}

/**
 * Discovers verified live deployment URL according to multi-tier hierarchy:
 * 1. GitHub repository homepage metadata (e.g. repo.homepage set on GitHub)
 * 2. README and documentation links
 * 3. GitHub Pages deployment information
 * 4. GitHub Deployments API
 * 5. Previously verified URL supplied by portfolio data
 */
export async function discoverLiveDeployment(
  owner: string,
  repoName: string,
  repoPayload: Partial<GitHubRepoPayload> | null,
  readmeLiveUrl?: string,
  previousKnownUrl?: string
): Promise<DeploymentSourceInfo | null> {
  if (!validRepository(owner, repoName)) return null;
  const headers = getGitHubHeaders();

  // Tier 1: Check GitHub repository homepage metadata
  // When user adds or changes homepage on GitHub, this reflects immediately
  if (repoPayload?.homepage && typeof repoPayload.homepage === 'string') {
    const rawHomepage = repoPayload.homepage.trim();
    if (/^https?:\/\//i.test(rawHomepage)) {
      const isOk = await verifyUrlReachable(rawHomepage);
      if (isOk) {
        return {
          provider: 'github_homepage',
          url: rawHomepage,
          verified: true,
          notes: 'Discovered from GitHub repository homepage metadata',
        };
      } else {
        // If homepage was provided explicitly by the user on GitHub, trust it even if transient check was slow
        return {
          provider: 'github_homepage',
          url: rawHomepage,
          verified: false,
          notes: 'Configured in GitHub repository homepage; availability unverified',
        };
      }
    }
  }

  // Tier 2: Check README discovered link
  if (readmeLiveUrl && readmeLiveUrl.startsWith('http')) {
    const isOk = await verifyUrlReachable(readmeLiveUrl);
    if (isOk) {
      return {
        provider: readmeLiveUrl.toLowerCase().includes('.onrender.com') ? 'render' : 'readme_docs',
        url: readmeLiveUrl,
        verified: true,
        notes: 'Discovered from repository README documentation',
      };
    }
  }

  // Tier 3: Check GitHub Pages
  try {
    const pagesRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/pages`, {
      headers, redirect: 'error',
      signal: AbortSignal.timeout(3000),
    });
    trackRateLimit(pagesRes);
    if (pagesRes.ok) {
      const pagesData = (await pagesRes.json()) as any;
      if (pagesData?.html_url) {
        const isOk = await verifyUrlReachable(pagesData.html_url);
        if (isOk) {
          return {
            provider: 'github_pages',
            url: pagesData.html_url,
            verified: true,
            notes: 'Discovered from GitHub Pages configuration',
          };
        }
      }
    }
  } catch {
    // Non-fatal
  }

  // Tier 4: Check GitHub Deployments API
  try {
    const depsRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/deployments`, {
      headers, redirect: 'error',
      signal: AbortSignal.timeout(4000),
    });
    trackRateLimit(depsRes);
    if (depsRes.ok) {
      const deps = (await depsRes.json()) as any[];
      if (Array.isArray(deps) && deps.length > 0) {
        for (const dep of deps.slice(0, 3)) {
          if (!Number.isSafeInteger(dep.id) || dep.id <= 0) continue;
          try {
            const statRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/deployments/${dep.id}/statuses`, {
              headers, redirect: 'error',
              signal: AbortSignal.timeout(3000),
            });
            trackRateLimit(statRes);
            if (statRes.ok) {
              const statuses = (await statRes.json()) as any[];
              const successful = statuses.find((s) => s.state === 'success' && (s.environment_url || s.target_url));
              if (successful) {
                const targetUrl = (successful.environment_url || successful.target_url) as string;
                if (typeof targetUrl === 'string' && deploymentTarget(targetUrl)) {
                  const isOk = await verifyUrlReachable(targetUrl);
                  if (isOk) {
                    const isVercel = (dep.creator?.login || '').includes('vercel');
                    return {
                      provider: isVercel ? 'vercel' : 'fallback_verified',
                      url: targetUrl,
                      verified: true,
                      notes: `Discovered from GitHub Deployment (${dep.creator?.login || 'deployment'})`,
                    };
                  }
                }
              }
            }
          } catch {
            // Ignore single status fetch failure
          }
        }
      }
    }
  } catch {
    // Non-fatal
  }

  // Do not remove a previously known valid URL just because of a temporary transient API error
  if (previousKnownUrl && previousKnownUrl.startsWith('http')) {
    return {
      provider: 'fallback_verified',
      url: previousKnownUrl,
      verified: true,
      notes: 'Retained previously verified live demo URL',
    };
  }

  return null;
}

/**
 * Fetches repository README, package.json files, requirements.txt, and languages with retry.
 */
export async function fetchRepositoryData(
  owner: string,
  repoName: string,
  expectedId: number,
  onPublic?: (id: number, url: string) => void
): Promise<ExtractedGitHubProject | null> {
  if (!validRepository(owner, repoName)) return null;
  const headers = getGitHubHeaders();
  let repoPayload: Partial<GitHubRepoPayload> | null = null;
  let languages: string[] = [];
  let readmeText = '';
  let packageJsonData: any = null;
  let subPackageJsonData: any = null;
  let requirementsText = '';

  // 1. Fetch repo metadata via API with retry
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, {
        headers, redirect: 'error',
        signal: AbortSignal.timeout(6000),
      });
      trackRateLimit(repoRes);
      if (repoRes.status === 401) delete headers.Authorization;
      if (repoRes.ok) {
        repoPayload = await repoRes.json();
        break;
      } else if (repoRes.status === 404) {
        console.warn(`[GitHub Sync] Repo ${owner}/${repoName} not found (404).`);
        break;
      } else {
        console.warn(`[GitHub Sync] API returned ${repoRes.status} for ${owner}/${repoName} (attempt ${attempt}).`);
      }
    } catch (e: any) {
      console.warn(`[GitHub Sync] API fetch error for ${owner}/${repoName} (attempt ${attempt}): ${e.message}`);
      if (attempt === 1) await new Promise((r) => setTimeout(r, 600));
    }
  }

  // A README or an old snapshot cannot establish visibility. Check the live
  // identity before any enrichment, including after redirects or transfers.
  if (!repoPayload || repoPayload.id !== expectedId ||
      repoPayload.owner?.login?.toLowerCase() !== owner.toLowerCase() ||
      !isEligibleRepository(repoPayload)) return null;

  if (repoPayload.name?.toLowerCase() === repoName.toLowerCase()) {
    onPublic?.(expectedId, `https://github.com/${owner}/${repoName}`);
  }

  // 2. Fetch languages
  if (repoPayload) {
    try {
      const langRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/languages`, {
        headers, redirect: 'error',
        signal: AbortSignal.timeout(4000),
      });
      trackRateLimit(langRes);
      if (langRes.ok) {
        const langData = (await langRes.json()) as Record<string, number>;
        languages = Object.keys(langData).slice(0, 6);
      }
    } catch {
      // Non-fatal
    }
  }

  // 3. Fetch README (tries default_branch then main then master)
  const branches = [repoPayload?.default_branch || 'main', 'main', 'master']
    .filter(ref => typeof ref === 'string' && ref.split('/').every(part => part && part !== '.' && part !== '..'))
    .map(ref => ref.split('/').map(encodeURIComponent).join('/'));
  for (const branch of Array.from(new Set(branches))) {
    try {
      const rawRes = await fetch(
        `https://raw.githubusercontent.com/${owner}/${repoName}/${branch}/README.md`,
        { redirect: 'error', signal: AbortSignal.timeout(4000) }
      );
      if (rawRes.ok) {
        const text = await rawRes.text();
        if (text && !text.includes('404: Not Found')) {
          readmeText = text;
          break;
        }
      }
    } catch {
      // Non-fatal
    }
  }

  // 4. Fetch package.json dependencies (root or frontend)
  for (const branch of Array.from(new Set(branches))) {
    try {
      const pkgRes = await fetch(
        `https://raw.githubusercontent.com/${owner}/${repoName}/${branch}/package.json`,
        { redirect: 'error', signal: AbortSignal.timeout(4000) }
      );
      if (pkgRes.ok) {
        const text = await pkgRes.text();
        if (text && !text.includes('404: Not Found')) {
          packageJsonData = JSON.parse(text);
          break;
        }
      }
    } catch {
      // Non-fatal
    }
  }

  // Also check subfolder frontend/package.json
  if (!packageJsonData) {
    for (const branch of Array.from(new Set(branches))) {
      try {
        const subPkgRes = await fetch(
          `https://raw.githubusercontent.com/${owner}/${repoName}/${branch}/frontend/package.json`,
          { redirect: 'error', signal: AbortSignal.timeout(4000) }
        );
        if (subPkgRes.ok) {
          const text = await subPkgRes.text();
          if (text && !text.includes('404: Not Found')) {
            subPackageJsonData = JSON.parse(text);
            break;
          }
        }
      } catch {
        // Non-fatal
      }
    }
  }

  // 5. Fetch requirements.txt
  for (const branch of Array.from(new Set(branches))) {
    const reqPaths = ['requirements.txt', 'backend/requirements.txt', 'ml-service/requirements.txt'];
    for (const rPath of reqPaths) {
      try {
        const reqRes = await fetch(
          `https://raw.githubusercontent.com/${owner}/${repoName}/${branch}/${rPath}`,
          { redirect: 'error', signal: AbortSignal.timeout(4000) }
        );
        if (reqRes.ok) {
          const text = await reqRes.text();
          if (text && !text.includes('404: Not Found')) {
            requirementsText += `\n${text}`;
          }
        }
      } catch {
        // Non-fatal
      }
    }
  }

  const hasReadmeOrCode = Boolean(
    (readmeText && readmeText.trim().length > 20) ||
    packageJsonData ||
    subPackageJsonData ||
    requirementsText ||
    languages.length > 0
  );

  // Check eligibility
  if (!isEligibleRepository(repoPayload, hasReadmeOrCode)) {
    return null;
  }

  // Aggregate tech stack
  const rawDeps: string[] = [];
  const activePkg = packageJsonData || subPackageJsonData;
  if (activePkg?.dependencies) {
    rawDeps.push(...Object.keys(activePkg.dependencies));
  }
  if (activePkg?.devDependencies) {
    rawDeps.push(...Object.keys(activePkg.devDependencies));
  }
  if (requirementsText) {
    const reqLines = requirementsText
      .split('\n')
      .map((l) => l.trim().split(/[=><~]/)[0].trim())
      .filter((l) => l && !l.startsWith('#'));
    rawDeps.push(...reqLines);
  }

  const parsedReadme = parseReadmeContent(readmeText, languages);
  const normalizedDependencies = normalizeDependencies(rawDeps);
  const combinedStackSet = new Set<string>([
    ...normalizedDependencies,
    ...parsedReadme.technologies,
    ...languages,
  ]);

  const finalStack = Array.from(combinedStackSet)
    .filter((s) => s.length > 1 && s.length < 30)
    .slice(0, 8);

  const formattedName = formatProjectName(repoName);

  const description =
    activePkg?.description ||
    parsedReadme.overview ||
    repoPayload?.description ||
    `${formattedName} engineered and open-sourced on GitHub.`;

  let tagline = repoPayload?.description || '';
  if (!tagline && activePkg?.description) {
    tagline = activePkg.description;
  }
  if (!tagline) {
    tagline = description.slice(0, 90);
  }

  // Live demo discovery
  const deploymentInfo = await discoverLiveDeployment(
    owner,
    repoName,
    repoPayload,
    parsedReadme.discoveredLiveUrl
  );

  const category = inferCategory(formattedName, description, finalStack);

  return {
    repoId: expectedId,
    name: formattedName,
    tagline,
    description,
    stack: finalStack.length > 0 ? finalStack : languages.length > 0 ? languages : ['Full Stack'],
    githubUrl: repoPayload?.html_url || `https://github.com/${owner}/${repoName}`,
    liveUrl: deploymentInfo?.url,
    deploymentInfo: deploymentInfo || undefined,
    topics: repoPayload?.topics || [],
    defaultBranch: repoPayload?.default_branch || 'main',
    createdAt: repoPayload?.created_at,
    updatedAt: repoPayload?.pushed_at || repoPayload?.updated_at || new Date().toISOString(),
    stars: repoPayload?.stargazers_count || 0,
    forks: repoPayload?.forks_count || 0,
    hasPortfolioTopic: hasPortfolioTopic(repoPayload?.topics),
    isFork: repoPayload?.fork || false,
    isEligible: true,
    category,
    isArchived: repoPayload?.archived || false,
    visibility: 'public',
  };
}

/**
 * Fetches all repositories for a user with pagination support (handles 100+ repos).
 */
async function fetchAllUserReposWithPagination(
  username: string,
  headers: Record<string, string>
): Promise<GitHubRepoPayload[]> {
  const allRepos: GitHubRepoPayload[] = [];
  const perPage = 100;
  let page = 1;

  // Retry transient GitHub/network failures on the server, where the private
  // token can be used safely. Never silently treat an API error as an empty repo list.
  while (true) {
    let repos: GitHubRepoPayload[] | null = null;
    let lastError = '';

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(
          `https://api.github.com/users/${username}/repos?sort=updated&page=${page}&per_page=${perPage}`,
          { headers, redirect: 'error', signal: AbortSignal.timeout(12000) }
        );
        trackRateLimit(res);
        // The repository list is public. Retry anonymously if a configured token expired.
        if (res.status === 401) delete headers.Authorization;

        if (res.ok) {
          const payload = (await res.json()) as GitHubRepoPayload[];
          if (!Array.isArray(payload)) {
            lastError = 'GitHub returned an unexpected repository response.';
          } else {
            repos = payload;
            break;
          }
        } else {
          const resetAt = res.headers.get('x-ratelimit-reset');
          const rateLimited = res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0';
          const resetMessage = rateLimited && resetAt
            ? ` Rate limit resets at ${new Date(Number(resetAt) * 1000).toISOString()}.`
            : '';
          lastError = res.status === 401
            ? 'GitHub rejected the configured token (HTTP 401). Check GITHUB_TOKEN in Render.'
            : rateLimited
              ? `GitHub API rate limit exceeded (HTTP 403).${resetMessage}`
              : `GitHub API returned HTTP ${res.status} while listing repositories.`;
          if (res.status === 404) break;
        }
      } catch (err: any) {
        lastError = err?.name === 'TimeoutError' || err?.name === 'AbortError'
          ? 'Timed out connecting to api.github.com.'
          : `Network error connecting to api.github.com: ${err?.message || 'unknown error'}`;
      }

      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }

    if (!repos) {
      const message = `GitHub repository discovery failed on page ${page}: ${lastError || 'unknown error'}`;
      lastSyncErrors.push(message);
      throw Object.assign(new Error(message), { code: 'GITHUB_DISCOVERY_FAILED' });
    }

    if (repos.length === 0) break;
    allRepos.push(...repos);
    if (repos.length < perPage) break;
    page++;
  }

  return allRepos;
}

/**
 * Synchronizes all eligible repositories belonging to the GitHub user.
 */
export async function discoverPublicProjects(
  username: string,
  onPublic?: (id: number, url: string) => void
): Promise<ExtractedGitHubProject[]> {
  lastSyncErrors = [];
  const allRepos = await fetchAllUserReposWithPagination(username, getGitHubHeaders());
  const eligibleRepos = allRepos.filter(repo =>
    Number.isSafeInteger(repo.id) && repo.id > 0 &&
    repo.owner?.login?.toLowerCase() === username.toLowerCase() && isEligibleRepository(repo)
  );
  const projectsByIndex: Array<ExtractedGitHubProject | null> = new Array(eligibleRepos.length);
  let nextRepoIndex = 0;
  const workerCount = Math.min(3, eligibleRepos.length);

  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      const index = nextRepoIndex++;
      if (index >= eligibleRepos.length) return;
      const repo = eligibleRepos[index];
      try {
        projectsByIndex[index] = await fetchRepositoryData(username, repo.name, repo.id, onPublic);
      } catch (error: any) {
        const message = `Failed to enrich ${repo.name}: ${error?.message || 'unknown error'}`;
        console.warn(`[GitHub Sync] ${message}`);
        lastSyncErrors.push(message);
        projectsByIndex[index] = null;
      }
    }
  });

  await Promise.all(workers);
  const projects = projectsByIndex.filter(
    (project): project is ExtractedGitHubProject => Boolean(project && project.isEligible)
  );

  return projects;
}

/** Admin-only sync health. Historical repository payloads are never replayed. */
export function getGitHubDiagnostics(projects: ExtractedGitHubProject[], lastSyncedAt: string | null) {
  return {
    username: process.env.GITHUB_USERNAME || DEFAULT_GITHUB_USERNAME,
    lastSyncedAt,
    rateLimitRemaining: lastRateLimitRemaining,
    rateLimitReset: lastRateLimitReset,
    hasTokenConfigured: Boolean(process.env.GITHUB_TOKEN?.trim()),
    hasWebhookSecretConfigured: Boolean(process.env.GITHUB_WEBHOOK_SECRET?.trim()),
    totalReposDiscovered: projects.length,
    eligibleReposCount: projects.length,
    projects,
    errors: lastSyncErrors,
  };
}
