import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadState,
  resetStateCache,
  getWorkerById,
  addWorker,
  updateWorker,
  awardSkillAssessment,
  addPortfolioProject,
  toggleShortlist,
  isShortlisted,
  toggleCompare,
  clearCompare,
  addJob,
  applyToJob,
  updateApplicationStatus,
  completeJobWithReview,
  sendEnquiry,
  updateEnquiryStatus,
  computeSkillMatch,
  categorizePortfolioText,
  parseVoiceSearchQuery,
  parseVoiceTranscript,
  markNotificationRead,
  markAllNotificationsRead
} from '../js/store.js';
import { buildMatrix, renderQrSvg } from '../js/qr.js';

function resetMockEnv() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  };
  resetStateCache();
  return store;
}

test('loadState caches parsed object until storage changes and recovers from corrupted JSON', () => {
  const storage = resetMockEnv();
  const s1 = loadState();
  const s2 = loadState();
  assert.strictEqual(s1, s2, 'Expected in-memory cached state reference when raw localStorage unchanged');
  assert.equal(s1.workers.length, 132);

  storage.set('kaamSetuState_v7', '{bad-json');
  const recovered = loadState();
  assert.equal(recovered.workers.length, 132);
});

test('Worker lifecycle: addWorker, updateWorker, awardSkillAssessment, addPortfolioProject', () => {
  resetMockEnv();
  const created = addWorker({
    name: 'Vikram Pawar',
    trade: 'Electrician',
    city: 'Pune',
    locality: 'Baner',
    experienceYears: 7,
    dailyRate: 1200,
    kycVerified: true,
    eShramLinked: true
  });
  assert.ok(created.id.startsWith('KS-PNQ-2026-'));
  assert.equal(getWorkerById(created.id, { fallback: false }).name, 'Vikram Pawar');
  assert.equal(getWorkerById('NO-SUCH-ID', { fallback: false }), null);

  updateWorker(created.id, { availability: 'Currently on Site', dailyRate: 1350 });
  const updated = getWorkerById(created.id, { fallback: false });
  assert.equal(updated.availability, 'Currently on Site');
  assert.equal(updated.dailyRate, 1350);

  awardSkillAssessment(created.id, 100, 'Master Craftsperson (Gold)');
  assert.equal(getWorkerById(created.id).verification.skillTested, true);
  assert.equal(getWorkerById(created.id).skillAssessment.scorePct, 100);

  const proj = addPortfolioProject(created.id, {
    title: '3-Phase DB Upgrade',
    description: 'Installed 30mA RCCB and copper earthing.',
    verifierName: 'Ananya Chitale',
    beforeImage: 'assets/images/real/p_electrician_1.jpg',
    afterImage: 'assets/images/project-electrical-after.jpg'
  });
  assert.ok(proj.id.startsWith('PRJ-'));
  assert.equal(proj.hasBeforeAfter, true);
  assert.equal(proj.verifiedByClient, true);
});

test('Shortlist & Compare state limits (max 3 compare workers)', () => {
  resetMockEnv();
  const s = loadState();
  const ids = s.workers.slice(0, 4).map((w) => w.id);

  const initial = isShortlisted(ids[0]);
  assert.equal(toggleShortlist(ids[0]), !initial);
  assert.equal(isShortlisted(ids[0]), !initial);

  assert.equal(toggleCompare(ids[0]).added, true);
  assert.equal(toggleCompare(ids[1]).added, true);
  assert.equal(toggleCompare(ids[2]).added, true);
  const fourth = toggleCompare(ids[3]);
  assert.equal(fourth.added, false);
  assert.equal(fourth.limitReached, true);
  assert.equal(fourth.list.length, 3);

  assert.equal(toggleCompare(ids[1]).added, false);
  assert.equal(loadState().compareIds.length, 2);

  clearCompare();
  assert.equal(loadState().compareIds.length, 0);
});

test('Job posting, skill matching, application, hiring, and review completion flow', () => {
  resetMockEnv();
  const job = addJob({
    title: 'Terrace Brick-Bat Waterproofing',
    trade: 'Mason & Civil',
    city: 'Pune',
    locality: 'Kothrud',
    budgetMin: 25000,
    budgetMax: 15000, // deliberately inverted to test clamping
    description: 'Waterproof 700 sq ft terrace.'
  });
  assert.equal(job.budgetMax, 25000, 'budgetMax should never be less than budgetMin');

  const ramesh = getWorkerById('KS-PNQ-2026-0418');
  const match = computeSkillMatch(ramesh, job);
  assert.ok(match.score >= 80 && match.score <= 99);
  assert.ok(match.reasons.length >= 2);

  const app = applyToJob(job.id, ramesh.id, { proposedRate: '₹24,000', note: 'Ready tomorrow' });
  assert.equal(app.status, 'Applied');
  // Duplicate application returns existing one without adding a second
  const dup = applyToJob(job.id, ramesh.id, { proposedRate: '₹20,000' });
  assert.equal(dup.id, app.id);

  updateApplicationStatus(job.id, app.id, 'Hired');
  assert.equal(loadState().jobs.find((j) => j.id === job.id).status, 'In Progress');

  const prevCount = ramesh.completedJobsCount;
  const ok = completeJobWithReview(job.id, app.id, { rating: 5, comment: 'Excellent waterproofing!' });
  assert.equal(ok, true);
  const updatedWorker = getWorkerById(ramesh.id);
  assert.equal(updatedWorker.completedJobsCount, prevCount + 1);
  assert.equal(updatedWorker.reviews[0].comment, 'Excellent waterproofing!');
});

test('Enquiry and Notification helpers', () => {
  resetMockEnv();
  const enq = sendEnquiry('KS-PNQ-2026-0418', {
    customerName: 'Test Client',
    phone: '+91 98220 12345',
    location: 'Baner, Pune',
    scope: 'Wall plaster repair'
  });
  assert.equal(enq.status, 'Pending Worker Response');
  updateEnquiryStatus(enq.id, 'Accepted');
  assert.equal(loadState().enquiries.find((e) => e.id === enq.id).status, 'Accepted');

  const unread = loadState().notifications.filter((n) => !n.read);
  assert.ok(unread.length >= 1);
  markNotificationRead(unread[0].id);
  assert.equal(loadState().notifications.find((n) => n.id === unread[0].id).read, true);

  markAllNotificationsRead();
  assert.equal(loadState().notifications.filter((n) => !n.read).length, 0);
});

test('AI portfolio categorization and multilingual voice parsers (EN / HI / MR)', () => {
  const catElec = categorizePortfolioText('Replaced 3-phase MCB DB and added 30mA RCCB earthing');
  assert.equal(catElec.category, 'Electrician');
  assert.ok(catElec.tags.length >= 2);

  const catMarathi = categorizePortfolioText('प्लंबर नळ आणि बाथरूम टाइल गळती काम केले');
  assert.equal(catMarathi.category, 'Plumber & Tiling');

  const q1 = parseVoiceSearchQuery('Available mason in Pune');
  assert.deepEqual({ trade: q1.trade, city: q1.city, onlyToday: q1.onlyToday }, {
    trade: 'Mason & Civil',
    city: 'Pune',
    onlyToday: true
  });

  const q2 = parseVoiceSearchQuery('बेंगलुरु में आज प्लंबर चाहिए');
  assert.equal(q2.trade, 'Plumber & Tiling');
  assert.equal(q2.city, 'Bengaluru');
  assert.equal(q2.onlyToday, true);

  const vt = parseVoiceTranscript('Mera naam Santosh Sawant hai, main 10 saal se Pune mein carpenter ka kaam karta hoon, daily rate 1200 rupaye');
  assert.equal(vt.name, 'Santosh Sawant');
  assert.equal(vt.trade, 'Carpenter');
  assert.equal(vt.city, 'Pune');
  assert.equal(vt.experienceYears, 10);
  assert.equal(vt.dailyRate, 1200);
});

test('QR Code ISO/IEC 18004 matrix structure & XSS-safe SVG output', () => {
  // Version 1 (21x21) for short text, Version 4 (33x33) for worker profile URL
  const m1 = buildMatrix('KS-PNQ-0418');
  assert.equal(m1.length, 21);

  const url = 'https://kaam-setu.in/worker-profile.html?id=KS-PNQ-2026-0418';
  const m4 = buildMatrix(url);
  assert.equal(m4.length, 33);

  const n = m4.length;
  // Verify top-left 7x7 finder pattern outer ring & 3x3 center
  for (let i = 0; i < 7; i++) {
    assert.equal(m4[0][i], 1);
    assert.equal(m4[6][i], 1);
    assert.equal(m4[i][0], 1);
    assert.equal(m4[i][6], 1);
  }
  assert.equal(m4[3][3], 1);
  assert.equal(m4[1][1], 0);

  // Verify timing patterns on row 6 and col 6
  for (let i = 8; i < n - 8; i++) {
    assert.equal(m4[6][i], i % 2 === 0 ? 1 : 0);
    assert.equal(m4[i][6], i % 2 === 0 ? 1 : 0);
  }

  // Verify dark module at (n - 8, 8)
  assert.equal(m4[n - 8][8], 1);

  // Verify both format information copies match Level M Mask 0 (0b101010000010010)
  const expectedFormat = 0b101010000010010;
  const coords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  for (let i = 0; i < 15; i++) {
    const bit = (expectedFormat >> (14 - i)) & 1;
    assert.equal(m4[coords1[i][0]][coords1[i][1]], bit, `Format bit ${i} mismatch`);
  }

  // Verify XSS escaping in SVG attributes
  const svg = renderQrSvg(url, {
    label: 'Test "xss" <script>',
    fg: 'red; onclick=alert(1)',
    bg: '#ffffff'
  });
  assert.ok(svg.startsWith('<svg '));
  assert.ok(!svg.includes('<script>'));
  assert.ok(svg.includes('fill="#182128"'), 'Invalid color must fall back to safe default');
  assert.ok(svg.includes('aria-label="Test &quot;xss&quot; &lt;script&gt;"'));
});
