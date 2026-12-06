import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TRADE_CATEGORIES,
  CITIES_CONFIG,
  SEED_WORKERS,
  SEED_CUSTOMERS,
  SEED_APPOINTMENTS,
  SEED_JOBS
} from '../js/data.js';
import { TRANSLATIONS, getLang, setLang, t } from '../js/i18n.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function installMockStorage() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  };
  return store;
}

test('Dataset integrity: 132 workers across 6 cities (22 per city) with unique IDs and names', () => {
  assert.equal(CITIES_CONFIG.length, 6);
  assert.equal(TRADE_CATEGORIES.length, 8);
  assert.equal(SEED_WORKERS.length, 132);

  const byCity = {};
  const ids = new Set();
  const names = new Set();

  for (const w of SEED_WORKERS) {
    assert.ok(w.id.startsWith('KS-'), `Worker ID format invalid: ${w.id}`);
    assert.ok(!ids.has(w.id), `Duplicate worker ID: ${w.id}`);
    assert.ok(!names.has(w.name), `Duplicate worker name: ${w.name}`);
    ids.add(w.id);
    names.add(w.name);
    byCity[w.city] = (byCity[w.city] || 0) + 1;
    assert.ok(w.dailyRate >= 400 && w.dailyRate <= 5000, `Unexpected daily rate for ${w.id}: ${w.dailyRate}`);
    assert.ok(w.rating >= 4.0 && w.rating <= 5.0, `Unexpected rating for ${w.id}: ${w.rating}`);
    assert.ok(Array.isArray(w.portfolio) && w.portfolio.length >= 1, `Missing portfolio for ${w.id}`);
  }

  for (const cfg of CITIES_CONFIG) {
    assert.equal(byCity[cfg.city], 22, `Expected 22 workers in ${cfg.city}, got ${byCity[cfg.city]}`);
  }
});

test('Asset integrity: every worker avatar and portfolio image exists on disk', () => {
  const missing = [];
  for (const w of SEED_WORKERS) {
    if (!fs.existsSync(path.join(ROOT, w.avatar))) {
      missing.push(`avatar:${w.id}:${w.avatar}`);
    }
    for (const p of w.portfolio || []) {
      if (p.afterImage && !fs.existsSync(path.join(ROOT, p.afterImage))) {
        missing.push(`after:${w.id}:${p.afterImage}`);
      }
      if (p.beforeImage && !fs.existsSync(path.join(ROOT, p.beforeImage))) {
        missing.push(`before:${w.id}:${p.beforeImage}`);
      }
    }
  }
  assert.deepEqual(missing, [], `Missing asset files referenced by workers: ${missing.join(', ')}`);
});

test('Seed customers, appointments, and jobs integrity', () => {
  assert.equal(SEED_CUSTOMERS.length, 45);
  const custIds = new Set(SEED_CUSTOMERS.map((c) => c.id));
  assert.equal(custIds.size, 45);

  const workerIds = new Set(SEED_WORKERS.map((w) => w.id));
  for (const apt of SEED_APPOINTMENTS) {
    assert.ok(workerIds.has(apt.workerId), `Appointment references unknown worker: ${apt.workerId}`);
    assert.ok(custIds.has(apt.customerId), `Appointment references unknown customer: ${apt.customerId}`);
  }

  assert.ok(SEED_JOBS.length >= 7);
  for (const job of SEED_JOBS) {
    assert.ok(job.budgetMax >= job.budgetMin, `Job ${job.id} has budgetMax < budgetMin`);
    assert.ok(Array.isArray(job.requiredSkills) && job.requiredSkills.length > 0);
  }
});

test('i18n translation parity across English, Hindi, and Marathi', () => {
  installMockStorage();
  const enKeys = Object.keys(TRANSLATIONS.en);
  assert.ok(enKeys.length >= 30);

  for (const lang of ['hi', 'mr']) {
    for (const key of enKeys) {
      assert.ok(
        typeof TRANSLATIONS[lang][key] === 'string' && TRANSLATIONS[lang][key].trim().length > 0,
        `Missing or empty translation for ${lang}.${key}`
      );
    }
  }

  setLang('hi');
  assert.equal(getLang(), 'hi');
  assert.equal(t('navHome'), TRANSLATIONS.hi.navHome);

  setLang('mr');
  assert.equal(getLang(), 'mr');
  assert.equal(t('navHome'), TRANSLATIONS.mr.navHome);

  setLang('unknown-lang');
  assert.equal(getLang(), 'mr', 'Unknown language should be ignored');

  setLang('en');
  assert.equal(t('nonexistent_key_xyz'), 'nonexistent_key_xyz');
});
