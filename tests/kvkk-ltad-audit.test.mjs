import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

// KVKK Board principle decision 2026/347: the notice is only shown, never "accepted"; consents are asked separately
test('Sign-up asks only for the terms, unchecked, and shows the privacy notice without asking for approval', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="acc-consent-terms"'), 'Missing terms checkbox');
  assert.ok(!/id="acc-consent-terms"[^>]*checked/i.test(html), 'Terms checkbox must not be pre-checked');
  assert.ok(!/acc-consent-(kvkk|all)/.test(html), 'The privacy notice must not be a consent checkbox');
  assert.ok(html.includes('id="acc-notice-line"'), 'The notice must be shown at sign-up');
});

test('Saving an athlete requires confirming parental permission', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /<input id="ath-inp-consent" type="checkbox" required /);
  assert.ok(html.includes('payload.parentConsentAt ='));
  assert.ok(fs.existsSync(path.join(ROOT, 'veli-izin-formu.html')));
});

test('Published legal pages have both languages and no unfilled placeholders', () => {
  const page = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');
  assert.ok(page.includes('id="notice-tr"') && page.includes('id="notice-en"'));
  for (const name of ['privacy.html', 'veli-izin-formu.html']) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert.ok(!/\[[A-ZÇĞİÖŞÜ ]{4,}\]/.test(text), name + ' still has a placeholder such as [VERİ SORUMLUSU]');
  }
});

test('All 6 Legal Center documents (KVKK, Privacy, Terms, Distance, Copyright, Waiver) exist', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').toLowerCase();
  for (const doc of ['kvkk', 'privacy', 'terms', 'distance', 'copyright', 'waiver']) {
    assert.ok(html.includes(doc), `Missing legal document reference: ${doc}`);
  }
});

test('Accessibility and XSS hygiene: zero inline onclick handlers and zero unlabeled icon buttons', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.equal(/\bonclick\s*=/i.test(html), false, 'Inline onclick handlers are forbidden');
  assert.equal(
    /<button(?![^>]*aria-label)[^>]*>\s*<i\b[^>]*><\/i>\s*<\/button>/i.test(html),
    false,
    'Icon-only buttons must declare an aria-label',
  );
});

test('Parent WhatsApp sharing uses encodeURIComponent and noopener,noreferrer', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const waLines = html.split(/\r?\n/).filter((line) => /wa\.me/i.test(line));
  assert.ok(waLines.length >= 1, 'Expected at least one WhatsApp share URL');
  for (const line of waLines) {
    assert.match(line, /encodeURIComponent/, 'WhatsApp share must encode message');
  }
  assert.match(html, /window\.open\([^)]*noopener,noreferrer/, 'External window.open must set noopener,noreferrer');
});

test('LTAD youth safety: all 100 solo drills include parentCheck and zero youth barbell/1RM prescriptions', () => {
  const solo = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/solo_drills.json'), 'utf8'));
  const drills = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/drills.json'), 'utf8'));
  const games = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/games.json'), 'utf8'));
  const athletic = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/athletic_workouts.json'), 'utf8'));

  for (const item of solo) {
    const hasParentCheck =
      typeof item.parentCheck === 'string'
        ? item.parentCheck.trim().length > 0
        : Boolean(item.parentCheck?.tr?.trim() && item.parentCheck?.en?.trim());
    assert.ok(hasParentCheck, `Solo drill ${item.id} is missing bilingual parentCheck`);
  }

  const youthAges = new Set(['6-8', '8-10', '10-12', '12-14']);
  const unsafeRegex = /\bbarbell\b|\b1rm\b|\bmax deadlift\b|\bhalter\b/i;
  for (const item of [...drills, ...games, ...athletic, ...solo]) {
    if (Array.isArray(item.ages) && item.ages.some((age) => youthAges.has(age))) {
      assert.equal(
        unsafeRegex.test(JSON.stringify(item)),
        false,
        `Youth item ${item.id} must not prescribe barbell/1RM loading`,
      );
    }
  }
});

test('Service Worker never caches live Supabase traffic and Stripe webhook verifies signatures', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.match(sw, /\.supabase\.co/, 'sw.js must bypass caching for *.supabase.co');

  const webhook = fs.readFileSync(
    path.join(ROOT, 'supabase/functions/stripe-webhook/index.ts'),
    'utf8',
  );
  assert.match(webhook, /constructEventAsync/, 'Stripe webhook must verify signature via constructEventAsync');
  assert.match(webhook, /stripe-signature/i, 'Stripe webhook must require stripe-signature header');
});

test('Simplified Auth UI exposes only Google + Email/Password + Forgot Password (no Apple/Facebook/Magic Link)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="btn-oauth-google"'), 'Google sign-in button must exist');
  assert.ok(html.includes('id="form-coach-login"'), 'Email/password form must exist');
  assert.ok(html.includes('id="btn-forgot-password"'), 'Forgot password button must exist');
  assert.ok(html.includes('id="acc-auth-feedback"'), 'Inline auth feedback banner must exist');
  assert.ok(html.includes('function localizeAuthError('), 'Localized auth error mapper must exist');
  assert.equal(html.includes('id="btn-oauth-facebook"'), false, 'Facebook button must be removed');
  assert.equal(html.includes('id="btn-oauth-apple"'), false, 'Apple button must be removed');
  assert.equal(html.includes('id="btn-magic-link-toggle"'), false, 'Magic Link toggle must be removed');
  assert.equal(
    /^\s*\.hidden\s*\{\s*display:\s*none;\s*\}/m.test(html),
    false,
    'Inline .hidden override must not break responsive sm:block / lg:flex classes',
  );
  assert.ok(html.includes('const FREE_LAUNCH_MODE = true;'), 'FREE_LAUNCH_MODE must be enabled for launch');
  assert.ok(html.includes('id="btn-pro-modal" type="button" hidden'), 'Header PRO button must be hidden in FREE_LAUNCH_MODE');
  assert.ok(html.includes('id="btn-free-only" type="button" hidden'), 'Free-only filter button must be hidden in FREE_LAUNCH_MODE');
  assert.ok(html.includes('state.account?.isAdmin ? `<button id="btn-account-open-monitoring"'), 'Monitoring panel button must be admin-only');
  assert.ok(html.includes("window.addEventListener('popstate'"), 'Mobile Back button popstate navigation handler must exist');
});
