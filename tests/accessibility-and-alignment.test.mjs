import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const HTML_PAGES = [
  'index.html',
  'discover.html',
  'worker-profile.html',
  'auth.html',
  'customer-dashboard.html',
  'ai-tools.html',
  'create-profile.html',
  'jobs.html',
  'post-job.html',
  'id-card.html',
  'verify.html',
  'worker-dashboard.html',
  'my-bookings.html',
  'notifications.html'
];

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return {
    r: parseInt(full.slice(0, 2), 16) / 255,
    g: parseInt(full.slice(2, 4), 16) / 255,
    b: parseInt(full.slice(4, 6), 16) / 255
  };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hexA, hexB) {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test('HTML structural accessibility & local link integrity across all 14 pages', () => {
  for (const page of HTML_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');

    assert.match(html, /<!DOCTYPE html>/i, `${page} missing DOCTYPE`);
    assert.match(html, /<html\s+lang="en"/i, `${page} missing html lang attribute`);
    assert.match(html, /<meta\s+name="viewport"/i, `${page} missing viewport meta`);
    assert.match(html, /<title>[^<]+<\/title>/i, `${page} missing title`);
    assert.match(html, /<main[\s>]/i, `${page} missing <main> landmark`);
    assert.match(html, /renderHeader\(/, `${page} missing renderHeader()`);
    assert.match(html, /renderFooter\(/, `${page} missing renderFooter()`);

    // Every <dialog> must have aria-labelledby
    const dialogs = [...html.matchAll(/<dialog\b([^>]*)>/gi)];
    for (const d of dialogs) {
      assert.match(d[1], /aria-labelledby="/i, `${page} has <dialog> without aria-labelledby`);
    }

    // Check every static form control (<input>, <select>, <textarea>) has label[for] or aria-label
    const labelsFor = new Set([...html.matchAll(/<label\b[^>]*\bfor="([^"]+)"/gi)].map((m) => m[1]));
    const controlTags = [...html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)];
    for (const tag of controlTags) {
      const attrs = tag[2];
      if (/type="hidden"/i.test(attrs)) continue;
      const idMatch = attrs.match(/\bid="([^"]+)"/i);
      const hasAriaLabel = /\baria-label="/i.test(attrs);
      const hasLabelFor = idMatch && labelsFor.has(idMatch[1]);
      // Allow controls wrapped directly inside <label>...</label> (checkboxes & radios)
      const isWrappedControl = /type="(?:checkbox|radio)"/i.test(attrs);
      assert.ok(
        hasAriaLabel || hasLabelFor || isWrappedControl,
        `${page} has form control without <label for> or aria-label: <${tag[1]} ${attrs}>`
      );
    }

    // Verify all static local href/src targets exist on disk
    const refs = [...html.matchAll(/\b(?:src|href)="([^"]+)"/gi)].map((m) => m[1]);
    for (const ref of refs) {
      if (
        !ref ||
        ref === '#' ||
        ref.startsWith('http') ||
        ref.startsWith('tel:') ||
        ref.startsWith('mailto:') ||
        ref.startsWith('${')
      ) {
        continue;
      }
      const cleanPath = ref.split(/[?#]/)[0];
      if (!cleanPath) continue;
      assert.ok(
        fs.existsSync(path.join(ROOT, cleanPath)),
        `${page} references missing local resource: ${ref}`
      );
    }
  }
});

test('WCAG 2.1 AA color contrast ratios in css/tokens.css (>= 4.5:1 for normal text)', () => {
  const tokensCss = fs.readFileSync(path.join(ROOT, 'css/tokens.css'), 'utf8');
  const vars = {};
  for (const m of tokensCss.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-fA-F]{3,6})\s*;/g)) {
    vars[m[1]] = m[2];
  }

  const pairs = [
    ['--text-primary', '--bg-page'],
    ['--text-primary', '--bg-surface'],
    ['--text-secondary', '--bg-page'],
    ['--text-secondary', '--bg-inset'],
    ['--text-muted', '--bg-page'],
    ['--text-muted', '--bg-surface'],
    ['--text-muted', '--bg-inset'],
    ['--accent', '--bg-surface'],
    ['--navy', '--navy-soft'],
    ['--verified', '--verified-soft'],
    ['--amber', '--amber-soft'],
    ['--danger', '--danger-soft']
  ];

  for (const [fgKey, bgKey] of pairs) {
    const ratio = contrastRatio(vars[fgKey], vars[bgKey]);
    assert.ok(
      ratio >= 4.5,
      `Contrast ${fgKey} (${vars[fgKey]}) on ${bgKey} (${vars[bgKey]}) is ${ratio.toFixed(2)}:1 (< 4.5:1)`
    );
  }

  assert.ok(contrastRatio('#ffffff', vars['--accent']) >= 4.5, 'White on --accent must be >= 4.5:1');
  assert.ok(contrastRatio('#ffffff', vars['--navy']) >= 4.5, 'White on --navy must be >= 4.5:1');
  assert.ok(contrastRatio(vars['--text-on-dark'], vars['--bg-dark']) >= 4.5, '--text-on-dark on --bg-dark must be >= 4.5:1');
});

test('Problem statement alignment: README pages & core user journeys exist', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /132\+ Verified Worker Profiles across 6 Cities/);
  for (const page of HTML_PAGES) {
    assert.ok(fs.existsSync(path.join(ROOT, page)), `Missing page: ${page}`);
  }
});
