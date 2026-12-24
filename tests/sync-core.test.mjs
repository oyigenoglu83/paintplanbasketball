import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const html = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
const core = html.match(/\/\/ <pp-sync-core>[^\n]*\n([\s\S]*?)\/\/ <\/pp-sync-core>/);
assert.ok(core, 'sync core block not found in index.html');
const { ppCloudPlan, ppPresent, ppWithPresent, ppHash, ppHashMap, ppMergeById, ppMergeSet, ppDraftKey } = new Function(
  `${core[1]}; return { ppCloudPlan, ppPresent, ppWithPresent, ppHash, ppHashMap, ppMergeById, ppMergeSet, ppDraftKey };`,
)();

const A = { id: 'a', title: 'eski' };
const A2 = { id: 'a', title: 'yeni' };
const base = ppHashMap([A]);
const ids = (list) => list.map((x) => x.id);

test('hash ignores key order and undefined fields (jsonb reorders keys)', () => {
  assert.equal(ppHash({ b: 1, a: [{ y: 2, x: 1 }], z: undefined }), ppHash({ a: [{ x: 1, y: 2 }], b: 1 }));
  assert.notEqual(ppHash({ a: 1 }), ppHash({ a: 2 }));
});

test('a stale device takes the newer cloud version', () => {
  assert.deepEqual(ppMergeById([A], [A2], base), [A2]);
});

test('a local edit survives an unchanged cloud', () => {
  assert.deepEqual(ppMergeById([A2], [A], base), [A2]);
});

test('unsent local items survive, items deleted elsewhere go away', () => {
  const fresh = { id: 'n', title: 'yeni program' };
  assert.deepEqual(ids(ppMergeById([fresh, A], [], base)), ['n']);
});

test('an item edited here but deleted elsewhere is kept', () => {
  assert.deepEqual(ppMergeById([A2], [], base), [A2]);
});

test('an item deleted here stays deleted unless the cloud copy changed', () => {
  assert.deepEqual(ppMergeById([], [A], base), []);
  assert.deepEqual(ppMergeById([], [A2], base), [A2]);
});

test('when both sides changed, both versions are kept', () => {
  const theirs = { id: 'a', title: 'diger' };
  const out = ppMergeById([A2], [theirs], base, (m, t) => ({ keep: m, copy: { ...t, id: 'a-copy' } }));
  assert.deepEqual(ids(out), ['a', 'a-copy']);
});

test('without a known base nothing is dropped', () => {
  assert.deepEqual(ids(ppMergeById([A], [{ id: 'b' }], null)).sort(), ['a', 'b']);
});

test('favourites merge additions and removals from both sides', () => {
  assert.deepEqual(ppMergeSet(['a', 'c'], ['a', 'b', 'd'], ['a', 'b']).sort(), ['a', 'c', 'd']);
});

test('viewing another day is not a draft change', () => {
  const sessions = [{ date: '1', items: [{ drillId: 'x', duration: 5 }] }, { date: '2', items: [] }];
  assert.equal(ppDraftKey({ items: [], sessions, idx: 0 }), ppDraftKey({ items: [{ drillId: 'x' }], sessions, idx: 1 }));
});

test('signing out ends the session on this device only', () => {
  const calls = html.match(/auth\.signOut\([^)]*\)/g) || [];
  assert.ok(calls.length > 0);
  calls.forEach((c) => assert.match(c, /scope: 'local'/));
});

test('inline scripts in index.html parse without syntax errors', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0);
  scripts.forEach((code) => assert.doesNotThrow(() => new vm.Script(code)));
});

test('attendance names are left out of the cloud copy and can be put back', () => {
  const plan = { id: 'p', log: { d1: { present: ['Efe'], note: 'iyi' }, d2: { present: ['Can'] }, d3: { done: true } } };
  const cloud = ppCloudPlan(plan);
  assert.deepEqual(cloud, { id: 'p', log: { d1: { note: 'iyi' }, d3: { done: true } } });
  assert.equal(plan.log.d1.present[0], 'Efe', 'the original plan is not changed');
  assert.equal(ppHash(ppWithPresent(cloud, ppPresent(plan))), ppHash(plan));
  assert.deepEqual(ppCloudPlan({ id: 'q', log: { d: { present: ['Efe'] } } }), { id: 'q' });
});

test('putting names back never replaces names already there', () => {
  const plan = { id: 'p', log: { d1: { present: ['Yeni'] } } };
  assert.equal(ppWithPresent(plan, { d1: ['Eski'] }), plan);
});

test('athlete records are never uploaded; only an empty list may be sent', () => {
  const uploads = [...html.matchAll(/ws\.athletes = ([^;]+);/g)].map((m) => m[1]);
  assert.deepEqual(uploads, ['[]']);
});
