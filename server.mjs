import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SEED_WORKERS, SEED_CUSTOMERS, SEED_APPOINTMENTS, SEED_JOBS } from './js/data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PORT = Number(process.env.PORT) || 4173;
const DEFAULT_DATA_DIR = path.join(__dirname, 'data');
const DEFAULT_DB_FILE = path.join(DEFAULT_DATA_DIR, 'db.json');
const SCHEMA_VERSION = 7;
const MAX_BODY_BYTES = 2_000_000;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const VALID_APPOINTMENT_STATUSES = new Set(['Requested', 'Confirmed', 'Completed', 'Cancelled']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png'
};

const STATIC_ALLOW_PREFIXES = ['assets/', 'css/', 'js/'];

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string' || !stored.includes(':')) return false;
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const candidate = crypto.scryptSync(String(password), salt, 32);
  const actual = Buffer.from(hashHex, 'hex');
  if (candidate.length !== actual.length) return false;
  return crypto.timingSafeEqual(candidate, actual);
}

export function signToken(payload, secret) {
  const fullPayload = {
    ...payload,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function sanitizeCustomer(c) {
  if (!c) return null;
  const { passwordHash, ...rest } = c;
  return rest;
}

export function sanitizePublicCustomer(c) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name,
    accountType: c.accountType,
    city: c.city,
    locality: c.locality,
    verified: Boolean(c.verified),
    joinedAt: c.joinedAt,
    bookingsCount: Number(c.bookingsCount) || 0
  };
}

export function buildInitialDb() {
  const seededCustomers = SEED_CUSTOMERS.map((c) => ({
    ...c,
    passwordHash: hashPassword('kaamsetu123')
  }));
  return {
    schemaVersion: SCHEMA_VERSION,
    workers: structuredClone(SEED_WORKERS),
    customers: seededCustomers,
    appointments: structuredClone(SEED_APPOINTMENTS),
    jobs: structuredClone(SEED_JOBS),
    enquiries: [
      {
        id: 'ENQ-301',
        workerId: 'KS-PNQ-2026-0418',
        customerName: 'Ananya Chitale',
        phone: '+91 98230 11209',
        location: 'Erandwane, Pune',
        scope: 'Need brick-bat waterproofing & mortar repair on 650 sq.ft terrace.',
        preferredDate: 'This Weekend',
        status: 'Pending Worker Response',
        createdAt: 'Today, 9:15 AM'
      }
    ],
    notifications: [
      {
        id: 'NTF-1',
        target: 'worker',
        text: 'Your application for "Compound Wall Waterproof Plaster (45 ft)" was shortlisted by Siddharth Kulkarni.',
        time: '2 hours ago',
        read: false
      },
      {
        id: 'NTF-2',
        target: 'customer',
        text: 'Ramesh Kulkarni (KS-PNQ-2026-0418) confirmed your appointment for 09 Dec 2026.',
        time: '1 day ago',
        read: false
      }
    ]
  };
}

function resolveSessionSecret(dataDir, explicitSecret) {
  if (explicitSecret) return explicitSecret;
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  fs.mkdirSync(dataDir, { recursive: true });
  const secretFile = path.join(dataDir, '.session_secret');
  try {
    if (fs.existsSync(secretFile)) {
      const saved = fs.readFileSync(secretFile, 'utf8').trim();
      if (saved.length >= 32) return saved;
    }
  } catch {
    // regenerate below
  }
  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(secretFile, generated, { encoding: 'utf8', mode: 0o600 });
  } catch {
    // ignore permission edge cases on some filesystems
  }
  return generated;
}

let atomicWriteSeq = 0;

function atomicWriteJson(filePath, data) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const payload = JSON.stringify(data, null, 2);
  atomicWriteSeq += 1;
  const tmpFile = `${filePath}.${process.pid}.${Date.now()}.${atomicWriteSeq}.tmp`;
  fs.writeFileSync(tmpFile, payload, 'utf8');
  try {
    fs.renameSync(tmpFile, filePath);
  } catch (err) {
    if (err && (err.code === 'EPERM' || err.code === 'EBUSY' || err.code === 'EACCES')) {
      fs.writeFileSync(filePath, payload, 'utf8');
      try {
        fs.unlinkSync(tmpFile);
      } catch {
        // ignore cleanup error
      }
    } else {
      throw err;
    }
  }
}

function initDb(dbFile) {
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  if (fs.existsSync(dbFile)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
      if (
        parsed.schemaVersion === SCHEMA_VERSION &&
        Array.isArray(parsed.workers) &&
        parsed.workers.length >= 132 &&
        Array.isArray(parsed.customers) &&
        parsed.customers.length >= 45
      ) {
        return parsed;
      }
      // Migrate from older schema while preserving user-created customers, bookings, jobs, enquiries
      const fresh = buildInitialDb();
      const seedCustIds = new Set(SEED_CUSTOMERS.map((c) => c.id));
      const customCustomers = (parsed.customers || []).filter((c) => !seedCustIds.has(c.id));
      const seedWorkerIds = new Set(SEED_WORKERS.map((w) => w.id));
      const isBrokenLegacyAvatar = (av) =>
        String(av || '').includes('avatars/worker_') && !/avatars\/worker_00[1-5]\.jpg$/.test(String(av || ''));
      const customWorkers = (parsed.workers || []).filter(
        (w) => !seedWorkerIds.has(w.id) && !isBrokenLegacyAvatar(w.avatar)
      );
      const migrated = {
        ...fresh,
        workers: [...customWorkers, ...fresh.workers],
        customers: [...customCustomers, ...fresh.customers],
        appointments: Array.isArray(parsed.appointments) && parsed.appointments.length ? parsed.appointments : fresh.appointments,
        jobs: Array.isArray(parsed.jobs) && parsed.jobs.length ? parsed.jobs : fresh.jobs,
        enquiries: Array.isArray(parsed.enquiries) && parsed.enquiries.length ? parsed.enquiries : fresh.enquiries,
        notifications: Array.isArray(parsed.notifications) && parsed.notifications.length ? parsed.notifications : fresh.notifications
      };
      atomicWriteJson(dbFile, migrated);
      return migrated;
    } catch {
      // fall through and re-seed
    }
  }
  const db = buildInitialDb();
  atomicWriteJson(dbFile, db);
  return db;
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        req.destroy();
        reject(new HttpError(413, 'Request payload too large'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new HttpError(400, 'Request body must be a JSON object'));
        }
        resolve(parsed);
      } catch {
        reject(new HttpError(400, 'Invalid JSON payload'));
      }
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function applySecurityHeaders(res, isApi = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'"
  );
  if (isApi) {
    res.setHeader('Cache-Control', 'no-store');
  }
}

function sendJson(res, status, data) {
  applySecurityHeaders(res, true);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function isStaticPathAllowed(relPath) {
  if (!relPath || relPath.includes('\0') || relPath.includes('..')) return false;
  const normalized = relPath.replace(/\\/g, '/');
  if (normalized.startsWith('.')) return false;
  if (!normalized.includes('/')) {
    return normalized.endsWith('.html');
  }
  return STATIC_ALLOW_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

export function createAppServer(options = {}) {
  const dbFile = options.dbFile || DEFAULT_DB_FILE;
  const dataDir = path.dirname(dbFile);
  const sessionSecret = resolveSessionSecret(dataDir, options.sessionSecret);
  const rateLimitMax = options.rateLimitMax ?? 40;
  let db = initDb(dbFile);

  const authAttempts = new Map();
  function checkRateLimit(req) {
    const ip = req.socket?.remoteAddress || 'local';
    const now = Date.now();
    const windowMs = 60_000;
    const recent = (authAttempts.get(ip) || []).filter((ts) => now - ts < windowMs);
    if (recent.length >= rateLimitMax) return false;
    recent.push(now);
    authAttempts.set(ip, recent);
    return true;
  }

  function persistDb() {
    atomicWriteJson(dbFile, db);
  }

  function getAuthCustomer(req) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) return null;
    const token = header.slice(7).trim();
    const decoded = verifyToken(token, sessionSecret);
    if (!decoded || !decoded.id) return null;
    return db.customers.find((c) => c.id === decoded.id) || null;
  }

  const server = http.createServer(async (req, res) => {
    let urlObj;
    try {
      urlObj = new URL(req.url || '/', 'http://127.0.0.1');
    } catch {
      return sendJson(res, 400, { error: 'Malformed URL' });
    }
    const pathname = decodeURIComponent(urlObj.pathname);

    if (pathname.startsWith('/api/')) {
      try {
        if (req.method === 'GET' && pathname === '/api/health') {
          return sendJson(res, 200, {
            ok: true,
            schemaVersion: db.schemaVersion,
            workers: db.workers.length,
            customers: db.customers.length
          });
        }

        if (req.method === 'GET' && pathname === '/api/bootstrap') {
          const authCustomer = getAuthCustomer(req);
          return sendJson(res, 200, {
            workers: db.workers,
            customers: db.customers.map((c) =>
              authCustomer && authCustomer.id === c.id ? sanitizeCustomer(c) : sanitizePublicCustomer(c)
            ),
            appointments: db.appointments,
            jobs: db.jobs,
            enquiries: db.enquiries,
            notifications: db.notifications
          });
        }

        if (req.method === 'GET' && pathname === '/api/customers') {
          return sendJson(res, 200, {
            customers: db.customers.map(sanitizePublicCustomer)
          });
        }

        if (req.method === 'GET' && pathname === '/api/auth/me') {
          const authCustomer = getAuthCustomer(req);
          if (!authCustomer) return sendJson(res, 401, { error: 'Authentication required' });
          return sendJson(res, 200, { customer: sanitizeCustomer(authCustomer) });
        }

        if (req.method === 'POST' && pathname === '/api/auth/register') {
          if (!checkRateLimit(req)) {
            return sendJson(res, 429, { error: 'Too many authentication attempts. Please wait a minute.' });
          }
          const body = await readBody(req);
          const email = String(body.email || '').trim().toLowerCase().slice(0, 140);
          const phone = String(body.phone || '').trim().slice(0, 30);
          const name = String(body.name || '').trim().slice(0, 120);
          const password = String(body.password || '');

          if (!name || name.length < 2) {
            return sendJson(res, 400, { error: 'Valid full name is required.' });
          }
          if (!email && !phone) {
            return sendJson(res, 400, { error: 'Email address or mobile number is required.' });
          }
          if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return sendJson(res, 400, { error: 'Please enter a valid email address.' });
          }
          if (password.length < 8) {
            return sendJson(res, 400, { error: 'Password must be at least 8 characters long.' });
          }

          const normPhone = phone.replace(/\s+/g, '');
          const duplicate = db.customers.find(
            (c) =>
              (email && c.email.toLowerCase() === email) ||
              (normPhone && c.phone.replace(/\s+/g, '') === normPhone)
          );
          if (duplicate) {
            return sendJson(res, 409, { error: 'Customer account already exists with this email or mobile number.' });
          }

          const customer = {
            id: `CUST-${1001 + db.customers.length}`,
            name,
            email: email || `${phone.replace(/\D/g, '')}@kaamsetu.user`,
            phone,
            accountType: String(body.accountType || 'Homeowner').slice(0, 60),
            city: String(body.city || 'Pune').slice(0, 50),
            locality: String(body.locality || 'Central City').slice(0, 80),
            verified: true,
            joinedAt: 'Dec 2026',
            bookingsCount: 0,
            passwordHash: hashPassword(password)
          };
          db.customers.unshift(customer);
          persistDb();
          const safe = sanitizeCustomer(customer);
          return sendJson(res, 201, { customer: safe, token: signToken({ id: safe.id, role: 'customer' }, sessionSecret) });
        }

        if (req.method === 'POST' && pathname === '/api/auth/login') {
          if (!checkRateLimit(req)) {
            return sendJson(res, 429, { error: 'Too many login attempts. Please wait a minute.' });
          }
          const body = await readBody(req);
          const identifier = String(body.identifier || '').trim().toLowerCase();
          const password = String(body.password || '');
          if (!identifier || !password) {
            return sendJson(res, 400, { error: 'Email/phone and password are required.' });
          }
          const normId = identifier.replace(/\s+/g, '');
          const customer = db.customers.find(
            (c) =>
              c.email.toLowerCase() === identifier ||
              c.phone.replace(/\s+/g, '') === normId ||
              c.id.toLowerCase() === identifier
          );
          if (!customer || !verifyPassword(password, customer.passwordHash)) {
            return sendJson(res, 401, { error: 'Invalid email/phone or password.' });
          }
          const safe = sanitizeCustomer(customer);
          return sendJson(res, 200, { customer: safe, token: signToken({ id: safe.id, role: 'customer' }, sessionSecret) });
        }

        if (req.method === 'POST' && pathname === '/api/appointments') {
          const authCustomer = getAuthCustomer(req);
          if (!authCustomer) {
            return sendJson(res, 401, { error: 'Please sign in as a customer to book an appointment.' });
          }
          const body = await readBody(req);
          const worker = db.workers.find((w) => w.id === body.workerId);
          if (!worker) return sendJson(res, 404, { error: 'Worker not found' });

          const date = String(body.date || '').trim().slice(0, 30);
          const timeSlot = String(body.timeSlot || '').trim().slice(0, 40);
          const siteAddress = String(body.siteAddress || '').trim().slice(0, 300);
          const serviceType = String(body.serviceType || '').trim().slice(0, 160);
          if (!date || !timeSlot || !siteAddress || !serviceType) {
            return sendJson(res, 400, { error: 'Date, timeSlot, siteAddress, and serviceType are required.' });
          }

          const apt = {
            id: `APT-${5001 + db.appointments.length}`,
            customerId: authCustomer.id,
            customerName: authCustomer.name,
            customerPhone: authCustomer.phone,
            workerId: worker.id,
            workerName: worker.name,
            workerTrade: worker.trade,
            date,
            timeSlot,
            siteAddress,
            serviceType,
            estimatedRate: `₹${worker.dailyRate} / day`,
            status: 'Requested',
            createdAt: 'Just now'
          };
          db.appointments.unshift(apt);
          authCustomer.bookingsCount = (authCustomer.bookingsCount || 0) + 1;
          const nowTs = Date.now();
          db.notifications.unshift(
            {
              id: `NTF-${nowTs}-W`,
              target: 'worker',
              workerId: worker.id,
              customerId: apt.customerId,
              appointmentId: apt.id,
              title: 'New Slot Booked on Profile',
              text: `New slot booked by ${apt.customerName} for ${apt.date} (${apt.timeSlot}) — ${apt.serviceType}.`,
              time: 'Just now',
              read: false
            },
            {
              id: `NTF-${nowTs}-C`,
              target: 'customer',
              workerId: worker.id,
              customerId: apt.customerId,
              appointmentId: apt.id,
              title: 'Booking Request Sent',
              text: `Your appointment (${apt.id}) with ${worker.name} on ${apt.date} (${apt.timeSlot}) is saved in My Bookings.`,
              time: 'Just now',
              read: false
            }
          );
          persistDb();
          return sendJson(res, 201, { appointment: apt });
        }

        if (req.method === 'PATCH' && pathname.startsWith('/api/appointments/')) {
          const authCustomer = getAuthCustomer(req);
          if (!authCustomer) {
            return sendJson(res, 401, { error: 'Authentication required to update appointments.' });
          }
          const id = pathname.slice('/api/appointments/'.length);
          const body = await readBody(req);
          const apt = db.appointments.find((a) => a.id === id);
          if (!apt) return sendJson(res, 404, { error: 'Appointment not found' });
          if (apt.customerId !== authCustomer.id) {
            return sendJson(res, 403, { error: 'You can only update your own appointments.' });
          }
          if (!VALID_APPOINTMENT_STATUSES.has(body.status)) {
            return sendJson(res, 400, { error: 'Invalid appointment status.' });
          }
          apt.status = body.status;
          persistDb();
          return sendJson(res, 200, { appointment: apt });
        }

        if (req.method === 'POST' && pathname === '/api/sync') {
          const body = await readBody(req);
          if (Array.isArray(body.workers) && body.workers.length >= db.workers.length) {
            db.workers = body.workers;
          }
          if (Array.isArray(body.jobs) && body.jobs.length >= db.jobs.length) {
            db.jobs = body.jobs;
          }
          if (Array.isArray(body.enquiries)) {
            db.enquiries = body.enquiries;
          }
          if (Array.isArray(body.notifications)) {
            db.notifications = body.notifications;
          }
          persistDb();
          return sendJson(res, 200, { ok: true });
        }

        return sendJson(res, 404, { error: 'Unknown API route' });
      } catch (err) {
        const status = err instanceof HttpError ? err.status : 500;
        const message = status === 500 ? 'Internal server error' : err.message;
        return sendJson(res, status, { error: message });
      }
    }

    // Static files (strictly allowlisted paths only — never expose data/, server.mjs, tests/, or dotfiles)
    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    if (!isStaticPathAllowed(relPath)) {
      applySecurityHeaders(res, false);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const fullPath = path.resolve(__dirname, relPath);
    const rootWithSep = __dirname.endsWith(path.sep) ? __dirname : `${__dirname}${path.sep}`;
    if (!fullPath.startsWith(rootWithSep) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      applySecurityHeaders(res, false);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    applySecurityHeaders(res, false);
    if (ext === '.html') {
      res.setHeader('Cache-Control', 'no-cache');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  });

  server.getDb = () => db;
  return server;
}

function startServer(port = DEFAULT_PORT) {
  const server = createAppServer();
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < DEFAULT_PORT + 10) {
      startServer(port + 1);
    } else {
      throw err;
    }
  });
  server.listen(port, '127.0.0.1', () => {
    const db = server.getDb();
    console.log(
      `KAAM-SETU DB & Web Server running at http://127.0.0.1:${port}/ (${db.workers.length} workers, ${db.customers.length} customers)`
    );
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  startServer(DEFAULT_PORT);
}
