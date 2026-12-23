import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('PWA manifest.json is valid and all referenced icons exist on disk', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.ok(manifest.name, 'manifest.name must be present');
  assert.ok(manifest.short_name, 'manifest.short_name must be present');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest.icons required');

  for (const icon of manifest.icons) {
    const rel = icon.src.replace(/^\.\//, '');
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Manifest icon missing: ${rel}`);
  }
});

test('Service Worker sw.js CORE_ASSETS all exist on disk', () => {
  const swSource = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const match = swSource.match(/const\s+CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, 'CORE_ASSETS array not found in sw.js');

  const assets = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.ok(assets.length >= 10, 'Expected at least 10 precached core assets');

  for (const asset of assets) {
    if (asset === './') continue;
    const rel = asset.replace(/^\.\//, '').split('?')[0];
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Precached asset missing on disk: ${rel}`);
  }
});

test('Client-side files contain zero secret or service-role keys', () => {
  const files = ['index.html', 'supabase-config.js', 'sw.js', 'manifest.json'];
  const secretRegex = /sb_secret_[A-Za-z0-9]{12,}|sk_live_[A-Za-z0-9]{8,}|whsec_[A-Za-z0-9]{8,}/;

  for (const relPath of files) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.ok(!secretRegex.test(content), `Potential secret key detected in ${relPath}`);
  }
});

test('Supabase schema.sql enables RLS on all 5 core tables and security_invoker on views', () => {
  const schema = fs.readFileSync(path.join(ROOT, 'supabase/schema.sql'), 'utf8');
  const coreTables = [
    'profiles',
    'coach_plans',
    'coach_workspace',
    'drill_ratings',
    'drill_reports',
    'site_analytics_events',
  ];

  for (const table of coreTables) {
    const rlsRegex = new RegExp(
      `alter\\s+table\\s+public\\.${table}\\s+enable\\s+row\\s+level\\s+security`,
      'i',
    );
    assert.ok(rlsRegex.test(schema), `Missing RLS enable statement for public.${table}`);
  }

  assert.match(schema, /security_invoker\s*=\s*true/i, 'Views must set security_invoker = true');
});

test('I18N.tr and I18N.en in index.html have matching keys', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const trStart = html.indexOf('const I18N = {');
  assert.ok(trStart !== -1, 'I18N block not found in index.html');

  const trBlockMatch = html.slice(trStart).match(/tr:\s*\{([\s\S]*?)\n\s*\},\s*\n\s*en:\s*\{([\s\S]*?)\n\s*\}/);
  assert.ok(trBlockMatch, 'Could not parse I18N tr/en blocks');

  const extractKeys = (block) =>
    new Set([...block.matchAll(/^\s*([a-zA-Z0-9_]+)\s*:/gm)].map((m) => m[1]));

  const trKeys = extractKeys(trBlockMatch[1]);
  const enKeys = extractKeys(trBlockMatch[2]);

  const missingInEn = [...trKeys].filter((k) => !enKeys.has(k));
  const missingInTr = [...enKeys].filter((k) => !trKeys.has(k));

  assert.deepEqual(missingInEn, [], `Keys present in I18N.tr but missing in I18N.en: ${missingInEn.join(', ')}`);
  assert.deepEqual(missingInTr, [], `Keys present in I18N.en but missing in I18N.tr: ${missingInTr.join(', ')}`);
});

test('Analytics heartbeat is registered once at boot, never per tab switch or dialog', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const heartbeats = html.match(/setInterval\([^\n]*sendSessionDurationPing/g) || [];
  assert.equal(heartbeats.length, 1, 'A second heartbeat leaks a timer on every navigation');
});

test('Every live session launch goes through the resumable openLiveSession path', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const opens = html.match(/openDialogWithFocus\('modal-live'\)/g) || [];
  assert.equal(opens.length, 1, 'modal-live must only be opened by openLiveSession()');
});

test('Stylesheet version matches between index.html and sw.js, and sw.js honours it', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const version = (src) => src.match(/tailwind\.min\.css\?v=(\d+)/)?.[1];
  assert.ok(version(html), 'index.html stylesheet has no version');
  assert.equal(version(html), version(sw));
  assert.match(sw, /caches\.match\(req\)\.then/, 'Cache-first lookup must not ignore the ?v= query');
});
