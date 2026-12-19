import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escHtml,
  formatClockSeconds,
  getLocalDateKey,
  hasRequiredLegalConsents,
  matchesAgeFilter,
  pickLocalized,
} from '../src/utils/formatters.ts';
import {
  DATA_ENDPOINTS,
  SSOT_COUNTS,
  loadPaintPlanDataset,
  validateDatasetCounts,
} from '../src/data/loader.ts';

test('escHtml escapes all XSS-sensitive HTML characters', () => {
  assert.equal(escHtml('<script>alert("x") & \'y\'</script>'), '&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;');
  assert.equal(escHtml(null), '');
  assert.equal(escHtml(undefined), '');
});

test('pickLocalized selects requested locale with safe fallback', () => {
  assert.equal(pickLocalized({ tr: 'Pas', en: 'Pass' }, 'tr'), 'Pas');
  assert.equal(pickLocalized({ tr: 'Pas', en: 'Pass' }, 'en'), 'Pass');
  assert.equal(pickLocalized({ tr: 'Pas', en: '' }, 'en'), 'Pas');
  assert.equal(pickLocalized('Plain', 'en'), 'Plain');
  assert.equal(pickLocalized(undefined, 'tr'), '');
});

test('getLocalDateKey formats YYYY-MM-DD using local calendar date', () => {
  assert.equal(getLocalDateKey(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(getLocalDateKey(new Date(2026, 11, 19)), '2026-12-19');
});

test('formatClockSeconds formats timer values safely including negatives and non-finite', () => {
  assert.equal(formatClockSeconds(0), '00:00');
  assert.equal(formatClockSeconds(65), '01:05');
  assert.equal(formatClockSeconds(600), '10:00');
  assert.equal(formatClockSeconds(-12), '00:00');
  assert.equal(formatClockSeconds(Number.NaN), '00:00');
});

test('matchesAgeFilter handles "all" and specific age ranges', () => {
  assert.equal(matchesAgeFilter(['8-10', '10-12'], 'all'), true);
  assert.equal(matchesAgeFilter(['8-10', '10-12'], '10-12'), true);
  assert.equal(matchesAgeFilter(['8-10', '10-12'], '14-16'), false);
  assert.equal(matchesAgeFilter([], '8-10'), false);
});

test('hasRequiredLegalConsents requires all 3 KVKK/youth consents', () => {
  assert.equal(
    hasRequiredLegalConsents({
      termsAccepted: true,
      privacyAccepted: true,
      youthSafetyAccepted: true,
    }),
    true,
  );
  assert.equal(
    hasRequiredLegalConsents({
      termsAccepted: true,
      privacyAccepted: true,
      youthSafetyAccepted: false,
    }),
    false,
  );
});

test('loadPaintPlanDataset loads all 5 endpoints and surfaces HTTP errors', async () => {
  const mockPayloads: Record<string, unknown> = {
    [DATA_ENDPOINTS.drills]: [{ id: 'd1' }],
    [DATA_ENDPOINTS.games]: [{ id: 'g1' }],
    [DATA_ENDPOINTS.athleticWorkouts]: [{ id: 'a1' }],
    [DATA_ENDPOINTS.soloDrills]: [{ id: 's1' }],
    [DATA_ENDPOINTS.diagrams]: { d1: {} },
  };

  const dataset = await loadPaintPlanDataset(async (url) => ({
    ok: true,
    status: 200,
    json: async () => mockPayloads[url],
  }));

  assert.equal(dataset.drills.length, 1);
  assert.equal(dataset.games.length, 1);
  assert.equal(dataset.athleticWorkouts.length, 1);
  assert.equal(dataset.soloDrills.length, 1);
  assert.equal(Object.keys(dataset.diagrams).length, 1);

  const check = validateDatasetCounts(dataset);
  assert.equal(check.valid, false);
  assert.equal(check.coachTotal, 3);
  assert.equal(check.mismatches.length, 5);
  assert.equal(SSOT_COUNTS.coachTotal, 1000);

  await assert.rejects(
    () =>
      loadPaintPlanDataset(async () => ({
        ok: false,
        status: 500,
        json: async () => ({}),
      })),
    /HTTP 500/,
  );
});
