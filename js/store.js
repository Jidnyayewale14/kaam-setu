import { SEED_WORKERS, SEED_CUSTOMERS, SEED_APPOINTMENTS, SEED_JOBS } from './data.js';

const STORAGE_KEY = 'kaamSetuState_v7';
const SESSION_KEY = 'kaamSetuCustomerSession_v1';

let _cachedRaw = null;
let _cachedState = null;
let _pendingSync = null;

export function resetStateCache() {
  _cachedRaw = null;
  _cachedState = null;
  _pendingSync = null;
}

export function safeImageUrl(url, fallback = 'assets/images/worker-mason.jpg') {
  const s = String(url || '').trim();
  if (!s) return fallback;
  if (/^assets\/[a-zA-Z0-9_.\-/]+$/.test(s) && !s.includes('..')) return s;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s)) return s;
  if (/^https:\/\/[^\s"'<>]+$/.test(s)) return s;
  return fallback;
}

export function sanitizeRedirectUrl(url, fallback = 'my-bookings.html') {
  const s = String(url || '').trim();
  if (!s) return fallback;
  // Allow only same-origin relative .html paths with optional query/hash
  if (/^[a-zA-Z0-9\-_]+\.html(?:[?#][^\s]*)?$/.test(s)) return s;
  return fallback;
}

export function readImageFileAsDataUrl(file, cb) {
  if (!file || typeof FileReader === 'undefined') return;
  if (!String(file.type || '').startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') cb(reader.result);
  };
  reader.readAsDataURL(file);
}

function createDefaultState() {
  return {
    workers: structuredClone(SEED_WORKERS),
    customers: structuredClone(SEED_CUSTOMERS),
    appointments: structuredClone(SEED_APPOINTMENTS),
    jobs: structuredClone(SEED_JOBS),
    shortlistedIds: ['KS-PNQ-2026-0418', 'KS-PNQ-2026-0904'],
    compareIds: [],
    activeWorkerId: 'KS-PNQ-2026-0418',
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

function isValidPersistedState(parsed) {
  return (
    parsed &&
    Array.isArray(parsed.workers) &&
    parsed.workers.length >= 132 &&
    !String(parsed.workers[0]?.avatar || '').includes('worker_107') &&
    Array.isArray(parsed.customers) &&
    parsed.customers.length >= 45
  );
}

function persistLocal(state) {
  const serialized = JSON.stringify(state);
  _cachedRaw = serialized;
  _cachedState = state;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // ignore quota errors
  }
  return serialized;
}

export function loadState() {
  try {
    if (typeof localStorage === 'undefined') {
      if (!_cachedState) _cachedState = createDefaultState();
      return _cachedState;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createDefaultState();
      persistLocal(fresh);
      return fresh;
    }
    if (raw === _cachedRaw && _cachedState) {
      return _cachedState;
    }
    const parsed = JSON.parse(raw);
    if (!isValidPersistedState(parsed)) {
      const fresh = createDefaultState();
      persistLocal(fresh);
      return fresh;
    }
    _cachedRaw = raw;
    _cachedState = parsed;
    return parsed;
  } catch {
    const fresh = createDefaultState();
    persistLocal(fresh);
    return fresh;
  }
}

export function saveState(state, { syncServer = true } = {}) {
  persistLocal(state);
  if (syncServer && typeof fetch === 'function' && typeof window !== 'undefined' && window.location?.protocol !== 'file:') {
    fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workers: state.workers,
        jobs: state.jobs,
        enquiries: state.enquiries,
        notifications: state.notifications
      })
    }).catch(() => {});
  }
}

function authHeaders() {
  const session = getCustomerSession();
  const headers = { 'Content-Type': 'application/json' };
  if (session?.token && session.token !== 'offline-token' && session.token !== 'local-session') {
    headers.Authorization = `Bearer ${session.token}`;
  }
  return headers;
}

export async function syncFromServer() {
  if (_pendingSync) return _pendingSync;
  if (typeof fetch !== 'function' || (typeof window !== 'undefined' && window.location?.protocol === 'file:')) {
    return null;
  }
  _pendingSync = (async () => {
    try {
      const headers = {};
      const session = getCustomerSession();
      if (session?.token && session.token !== 'offline-token') {
        headers.Authorization = `Bearer ${session.token}`;
      }
      const res = await fetch('/api/bootstrap', { headers });
      if (!res.ok) return null;
      const data = await res.json();
      const cur = loadState();
      const merged = {
        ...cur,
        workers: data.workers?.length ? data.workers : cur.workers,
        customers: data.customers?.length ? data.customers : cur.customers,
        appointments: Array.isArray(data.appointments) ? data.appointments : cur.appointments,
        jobs: data.jobs?.length ? data.jobs : cur.jobs,
        enquiries: Array.isArray(data.enquiries) ? data.enquiries : cur.enquiries,
        notifications: Array.isArray(data.notifications) ? data.notifications : cur.notifications
      };
      persistLocal(merged);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('kaamsetu:state-synced'));
      }
      return merged;
    } catch {
      return null;
    } finally {
      _pendingSync = null;
    }
  })();
  return _pendingSync;
}

// Customer Auth Session
export function getCustomerSession() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setCustomerSession(customer, token = 'local-session') {
  const session = { customer, token, loggedInAt: Date.now() };
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function logoutCustomer() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(SESSION_KEY);
  }
}

export async function registerCustomer({ name, email, phone, accountType, city, locality, password }) {
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, accountType, city, locality, password })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'Registration failed' };
    const state = loadState();
    state.customers.unshift(data.customer);
    persistLocal(state);
    setCustomerSession(data.customer, data.token);
    return { ok: true, customer: data.customer };
  } catch {
    if (typeof window !== 'undefined' && window.location?.protocol !== 'file:') {
      return { ok: false, error: 'Unable to reach server. Please ensure server.mjs is running.' };
    }
    if (String(password || '').length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters long.' };
    }
    const state = loadState();
    const customer = {
      id: `CUST-${1001 + state.customers.length}`,
      name,
      email,
      phone,
      accountType: accountType || 'Homeowner',
      city: city || 'Pune',
      locality: locality || 'Central City',
      verified: true,
      joinedAt: 'Dec 2026',
      bookingsCount: 0
    };
    state.customers.unshift(customer);
    persistLocal(state);
    setCustomerSession(customer, 'offline-token');
    return { ok: true, customer };
  }
}

export async function loginCustomer(identifier, password) {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'Invalid credentials' };
    setCustomerSession(data.customer, data.token);
    return { ok: true, customer: data.customer };
  } catch {
    if (typeof window !== 'undefined' && window.location?.protocol !== 'file:') {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
    const state = loadState();
    const idLow = (identifier || '').trim().toLowerCase();
    const match = state.customers.find(
      (c) =>
        c.id.toLowerCase() === idLow ||
        (c.email && c.email.toLowerCase() === idLow) ||
        (c.phone && c.phone.replace(/\s+/g, '') === idLow.replace(/\s+/g, ''))
    );
    if (!match || password !== 'kaamsetu123') {
      return { ok: false, error: 'Invalid credentials for offline demo mode.' };
    }
    setCustomerSession(match, 'offline-token');
    return { ok: true, customer: match };
  }
}

function createBookingNotifications(worker, apt) {
  const ts = Date.now();
  return [
    {
      id: `NTF-${ts}-W`,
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
      id: `NTF-${ts}-C`,
      target: 'customer',
      workerId: worker.id,
      customerId: apt.customerId,
      appointmentId: apt.id,
      title: 'Booking Request Sent',
      text: `Your appointment (${apt.id}) with ${worker.name} on ${apt.date} (${apt.timeSlot}) is saved in My Bookings.`,
      time: 'Just now',
      read: false
    }
  ];
}

function applyBookingLocally(state, worker, customer, apt) {
  state.appointments.unshift(apt);
  if (customer) {
    const cInDb = state.customers.find((c) => c.id === customer.id);
    if (cInDb) cInDb.bookingsCount = (cInDb.bookingsCount || 0) + 1;
  }
  state.notifications.unshift(...createBookingNotifications(worker, apt));
  persistLocal(state);
}

export async function bookAppointment(payload) {
  const session = getCustomerSession();
  const state = loadState();
  const worker = state.workers.find((w) => w.id === payload.workerId) || state.workers[0];
  const customer = session?.customer;

  try {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        ...payload,
        customerId: customer?.id,
        customerName: customer?.name || payload.customerName,
        customerPhone: customer?.phone || payload.customerPhone
      })
    });
    if (res.ok) {
      const data = await res.json();
      applyBookingLocally(state, worker, customer, data.appointment);
      return data.appointment;
    }
  } catch {
    // fall through to offline fallback
  }

  const apt = {
    id: `APT-${5001 + state.appointments.length}`,
    customerId: customer?.id || 'GUEST',
    customerName: customer?.name || payload.customerName || 'Guest Customer',
    customerPhone: customer?.phone || payload.customerPhone || '',
    workerId: worker.id,
    workerName: worker.name,
    workerTrade: worker.trade,
    date: payload.date,
    timeSlot: payload.timeSlot,
    siteAddress: payload.siteAddress,
    serviceType: payload.serviceType,
    estimatedRate: `₹${worker.dailyRate} / day`,
    status: 'Requested',
    createdAt: 'Just now'
  };
  applyBookingLocally(state, worker, customer, apt);
  return apt;
}

export function markNotificationRead(notifId) {
  const state = loadState();
  const n = (state.notifications || []).find((x) => x.id === notifId);
  if (n) {
    n.read = true;
    saveState(state);
  }
}

export function markAllNotificationsRead() {
  const state = loadState();
  (state.notifications || []).forEach((n) => {
    n.read = true;
  });
  saveState(state);
}

export async function updateAppointmentStatus(aptId, status) {
  const state = loadState();
  const apt = state.appointments.find((a) => a.id === aptId);
  if (!apt) return null;
  const prevStatus = apt.status;
  apt.status = status;
  persistLocal(state);
  try {
    const res = await fetch(`/api/appointments/${encodeURIComponent(aptId)}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) {
      apt.status = prevStatus;
      persistLocal(state);
      return null;
    }
  } catch {
    // keep local update in offline mode
  }
  return apt;
}

export function getWorkers() {
  return loadState().workers;
}

export function getWorkerById(id, { fallback = true } = {}) {
  const state = loadState();
  const match = state.workers.find((w) => w.id.toLowerCase() === (id || '').toLowerCase());
  if (match) return match;
  return fallback ? state.workers[0] : null;
}

export function getActiveWorkerId() {
  return loadState().activeWorkerId || loadState().workers[0]?.id;
}

export function setActiveWorkerId(id) {
  const state = loadState();
  state.activeWorkerId = id;
  saveState(state, { syncServer: false });
}

export function generateWorkerId(city) {
  const prefixMap = {
    Pune: 'PNQ',
    Mumbai: 'BOM',
    Nagpur: 'NGP',
    Jaipur: 'JAI',
    Surat: 'SRT',
    Bengaluru: 'BLR',
    Nashik: 'NSK'
  };
  const code = prefixMap[city] || (city || 'IND').slice(0, 3).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 8999);
  return `KS-${code}-2026-${num}`;
}

export function addWorker(workerInput) {
  const state = loadState();
  const id = generateWorkerId(workerInput.city);
  const worker = {
    id,
    name: workerInput.name,
    trade: workerInput.trade,
    specialty: workerInput.specialty || `${workerInput.trade} Specialist`,
    city: workerInput.city,
    locality: workerInput.locality || 'Central City',
    pincode: workerInput.pincode || '411001',
    serviceRadiusKm: Number(workerInput.serviceRadiusKm) || 15,
    experienceYears: Number(workerInput.experienceYears) || 3,
    availability: workerInput.availability || 'Available Today',
    workTypes: workerInput.workTypes?.length ? workerInput.workTypes : ['Daily Wage', 'Turnkey Contract'],
    dailyRate: Number(workerInput.dailyRate) || 950,
    rateUnit: 'day',
    phone: workerInput.phone || '+91 98000 00000',
    languages: workerInput.languages?.length ? workerInput.languages : ['Hindi', 'English'],
    toolsOwned: workerInput.toolsOwned?.length ? workerInput.toolsOwned : ['Standard Site Tool Kit'],
    avatar: safeImageUrl(workerInput.avatar, 'assets/images/worker-mason.jpg'),
    skills: workerInput.skills?.length ? workerInput.skills : [workerInput.trade],
    verification: {
      kyc: Boolean(workerInput.kycVerified),
      eShramLinked: Boolean(workerInput.eShramLinked),
      skillTested: false,
      contractorEndorsed: false,
      safetyPpe: true,
      verifiedSince: 'Dec 2026',
      eShramMasked: workerInput.eShramLinked ? 'UAN •••• NEW' : 'Pending e-Shram'
    },
    rating: 4.8,
    criteriaRatings: { craftsmanship: 4.8, punctuality: 4.8, cleanliness: 4.8, fairPricing: 4.8 },
    completedJobsCount: Number(workerInput.completedJobsCount) || 1,
    bio: workerInput.bio || `Skilled ${workerInput.trade} based in ${workerInput.locality}, ${workerInput.city}.`,
    portfolio: workerInput.portfolio || [],
    workHistory: [
      {
        period: 'Dec 2026',
        project: 'KAAM-SETU Digital Identity Registered',
        employer: 'Self-Verified Craftsperson',
        role: workerInput.trade,
        status: 'Active Profile'
      }
    ],
    reviews: []
  };
  state.workers.unshift(worker);
  state.activeWorkerId = worker.id;
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    target: 'worker',
    text: `Welcome ${worker.name}! Your unique Worker ID ${worker.id} and QR Card are ready.`,
    time: 'Just now',
    read: false
  });
  saveState(state);
  return worker;
}

export function updateWorker(id, patch) {
  const state = loadState();
  const idx = state.workers.findIndex((w) => w.id === id);
  if (idx === -1) return null;
  state.workers[idx] = { ...state.workers[idx], ...patch };
  saveState(state);
  return state.workers[idx];
}

export function awardSkillAssessment(workerId, scorePct, tierLabel) {
  const state = loadState();
  const w = state.workers.find((x) => x.id === workerId);
  if (!w) return null;
  w.verification = { ...w.verification, skillTested: true };
  w.skillAssessment = { scorePct, tierLabel, verifiedAt: 'Dec 2026' };
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    target: 'worker',
    text: `Skill Assessment passed (${scorePct}% — ${tierLabel})! Verified badge added to ${w.id}.`,
    time: 'Just now',
    read: false
  });
  saveState(state);
  return w;
}

export function addPortfolioProject(workerId, project) {
  const state = loadState();
  const worker = state.workers.find((w) => w.id === workerId);
  if (!worker) return null;
  const item = {
    id: `PRJ-${Date.now().toString().slice(-4)}`,
    title: project.title,
    category: project.category || worker.trade,
    location: project.location || `${worker.locality}, ${worker.city}`,
    completedDate: project.completedDate || 'Dec 2026',
    duration: project.duration || '5 days',
    clientType: project.clientType || 'Homeowner',
    materials: project.materials || 'Standard site materials',
    description: project.description,
    beforeImage: project.beforeImage ? safeImageUrl(project.beforeImage, '') : '',
    afterImage: safeImageUrl(project.afterImage, 'assets/images/real/w_masonry_1.jpg'),
    hasBeforeAfter: Boolean(project.beforeImage),
    mediaType: project.mediaType || 'photo',
    verifiedByClient: Boolean(project.verifierName),
    verifierName: project.verifierName || 'Self-uploaded (Pending Client Sign-off)'
  };
  worker.portfolio.unshift(item);
  saveState(state);
  return item;
}

export function toggleShortlist(workerId) {
  const state = loadState();
  const exists = state.shortlistedIds.includes(workerId);
  state.shortlistedIds = exists
    ? state.shortlistedIds.filter((x) => x !== workerId)
    : [...state.shortlistedIds, workerId];
  saveState(state, { syncServer: false });
  return !exists;
}

export function isShortlisted(workerId) {
  return loadState().shortlistedIds.includes(workerId);
}

export function toggleCompare(workerId) {
  const state = loadState();
  const exists = state.compareIds.includes(workerId);
  if (exists) {
    state.compareIds = state.compareIds.filter((x) => x !== workerId);
    saveState(state, { syncServer: false });
    return { added: false, list: state.compareIds };
  }
  if (state.compareIds.length >= 3) {
    return { added: false, limitReached: true, list: state.compareIds };
  }
  state.compareIds = [...state.compareIds, workerId];
  saveState(state, { syncServer: false });
  return { added: true, list: state.compareIds };
}

export function clearCompare() {
  const state = loadState();
  state.compareIds = [];
  saveState(state, { syncServer: false });
}

export function getJobs() {
  return loadState().jobs;
}

export function addJob(jobInput) {
  const state = loadState();
  const budgetMin = Math.max(300, Number(jobInput.budgetMin) || 1000);
  const budgetMax = Math.max(budgetMin, Number(jobInput.budgetMax) || budgetMin);
  const job = {
    id: `JOB-2026-${Math.floor(200 + Math.random() * 799)}`,
    title: jobInput.title,
    trade: jobInput.trade,
    requiredSkills: jobInput.requiredSkills?.length ? jobInput.requiredSkills : [jobInput.trade],
    city: jobInput.city,
    locality: jobInput.locality,
    workType: jobInput.workType || 'Turnkey Contract',
    budgetMin,
    budgetMax,
    budgetUnit: jobInput.budgetUnit || 'project',
    duration: jobInput.duration || '5 days',
    urgency: jobInput.urgency || 'This Week',
    materialSupply: jobInput.materialSupply || 'Materials Provided by Client',
    postedBy: jobInput.postedBy || 'Verified Homeowner',
    postedDate: 'Just now',
    status: 'Open',
    description: jobInput.description,
    applications: []
  };
  state.jobs.unshift(job);
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    target: 'worker',
    text: `New ${job.trade} opportunity in ${job.locality}, ${job.city}: "${job.title}"`,
    time: 'Just now',
    read: false
  });
  saveState(state);
  return job;
}

export function applyToJob(jobId, workerId, payload) {
  const state = loadState();
  const job = state.jobs.find((j) => j.id === jobId);
  const worker = state.workers.find((w) => w.id === workerId);
  if (!job || !worker) return null;
  const already = job.applications.find((a) => a.workerId === workerId);
  if (already) return already;

  const app = {
    id: `APP-${Date.now().toString().slice(-4)}`,
    workerId,
    appliedAt: 'Just now',
    proposedRate: payload.proposedRate || `₹${worker.dailyRate}/day`,
    note: payload.note || 'Available for site visit and ready with verified portfolio.',
    attachedProjectId: payload.attachedProjectId || worker.portfolio[0]?.id || '',
    status: 'Applied'
  };
  job.applications.unshift(app);
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    target: 'customer',
    text: `${worker.name} (${worker.id}) applied for "${job.title}".`,
    time: 'Just now',
    read: false
  });
  saveState(state);
  return app;
}

export function updateApplicationStatus(jobId, appId, status) {
  const state = loadState();
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return null;
  const app = job.applications.find((a) => a.id === appId);
  if (!app) return null;
  app.status = status;
  if (status === 'Hired') job.status = 'In Progress';
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    target: 'worker',
    text: `Application status updated to "${status}" for "${job.title}".`,
    time: 'Just now',
    read: false
  });
  saveState(state);
  return app;
}

export function completeJobWithReview(jobId, appId, reviewPayload) {
  const state = loadState();
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return false;
  const app = job.applications.find((a) => a.id === appId);
  if (!app) return false;

  app.status = 'Completed';
  job.status = 'Completed';

  const worker = state.workers.find((w) => w.id === app.workerId);
  if (worker) {
    worker.completedJobsCount = (worker.completedJobsCount || 0) + 1;
    worker.workHistory.unshift({
      period: 'Dec 2026',
      project: job.title,
      employer: `${job.postedBy}, ${job.locality}`,
      role: worker.trade,
      status: 'Client Confirmed'
    });
    const rScore = Math.max(1, Math.min(5, Number(reviewPayload.rating) || 5));
    worker.reviews.unshift({
      author: reviewPayload.author || job.postedBy,
      role: `Verified Client • ${job.locality}, ${job.city}`,
      date: 'Dec 2026',
      rating: rScore,
      comment: reviewPayload.comment || 'Completed work on schedule with verified quality.',
      verifiedJob: true
    });
    const avg =
      worker.reviews.reduce((sum, r) => sum + Number(r.rating), 0) / Math.max(1, worker.reviews.length);
    worker.rating = Number(avg.toFixed(1));
  }
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    target: 'worker',
    text: `Job "${job.title}" confirmed complete & verified review published to your profile!`,
    time: 'Just now',
    read: false
  });
  saveState(state);
  return true;
}

export function sendEnquiry(workerId, payload) {
  const state = loadState();
  const worker = state.workers.find((w) => w.id === workerId);
  const enq = {
    id: `ENQ-${Date.now().toString().slice(-4)}`,
    workerId,
    customerName: payload.customerName,
    phone: payload.phone,
    location: payload.location,
    scope: payload.scope,
    preferredDate: payload.preferredDate || 'This Week',
    status: 'Pending Worker Response',
    createdAt: 'Just now'
  };
  state.enquiries.unshift(enq);
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    target: 'worker',
    workerId,
    text: `New direct enquiry from ${payload.customerName} (${payload.location}) for ${worker?.name || workerId}.`,
    time: 'Just now',
    read: false
  });
  saveState(state);
  return enq;
}

export function updateEnquiryStatus(enqId, status) {
  const state = loadState();
  const enq = state.enquiries.find((e) => e.id === enqId);
  if (!enq) return null;
  enq.status = status;
  saveState(state);
  return enq;
}

export function computeSkillMatch(worker, job) {
  if (!worker || !job) return { score: 65, reasons: [] };
  let score = 30;
  const reasons = [];

  if (worker.trade === job.trade) {
    score += 36;
    reasons.push(`Primary trade match (${worker.trade})`);
  }

  const workerSkillStr = [...(worker.skills || []), worker.specialty].join(' ').toLowerCase();
  const matchedSkills = (job.requiredSkills || []).filter((s) =>
    workerSkillStr.includes(s.toLowerCase().split(' ')[0])
  );
  if (matchedSkills.length > 0) {
    score += Math.min(20, matchedSkills.length * 8);
    reasons.push(`Matches ${matchedSkills.slice(0, 2).join(' + ')}`);
  }

  if ((worker.city || '').toLowerCase() === (job.city || '').toLowerCase()) {
    score += 14;
    reasons.push(`Local to ${job.city} (${worker.locality})`);
  }

  if (worker.availability === 'Available Today') {
    score += 5;
    reasons.push('Available immediately');
  }

  return { score: Math.min(99, score), reasons };
}

export function categorizePortfolioText(rawText) {
  const text = (rawText || '').toLowerCase();
  const rules = [
    {
      trade: 'Mason & Civil',
      keys: ['brick', 'plaster', 'cement', 'wall', 'waterproof', 'terrace', 'plinth', 'stone', 'concrete', 'ईंट', 'प्लास्टर', 'गवंडी'],
      materials: 'OPC 53 Cement, River Sand (1:4), Wire-Cut Clay Bricks, Integral Waterproofing Compound',
      tags: ['Waterproofing', 'Masonry', 'Structural Plaster']
    },
    {
      trade: 'Carpenter',
      keys: ['wood', 'teak', 'wardrobe', 'kitchen', 'ply', 'door', 'cabinet', 'furniture', 'hinge', 'सुतार', 'फर्नीचर'],
      materials: '19mm BWR Marine Plywood, Teak Veneer / Laminate, Soft-Close Channels & Brass Hardware',
      tags: ['Custom Carpentry', 'Modular Joinery', 'Wood Polish']
    },
    {
      trade: 'Electrician',
      keys: ['wire', 'mcb', 'db', 'switch', 'earthing', 'phase', 'inverter', 'light', 'rccb', 'बिजली', 'वायरिंग'],
      materials: 'FR-LSH Copper Cables, 30mA RCCB, Type-2 Surge Protector, Colour-Coded Crimped Ferrules',
      tags: ['Electrical Safety', '3-Phase DB', 'Concealed Wiring']
    },
    {
      trade: 'Plumber & Tiling',
      keys: ['pipe', 'cpvc', 'bathroom', 'tile', 'grout', 'leak', 'shower', 'toilet', 'प्लंबर', 'नळ', 'टाइल'],
      materials: 'CPVC SDR-11 Pipes, 2-Coat Epoxy Waterproofing, Vitrified Tiles & Stain-Free Epoxy Grout',
      tags: ['Pressure-Tested Plumbing', 'Wet-Area Tiling', 'Leak Proofing']
    },
    {
      trade: 'Painter',
      keys: ['paint', 'putty', 'damp', 'texture', 'primer', 'wall', 'emulsion', 'पेंट', 'रंगकाम'],
      materials: 'Crystalline Damp-Block Primer, 2-Coat Wall Putty, Low-VOC Matte Emulsion',
      tags: ['Damp Treatment', 'Interior Texture', 'Clean Masking']
    },
    {
      trade: 'Welder & Fabricator',
      keys: ['gate', 'weld', 'steel', 'iron', 'grill', 'shed', 'truss', 'railing', 'वेल्डिंग', 'लोहा'],
      materials: '14-Gauge MS Box Section, Zinc-Phosphate Anti-Rust Primer, PU Enamel Finish',
      tags: ['Heavy MS Fabrication', 'Anti-Rust Coating', 'Precision Welding']
    },
    {
      trade: 'POP & Ceiling',
      keys: ['ceiling', 'gypsum', 'pop', 'cove', 'false', 'cornice'],
      materials: '12.5mm Saint-Gobain Gypboard, 0.55mm GI Channels, Joint Compound & Fiber Tape',
      tags: ['False Ceiling', 'Cove Framing', 'Level Alignment']
    }
  ];

  let best = rules[0];
  let maxHits = 0;
  for (const r of rules) {
    const hits = r.keys.filter((k) => text.includes(k)).length;
    if (hits > maxHits) {
      maxHits = hits;
      best = r;
    }
  }
  return {
    category: best.trade,
    materials: best.materials,
    tags: best.tags,
    polishedSummary:
      rawText && rawText.trim().length > 15
        ? `Executed ${best.trade.toLowerCase()} scope with focus on durability, PPE safety, and site neatness: ${rawText.trim().replace(/\.+$/, '')}. Verified material tolerances and client walkthrough completed.`
        : `Completed verified ${best.trade.toLowerCase()} project using quality-checked materials and clean finishing.`
  };
}

const TRADE_SEARCH_RULES = [
  ['Mason & Civil', /mason|brick|plaster|civil|mistri|gavandi|मिस्त्री|गवंडी/],
  ['Carpenter', /carpenter|wood|furniture|teak|wardrobe|sutar|badhai|सुतार|बढ़ई/],
  ['Electrician', /electric|wire|mcb|switch|bijli|इलेक्ट्रीशियन|विज/],
  ['Plumber & Tiling', /plumb|pipe|tile|bathroom|tap|leak|nal|प्लंबर|नळ/],
  ['Painter', /paint|putty|damp|wall|rang|पेंटर|रंगकाम/],
  ['Welder & Fabricator', /weld|gate|steel|iron|grill|fabricat|वेल्डर/],
  ['POP & Ceiling', /pop|ceiling|gypsum|cove/],
  ['Construction Helper', /helper|labour|labor|curing/]
];

const CITY_SEARCH_RULES = [
  ['Pune', /pune|पुणे/i],
  ['Mumbai', /mumbai|bombay|मुंबई/i],
  ['Nagpur', /nagpur|नागपुर|नागपूर/i],
  ['Jaipur', /jaipur|जयपुर/i],
  ['Surat', /surat|सूरत/i],
  ['Bengaluru', /bengaluru|bangalore|बेंगलुरु|बंगलौर/i]
];

function detectTrade(text, defaultTrade = '') {
  const lower = (text || '').toLowerCase();
  for (const [label, re] of TRADE_SEARCH_RULES) {
    if (re.test(lower)) return label;
  }
  return defaultTrade;
}

function detectCity(text, defaultCity = '') {
  for (const [city, re] of CITY_SEARCH_RULES) {
    if (re.test(text || '')) return city;
  }
  return defaultCity;
}

export function parseVoiceSearchQuery(queryText) {
  const txt = (queryText || '').trim();
  const lower = txt.toLowerCase();
  const trade = detectTrade(txt, '');
  const city = detectCity(txt, '');
  const onlyToday = /today|available|now|urgent|aaj|आज|उपलब्ध/.test(lower);
  return { trade, city, onlyToday, raw: txt };
}

export function parseVoiceTranscript(transcript) {
  const txt = transcript || '';
  const trade = detectTrade(txt, 'Mason & Civil');
  const city = detectCity(txt, 'Pune');

  const expMatch = txt.match(/(\d{1,2})\s*(?:years?|yrs?|saal|sal|साल|वर्ष|वर्षे)/i);
  const experienceYears = expMatch ? Number(expMatch[1]) : 8;

  const rateMatch = txt.match(/(?:rs\.?|₹|rupees?|rupaye|रुपये)?\s*(\d{3,4})\s*(?:rupees?|rupaye|per day|daily|रोज|रुपये)?/i);
  const dailyRate = rateMatch && Number(rateMatch[1]) >= 400 ? Number(rateMatch[1]) : 1100;

  let name = '';
  const nameMatch = txt.match(/(?:my name is|i am|naam|नाव)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i);
  if (nameMatch) {
    name = nameMatch[1].replace(/\s+(hai|hu|hoon|आहे)$/i, '').trim();
  }

  return { name, trade, city, experienceYears, dailyRate };
}
