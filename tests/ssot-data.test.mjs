import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readJson(relPath) {
  const fullPath = path.join(ROOT, relPath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  return JSON.parse(raw);
}

test('SSOT inventory counts match all 5 data/*.json files', () => {
  const ssot = readJson('ecosystem/SSOT.json');
  const drills = readJson('data/drills.json');
  const games = readJson('data/games.json');
  const athletic = readJson('data/athletic_workouts.json');
  const solo = readJson('data/solo_drills.json');
  const diagrams = readJson('data/diagrams.json');

  assert.equal(drills.length, ssot.inventory.coach_drills, 'coach drills count');
  assert.equal(games.length, ssot.inventory.coach_games, 'coach games count');
  assert.equal(athletic.length, ssot.inventory.coach_athletic_workouts, 'athletic workouts count');
  assert.equal(
    drills.length + games.length + athletic.length,
    ssot.inventory.coach_total,
    'coach total count',
  );
  assert.equal(solo.length, ssot.inventory.solo_drills, 'solo drills count');
  assert.equal(Object.keys(diagrams).length, ssot.inventory.diagrams, 'diagrams count');
});

test('All drills, games, athletic workouts, and solo drills have unique IDs and TR/EN titles', () => {
  const collections = [
    ['drills', readJson('data/drills.json')],
    ['games', readJson('data/games.json')],
    ['athletic_workouts', readJson('data/athletic_workouts.json')],
    ['solo_drills', readJson('data/solo_drills.json')],
  ];

  for (const [name, items] of collections) {
    const seen = new Set();
    for (const item of items) {
      assert.ok(item.id && typeof item.id === 'string', `${name}: missing string id`);
      assert.ok(!seen.has(item.id), `${name}: duplicate id ${item.id}`);
      seen.add(item.id);
      assert.ok(item.title?.tr?.trim(), `${name}/${item.id}: missing Turkish title`);
      assert.ok(item.title?.en?.trim(), `${name}/${item.id}: missing English title`);
      assert.ok(Array.isArray(item.ages) && item.ages.length > 0, `${name}/${item.id}: missing ages`);
    }
  }
});

test('Every drill and game diagramId resolves in data/diagrams.json', () => {
  const drills = readJson('data/drills.json');
  const games = readJson('data/games.json');
  const diagrams = readJson('data/diagrams.json');

  for (const item of [...drills, ...games]) {
    assert.ok(item.diagramId, `Item ${item.id} is missing diagramId`);
    assert.ok(
      Object.prototype.hasOwnProperty.call(diagrams, item.diagramId),
      `Item ${item.id} references missing diagramId "${item.diagramId}"`,
    );
  }
});

test('Forbidden legacy count (612) does not appear in active app or launch copy', () => {
  const filesToCheck = ['index.html', 'marketing/LAUNCH_KIT_TR_EN.md'];
  const forbiddenPattern = /\b612\s*(?:\+|drill|dril|çalışma|calisma|egzersiz|oyun|workout|item|aktivite)/i;

  for (const relPath of filesToCheck) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.ok(
      !forbiddenPattern.test(content),
      `Forbidden legacy count 612 found in ${relPath}`,
    );
  }
});

test('All 672 drills include explicit rotation guidance, cone explanation, and clear shot finish', () => {
  const drills = readJson('data/drills.json');
  const diagrams = readJson('data/diagrams.json');
  const rotationRx = /rotasyon|sıraya|sıra değiş|yer değiş|kuyruğa|arkasına geç|sıranın sonuna|dönüşümlü|tekrar eder|roller değiş|bir sonraki|takip edip|ribaudunu alıp|ribaundunu alıp|arkasına katıl|yerine geç/i;
  const coneRx = /huni|koni|engel|işaret/i;
  const finishRx = /turnike|şut|bitiriş|pota altı|floater|jump.?shot|çember|bırakır|bitirir|atış/i;

  for (const d of drills) {
    const diag = diagrams[d.diagramId || d.id] || {};
    const actions = Array.isArray(diag.actions) ? diag.actions : [];
    const txt = `${d.setup?.tr || ''} ${d.rules?.tr || ''}`;
    assert.ok(rotationRx.test(txt), `Drill ${d.id} missing rotation guidance`);
    if (Array.isArray(diag.cones) && diag.cones.length > 0) {
      assert.ok(coneRx.test(txt), `Drill ${d.id} has cones in diagram without cone explanation`);
    }
    if (actions.some((a) => a.type === 'shot')) {
      assert.ok(finishRx.test(txt), `Drill ${d.id} has shot arrow without clear finish description`);
    }
  }
});
