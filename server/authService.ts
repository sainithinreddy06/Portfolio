import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { StoreError } from './portfolioStore';
import type { Request, Response, NextFunction } from 'express';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const SECRET_FILE = path.join(DATA_DIR, '.session-secret');
const SESSIONS_FILE = path.join(DATA_DIR, 'admin-sessions.json');
const RATE_LIMITS_FILE = path.join(DATA_DIR, 'rate-limits.json');

// Admin identity is configured only on the server; no hardcoded login defaults.
export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
export const ALLOWED_ADMIN_USERS = ADMIN_EMAIL ? [ADMIN_EMAIL] : [];

// Rate limiting parameters
const MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const BLOCK_DURATION_MS = 30 * 60 * 1000; // 30 minutes lockout

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch {}
  }
}

const passwordHashPattern = /^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{128})$/;
let activeVerifications = 0;

export function isAuthConfigured(): boolean {
  if (!ADMIN_EMAIL) return false;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  return hash ? passwordHashPattern.test(hash) : !!process.env.ADMIN_PASSWORD?.trim();
}

const migrationSalt = crypto.randomBytes(16);
function derivePassword(value: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(value, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 },
      (err, key) => err ? reject(err) : resolve(key));
  });
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!isAuthConfigured() || !password || Buffer.byteLength(password) > 1024) return false;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (activeVerifications >= 2) throw new StoreError(429, 'Login is busy. Please retry.');
  activeVerifications++;
  try {
    const parsed = hash && passwordHashPattern.exec(hash);
    const salt = parsed ? Buffer.from(parsed[1], 'hex') : migrationSalt;
    const expected = parsed ? Buffer.from(parsed[2], 'hex') : await derivePassword(process.env.ADMIN_PASSWORD!.trim(), salt);
    const actual = await derivePassword(password, salt);
    return crypto.timingSafeEqual(actual, expected);
  } finally {
    activeVerifications--;
  }
}

export const sessionCookie = 'portfolio_admin';

export function requestToken(req: Request): string | undefined {
  const bearer = req.get('authorization');
  if (bearer?.startsWith('Bearer ')) return bearer.slice(7).trim();
  const legacy = req.get('x-admin-token');
  if (legacy) return legacy;
  return req.headers.cookie?.split(';').map(part => part.trim())
    .find(part => part.startsWith(sessionCookie + '='))?.slice(sessionCookie.length + 1);
}

/**
 * Retrieves or generates the persistent HMAC secret key.
 */
export function getSessionSecret(): string {
  ensureDataDir();
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 32) {
    return process.env.SESSION_SECRET.trim();
  }
  if (fs.existsSync(SECRET_FILE)) {
    try {
      const secret = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      if (secret.length >= 32) return secret;
    } catch {
      // fallback to generation
    }
  }
  const newSecret = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(SECRET_FILE, newSecret, { mode: 0o600 });
  } catch (err) {
    throw new Error('Session storage is unavailable.');
  }
  return newSecret;
}

interface StoredSession {
  tokenHash: string;
  user: string;
  createdAt: number;
  expiresAt: number;
}

function loadSessions(): StoredSession[] {
  ensureDataDir();
  if (!fs.existsSync(SESSIONS_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(SESSIONS_FILE, 'utf8');
    const list: StoredSession[] = JSON.parse(raw);
    const now = Date.now();
    if (!Array.isArray(list)) throw new Error();
    return list.filter((s) => s.expiresAt > now);
  } catch {
    throw new Error('Session storage is unavailable.');
  }
}

function saveSessions(sessions: StoredSession[]): void {
  ensureDataDir();
  fs.writeFileSync(SESSIONS_FILE + '.tmp', JSON.stringify(sessions), { mode: 0o600 });
  fs.renameSync(SESSIONS_FILE + '.tmp', SESSIONS_FILE);
}

// -------------------------------------------------------------
// PERSISTENT RATE LIMITING (SURVIVES RESTARTS)
// -------------------------------------------------------------

interface RateLimitRecord {
  count: number;
  firstAttempt: number;
  blockedUntil?: number;
}

function loadRateLimits(): Record<string, RateLimitRecord> {
  ensureDataDir();
  if (!fs.existsSync(RATE_LIMITS_FILE)) return {};
  try {
    const raw = fs.readFileSync(RATE_LIMITS_FILE, 'utf8');
    const data = JSON.parse(raw);
    const now = Date.now();
    const pruned: Record<string, RateLimitRecord> = {};
    if (data && typeof data === 'object') {
      for (const [ip, rec] of Object.entries(data as Record<string, RateLimitRecord>)) {
        if (rec && typeof rec === 'object') {
          if ((rec.blockedUntil && rec.blockedUntil > now) || (now - rec.firstAttempt < RATE_LIMIT_WINDOW_MS)) {
            pruned[ip] = rec;
          }
        }
      }
    }
    return pruned;
  } catch {
    throw new Error('Login rate-limit storage is unavailable.');
  }
}

function saveRateLimits(map: Record<string, RateLimitRecord>): void {
  ensureDataDir();
  fs.writeFileSync(RATE_LIMITS_FILE + '.tmp', JSON.stringify(map), { mode: 0o600 });
  fs.renameSync(RATE_LIMITS_FILE + '.tmp', RATE_LIMITS_FILE);
}

/**
 * Checks persistent rate limiting for login attempts
 */
export function checkLoginRateLimit(ip: string): { allowed: boolean; waitSeconds?: number } {
  const now = Date.now();
  const limits = loadRateLimits();
  const record = limits[ip];
  if (!record) return { allowed: true };

  if (record.blockedUntil && record.blockedUntil > now) {
    const waitSeconds = Math.ceil((record.blockedUntil - now) / 1000);
    return { allowed: false, waitSeconds };
  }

  // Reset window if older than window
  if (now - record.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    delete limits[ip];
    saveRateLimits(limits);
    return { allowed: true };
  }

  if (record.count >= MAX_ATTEMPTS) {
    record.blockedUntil = now + BLOCK_DURATION_MS;
    limits[ip] = record;
    saveRateLimits(limits);
    const waitSeconds = Math.ceil(BLOCK_DURATION_MS / 1000);
    return { allowed: false, waitSeconds };
  }

  return { allowed: true };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const limits = loadRateLimits();
  const record = limits[ip];
  if (!record || now - record.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    limits[ip] = { count: 1, firstAttempt: now };
  } else {
    record.count += 1;
    if (record.count >= MAX_ATTEMPTS) {
      record.blockedUntil = now + BLOCK_DURATION_MS;
    }
    limits[ip] = record;
  }
  saveRateLimits(limits);
}

export function recordSuccessfulLogin(ip: string): void {
  const limits = loadRateLimits();
  if (limits[ip]) {
    delete limits[ip];
    saveRateLimits(limits);
  }
}

/**
 * Creates an HMAC signed session token that lasts for 7 days.
 */
export function createAdminSession(user: string): { token: string; expiresAt: number } {
  const secret = getSessionSecret();
  const now = Date.now();
  const expiresAt = now + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = {
    user: user.toLowerCase().trim(),
    iat: now,
    exp: expiresAt,
    salt: crypto.randomBytes(16).toString('hex'),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const token = `${payloadB64}.${signature}`;

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const sessions = loadSessions();
  sessions.push({
    tokenHash,
    user: payload.user,
    createdAt: now,
    expiresAt,
  });
  saveSessions(sessions);

  return { token, expiresAt };
}

/**
 * Validates a session token
 */
export function verifyAdminToken(token: string | undefined): { valid: boolean; user?: string; error?: string } {
  if (!isAuthConfigured()) return { valid: false, error: 'Admin access is disabled.' };
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Token is missing' };
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return { valid: false, error: 'Invalid token format' };
  }

  const [payloadB64, signature] = parts;
  const secret = getSessionSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');

  if (Buffer.byteLength(signature) !== Buffer.byteLength(expectedSig) || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
    return { valid: false, error: 'Invalid token signature' };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const now = Date.now();
    if (payload.user !== ADMIN_EMAIL || !payload.exp || payload.exp <= now) {
      return { valid: false, error: 'Session token has expired' };
    }

    // Check if token was revoked
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const sessions = loadSessions();
    const match = sessions.find((s) => s.tokenHash === tokenHash);
    if (!match) {
      return { valid: false, error: 'Session has been invalidated or logged out' };
    }

    return { valid: true, user: payload.user };
  } catch {
    return { valid: false, error: 'Malformed token payload' };
  }
}

/**
 * Revokes a session token on logout
 */
export function revokeAdminSession(token: string | undefined): void {
  if (!token) return;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const sessions = loadSessions().filter((s) => s.tokenHash !== tokenHash);
  saveSessions(sessions);
}

/**
 * Express middleware to enforce admin authentication
 */
export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = requestToken(req);

  if (token) {
    const result = verifyAdminToken(token);
    if (result.valid) {
      (req as any).adminUser = result.user;
      return next();
    }
  }

  return res.status(401).json({
    success: false,
    error: 'Unauthorized. Valid admin session token or admin authorization required.',
    requiresLogin: true,
  });
}

