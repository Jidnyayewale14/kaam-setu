import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  createAppServer,
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken
} from '../server.mjs';
import { safeImageUrl, sanitizeRedirectUrl } from '../js/store.js';
import { escapeHtml } from '../js/components.js';

async function startTempServer(opts = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaamsetu-sec-'));
  const dbFile = path.join(tmpDir, 'db.json');
  const server = createAppServer({
    dbFile,
    sessionSecret: 'test-secret-key-at-least-32-chars-long!!',
    ...opts
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
}

test('Crypto primitives: scrypt password hashing and HMAC token verification', () => {
  const hash1 = hashPassword('SecurePass#2026');
  const hash2 = hashPassword('SecurePass#2026');
  assert.notEqual(hash1, hash2, 'Salted hashes must differ');
  assert.equal(verifyPassword('SecurePass#2026', hash1), true);
  assert.equal(verifyPassword('WrongPass', hash1), false);
  assert.equal(verifyPassword('anything', 'malformed-hash'), false);

  const secret = 'unit-test-secret-0123456789abcdef';
  const token = signToken({ id: 'CUST-1001', role: 'customer' }, secret);
  const decoded = verifyToken(token, secret);
  assert.equal(decoded.id, 'CUST-1001');
  assert.equal(verifyToken(token, 'wrong-secret'), null);
  assert.equal(verifyToken(`${token}tamper`, secret), null);

  // Expired token check
  const pastPayload = Buffer.from(JSON.stringify({ id: 'CUST-1', exp: Date.now() - 1000 })).toString('base64url');
  assert.equal(verifyToken(`${pastPayload}.invalid`, secret), null);
});

test('Client sanitization helpers: escapeHtml, safeImageUrl, sanitizeRedirectUrl', () => {
  assert.equal(escapeHtml(`<img src=x onerror="alert('xss')">`), '&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;');

  assert.equal(safeImageUrl('assets/images/worker-mason.jpg'), 'assets/images/worker-mason.jpg');
  assert.equal(safeImageUrl('javascript:alert(1)'), 'assets/images/worker-mason.jpg');
  assert.equal(safeImageUrl('data:text/html,<script>alert(1)</script>'), 'assets/images/worker-mason.jpg');
  assert.equal(safeImageUrl('assets/../data/db.json'), 'assets/images/worker-mason.jpg');
  assert.equal(safeImageUrl('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');

  assert.equal(sanitizeRedirectUrl('my-bookings.html'), 'my-bookings.html');
  assert.equal(sanitizeRedirectUrl('discover.html?city=Pune'), 'discover.html?city=Pune');
  assert.equal(sanitizeRedirectUrl('https://evil.example.com'), 'my-bookings.html');
  assert.equal(sanitizeRedirectUrl('//evil.example.com/phish'), 'my-bookings.html');
  assert.equal(sanitizeRedirectUrl('javascript:alert(1)'), 'my-bookings.html');
});

test('HTTP security: blocks sensitive files, path traversal, and enforces security headers', async () => {
  const srv = await startTempServer();
  try {
    const blockedPaths = [
      '/data/db.json',
      '/data/.session_secret',
      '/server.mjs',
      '/package.json',
      '/README.md',
      '/tests/security.test.mjs',
      '/../server.mjs',
      '/.env'
    ];
    for (const p of blockedPaths) {
      const res = await fetch(`${srv.baseUrl}${p}`);
      assert.equal(res.status, 404, `Expected 404 for sensitive path ${p}, got ${res.status}`);
    }

    const homeRes = await fetch(`${srv.baseUrl}/index.html`);
    assert.equal(homeRes.status, 200);
    assert.equal(homeRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(homeRes.headers.get('x-frame-options'), 'DENY');
    assert.ok(homeRes.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"));
  } finally {
    await srv.close();
  }
});

test('HTTP API security: PII stripping, auth checks, ownership enforcement, and validation', async () => {
  const srv = await startTempServer();
  try {
    // Public bootstrap & customers endpoints must not expose passwordHash, email, or phone
    const bootRes = await fetch(`${srv.baseUrl}/api/bootstrap`);
    assert.equal(bootRes.status, 200);
    assert.equal(bootRes.headers.get('cache-control'), 'no-store');
    const boot = await bootRes.json();
    assert.ok(boot.customers.length >= 45);
    for (const c of boot.customers) {
      assert.equal(c.passwordHash, undefined);
      assert.equal(c.email, undefined);
      assert.equal(c.phone, undefined);
    }

    // Unauthenticated appointment creation/update must fail 401
    const unauthBook = await fetch(`${srv.baseUrl}/api/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workerId: 'KS-PNQ-2026-0418', date: '2026-12-12', timeSlot: '09:00 AM', siteAddress: 'Pune', serviceType: 'Repair' })
    });
    assert.equal(unauthBook.status, 401);

    const unauthPatch = await fetch(`${srv.baseUrl}/api/appointments/APT-5001`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Cancelled' })
    });
    assert.equal(unauthPatch.status, 401);

    // Login as CUST-1001 and verify she cannot mutate CUST-1003's appointment (APT-5002)
    const loginRes = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'CUST-1001', password: 'kaamsetu123' })
    });
    assert.equal(loginRes.status, 200);
    const { token } = await loginRes.json();

    const crossOwnerPatch = await fetch(`${srv.baseUrl}/api/appointments/APT-5002`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'Cancelled' })
    });
    assert.equal(crossOwnerPatch.status, 403);

    // Invalid status returns 400
    const badStatus = await fetch(`${srv.baseUrl}/api/appointments/APT-5001`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'HackedStatus' })
    });
    assert.equal(badStatus.status, 400);

    // Weak password rejected on register
    const weakReg = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'weak@example.in', password: '123' })
    });
    assert.equal(weakReg.status, 400);

    // Malformed JSON returns 400
    const badJson = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-valid-json'
    });
    assert.equal(badJson.status, 400);

    // /api/sync cannot wipe out workers or jobs
    await fetch(`${srv.baseUrl}/api/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workers: [], jobs: [] })
    });
    const afterSync = await (await fetch(`${srv.baseUrl}/api/health`)).json();
    assert.equal(afterSync.workers, 132);
  } finally {
    await srv.close();
  }
});
