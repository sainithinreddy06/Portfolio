import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('sessions expire and an unreadable session archive fails closed', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'portfolio-session-'));
  const cwd = process.cwd();
  process.chdir(dir);
  process.env.ADMIN_EMAIL = 'editor@example.invalid';
  process.env.ADMIN_PASSWORD = 'fixture-password';
  process.env.SESSION_SECRET = 'test-only-key-for-the-isolated-session-fixture';
  try {
    const { createAdminSession, verifyAdminToken } = await import('../server/authService.ts');
    const { token, expiresAt } = createAdminSession('editor@example.invalid');
    assert.equal(verifyAdminToken(token).valid, true);
    const clock = t.mock.method(Date, 'now', () => expiresAt);
    assert.equal(verifyAdminToken(token).valid, false);
    clock.mock.restore();
    await writeFile('data/admin-sessions.json', '{');
    assert.equal(verifyAdminToken(token).valid, false);
    assert.throws(() => createAdminSession('editor@example.invalid'), /storage/);
  } finally {
    process.chdir(cwd);
    await rm(dir, { recursive: true, force: true });
  }
});

test('configured scrypt verifier takes precedence over the migration password', async () => {
  const { randomBytes, scryptSync } = await import('node:crypto');
  const { verifyAdminPassword } = await import('../server/authService.ts');
  const salt = randomBytes(16);
  const password = 'synthetic hash fixture';
  const digest = scryptSync(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 });
  process.env.ADMIN_PASSWORD_HASH = ['scrypt-v1', salt.toString('hex'), digest.toString('hex')].join(':');
  try {
    assert.equal(await verifyAdminPassword(password), true);
    assert.equal(await verifyAdminPassword('fixture-password'), false);
    process.env.ADMIN_PASSWORD_HASH = 'incomplete';
    assert.equal(await verifyAdminPassword('fixture-password'), false);
  } finally {
    delete process.env.ADMIN_PASSWORD_HASH;
  }
});
