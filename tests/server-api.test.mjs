import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createAppServer } from '../server.mjs';

async function startTempServer(dbFileOverride = null) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaamsetu-api-'));
  const dbFile = dbFileOverride || path.join(tmpDir, 'db.json');
  const server = createAppServer({
    dbFile,
    sessionSecret: 'api-integration-test-secret-key-32-chars'
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    dbFile,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      if (!dbFileOverride) fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
}

test('API integration: health, registration, duplicate rejection, login, booking, and status transitions', async () => {
  const srv = await startTempServer();
  try {
    const health = await (await fetch(`${srv.baseUrl}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.schemaVersion, 7);
    assert.equal(health.workers, 132);
    assert.equal(health.customers, 45);

    // Register a new customer
    const regRes = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Kavita Kulkarni',
        email: 'kavita.k@example.in',
        phone: '+91 98220 77889',
        accountType: 'Homeowner',
        city: 'Pune',
        locality: 'Kothrud',
        password: 'StrongPassword99'
      })
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    assert.equal(regData.customer.name, 'Kavita Kulkarni');
    assert.equal(regData.customer.passwordHash, undefined);
    assert.ok(regData.token);

    // Duplicate email rejected with 409
    const dupRes = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Another Name',
        email: 'kavita.k@example.in',
        password: 'StrongPassword99'
      })
    });
    assert.equal(dupRes.status, 409);

    // Login by phone number
    const loginRes = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: '+919822077889',
        password: 'StrongPassword99'
      })
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.equal(loginData.customer.id, regData.customer.id);

    // /api/auth/me returns full profile
    const meRes = await fetch(`${srv.baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginData.token}` }
    });
    assert.equal(meRes.status, 200);
    const meData = await meRes.json();
    assert.equal(meData.customer.email, 'kavita.k@example.in');

    // Create appointment as authenticated customer
    const aptRes = await fetch(`${srv.baseUrl}/api/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginData.token}`
      },
      body: JSON.stringify({
        workerId: 'KS-PNQ-2026-0418',
        date: '2026-12-20',
        timeSlot: '09:00 AM – 11:00 AM',
        siteAddress: 'Flat 302, Paud Road, Kothrud, Pune',
        serviceType: 'Terrace Waterproofing Inspection'
      })
    });
    assert.equal(aptRes.status, 201);
    const aptData = await aptRes.json();
    assert.equal(aptData.appointment.customerId, regData.customer.id);
    assert.equal(aptData.appointment.status, 'Requested');

    // Update appointment status by owner
    const patchRes = await fetch(`${srv.baseUrl}/api/appointments/${aptData.appointment.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginData.token}`
      },
      body: JSON.stringify({ status: 'Confirmed' })
    });
    assert.equal(patchRes.status, 200);
    const patchData = await patchRes.json();
    assert.equal(patchData.appointment.status, 'Confirmed');

    // Verify db.json persisted on disk
    const persisted = JSON.parse(fs.readFileSync(srv.dbFile, 'utf8'));
    assert.ok(persisted.appointments.some((a) => a.id === aptData.appointment.id && a.status === 'Confirmed'));
    assert.ok(persisted.customers.some((c) => c.id === regData.customer.id && c.bookingsCount === 1));
  } finally {
    await srv.close();
  }
});

test('Schema v6 -> v7 migration preserves custom customers while upgrading workers to 132', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaamsetu-mig-'));
  const dbFile = path.join(tmpDir, 'db.json');
  fs.writeFileSync(
    dbFile,
    JSON.stringify({
      schemaVersion: 6,
      workers: [{ id: 'KS-OLD', avatar: 'assets/images/avatars/worker_107.jpg' }],
      customers: [{ id: 'CUST-1099', name: 'Legacy Custom User', email: 'legacy@example.in', phone: '+91 90000 00001' }]
    })
  );

  const srv = await startTempServer(dbFile);
  try {
    const health = await (await fetch(`${srv.baseUrl}/api/health`)).json();
    assert.equal(health.schemaVersion, 7);
    assert.equal(health.workers, 132);
    assert.equal(health.customers, 46);

    const custRes = await (await fetch(`${srv.baseUrl}/api/customers`)).json();
    assert.ok(custRes.customers.some((c) => c.id === 'CUST-1099' && c.name === 'Legacy Custom User'));
  } finally {
    await srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Static file server serves HTML, CSS, JS, and SVG with proper MIME types', async () => {
  const srv = await startTempServer();
  try {
    const checks = [
      ['/', 'text/html'],
      ['/discover.html', 'text/html'],
      ['/css/tokens.css', 'text/css'],
      ['/js/store.js', 'application/javascript'],
      ['/assets/brand/kaam-setu-logo.svg', 'image/svg+xml']
    ];
    for (const [route, expectedMime] of checks) {
      const res = await fetch(`${srv.baseUrl}${route}`);
      assert.equal(res.status, 200, `Expected 200 for ${route}`);
      assert.ok(res.headers.get('content-type')?.includes(expectedMime), `MIME mismatch for ${route}`);
    }
  } finally {
    await srv.close();
  }
});
