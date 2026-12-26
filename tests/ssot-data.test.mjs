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

// Who works next, or how the work is divided: turn-taking, role changes, or a stated number of rounds, sets or reps.
const TURN_RX = /sıradaki|sırasına|sıraya|sıranın|sırayla|bekleyen|[iİ]kinci (sıra|grup)|eşe geçer|eşler sahaya girer|aynı anda|yürüyerek|(rol|görev|ebe|taraf|yer|eş|takım|ortadaki|lider|korsan|rakip|bacak)\S*( \S+){0,4} değiş|hücuma geç|savunmaya g[ei]|(sağdaki|soldaki|sonraki) \S+ geçer|yeni (ebe|ikili|üçlü|dörtlü|grup|takım|çift|eş)/i;
const ROUNDS_RX = /(\d+|iki|üç)\S*( \S+){0,2} (tur|set|tekrar|raunt|maç|bölüm|sefer|kez|deneme|koşu|geçiş|yarış|yolculuk|gidiş|hücum|sıçrama|komut|kalkış|el|dakika)(?![a-zçğıöşü]*yönünde)/i;
const statesRotation = (rx, txt) => rx.test(txt) || TURN_RX.test(txt) || ROUNDS_RX.test(txt);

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

test('All drills include rotation or round guidance, cone explanation, and clear shot finish', () => {
  const drills = readJson('data/drills.json');
  const diagrams = readJson('data/diagrams.json');
  const rotationRx = /rotasyon|sıraya|sıra değiş|yer değiş|kuyruğa|arkasına geç|sıranın sonuna|dönüşümlü|tekrar eder|roller değiş|bir sonraki|takip edip|ribaudunu alıp|ribaundunu alıp|arkasına katıl|yerine geç/i;
  const coneRx = /huni|koni|engel|işaret/i;
  const finishRx = /basket|panya|üçlü[ğk]|hücum sayı|sayı olur|turnike|şut|bitiriş|pota altı|floater|jump.?shot|çember|bırakır|bitirir|atış/i;

  for (const d of drills) {
    const diag = diagrams[d.diagramId || d.id] || {};
    const actions = Array.isArray(diag.actions) ? diag.actions : [];
    const txt = `${d.setup?.tr || ''} ${d.rules?.tr || ''}`;
    assert.ok(statesRotation(rotationRx, txt), `Drill ${d.id} missing rotation guidance`);
    if (Array.isArray(diag.cones) && diag.cones.length > 0) {
      assert.ok(coneRx.test(txt), `Drill ${d.id} has cones in diagram without cone explanation`);
    }
    if (actions.some((a) => a.type === 'shot')) {
      assert.ok(finishRx.test(txt), `Drill ${d.id} has shot arrow without clear finish description`);
    }
  }
});

test('All activities (Drills, Games, Athletic, Solo) meet diagram geometry and rotation clarity standards', () => {
  const drills = readJson('data/drills.json');
  const games = readJson('data/games.json');
  const athletic = readJson('data/athletic_workouts.json');
  const solo = readJson('data/solo_drills.json');
  const diagrams = readJson('data/diagrams.json');

  // 1. All shared diagrams stay within court bounds and have zero <12px entity overlaps
  for (const [id, diag] of Object.entries(diagrams)) {
    const ents = [];
    for (const grp of ['players', 'defenders', 'cones', 'coach']) {
      for (const pt of diag[grp] || []) {
        assert.ok(pt.x >= 10 && pt.x <= 310 && pt.y >= 10 && pt.y <= 230, `Diagram ${id} OOB point (${pt.x},${pt.y})`);
        ents.push(pt);
      }
    }
    for (let i = 0; i < ents.length; i++) {
      for (let j = i + 1; j < ents.length; j++) {
        assert.ok(Math.hypot(ents[i].x - ents[j].x, ents[i].y - ents[j].y) >= 12, `Diagram ${id} overlapping entities`);
      }
    }
  }

  // 2. fw-8c includes player 2
  assert.ok(diagrams['fw-8c'].players.some((p) => String(p.l) === '2'), 'fw-8c diagram must include player 2');

  // 3. All games include round/role rotation
  const gameRotRx = /rotasyon|roller değiş|sonraki tur|yeni ebe|sıranın sonuna|yeni tur|yer değiş|tur bitim|arkasına geç|kuyruğa|köpekbalığı olur/i;
  for (const g of games) {
    assert.ok(statesRotation(gameRotRx, `${g.setup?.tr} ${g.rules?.tr}`), `Game ${g.id} missing round/role rotation`);
  }

  // 4. All athletic workouts include rest (stated, or while a partner works) and return/rotation; mobility cooldowns (phase 5) are done together and need neither
  const athRestRx = /dinlen|toparlan|soluklan|mola|nefes|yürü|(set|tur) arası|değişim \d+ saniye|\d+ saniyede yer değiş/i;
  const athRotRx = /sıranın sonuna|arkasına dön|başlangıç çizgi|istasyona geç|yer değiş|rotasyon|sonraki sporcu|sonraki dalga|yürüyerek dön|tur tamamlan/i;
  for (const w of athletic) {
    assert.ok(w.setup?.tr?.length >= 55, `Athletic ${w.id} setup too short`);
    assert.ok(w.phase === 5 || athRestRx.test(w.rules?.tr || '') || TURN_RX.test(w.rules?.tr || ''), `Athletic ${w.id} missing rest/recovery guidance`);
    assert.ok(w.phase === 5 || statesRotation(athRotRx, w.rules?.tr || ''), `Athletic ${w.id} missing return/rotation guidance`);
  }

  // 5. All 100 solo drills have valid diagrams (no none-equip ghost cones, arrows >= 18px) and reset/hand-switch guidance
  const soloResetRx = /dinlen|nefeslen|mola|set arası|başa dön|sıfırla/i;
  for (const s of solo) {
    assert.ok(s.setup?.tr?.length >= 55, `Solo ${s.id} setup too short`);
    assert.ok(soloResetRx.test(s.rules?.tr || ''), `Solo ${s.id} missing set rest/reset guidance`);
    if (s.equipType === 'none') {
      assert.equal((s.diagram?.cones || []).length, 0, `Solo ${s.id} (equipType:none) must not draw cones`);
    }
    for (const act of s.diagram?.actions || []) {
      assert.ok(Math.hypot(act.x2 - act.x1, act.y2 - act.y1) >= 18, `Solo ${s.id} has too-short arrow`);
    }
  }

  const ssot = readJson('ecosystem/SSOT.json');
  assert.equal(drills.length + games.length + athletic.length + solo.length, ssot.inventory.coach_total + ssot.inventory.solo_drills);
});

test('All PRESET_TEMPLATES enforce KB v1.1.0 Phase 1->5 order, U8 <= 60m gate, and drills have real regression/progression', () => {
  const drills = readJson('data/drills.json');
  const games = readJson('data/games.json');
  const athletic = readJson('data/athletic_workouts.json');
  const solo = readJson('data/solo_drills.json');
  const byId = Object.fromEntries([...drills, ...games, ...athletic, ...solo].map((x) => [x.id, x]));

  for (const d of drills) {
    assert.ok(d.phase >= 1 && d.phase <= 5, `Drill ${d.id} missing valid phase`);
    assert.ok(Array.isArray(d.load_types) && d.load_types.length > 0, `Drill ${d.id} missing load_types`);
    assert.ok(Array.isArray(d.safety_flags) && d.safety_flags.length > 0, `Drill ${d.id} missing safety_flags`);
    assert.ok(Array.isArray(d.prerequisites) && d.prerequisites.length > 0, `Drill ${d.id} missing prerequisites`);
    assert.ok(typeof d.regression === 'string' && d.regression.trim().length >= 12, `Drill ${d.id} missing/short regression`);
    assert.ok(typeof d.progression === 'string' && d.progression.trim().length >= 12, `Drill ${d.id} missing/short progression`);
  }

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const tplMatch = html.match(/const PRESET_TEMPLATES = \[([\s\S]*?)\n    \];/);
  assert.ok(tplMatch, 'PRESET_TEMPLATES not found in index.html');
  const templates = Function('return [' + tplMatch[1] + ']')();
  assert.ok(templates.length >= 37, 'Expected at least 37 PRESET_TEMPLATES');

  for (const tpl of templates) {
    const phases = tpl.items.map((it) => byId[it.drillId]?.phase);
    assert.equal(phases[0], 1, `Template ${tpl.id} must start with Phase 1 (warmup)`);
    assert.equal(phases[phases.length - 1], 5, `Template ${tpl.id} must end with Phase 5 (cooldown/mobility)`);
    for (let i = 0; i < phases.length - 1; i++) {
      assert.ok(phases[i] <= phases[i + 1], `Template ${tpl.id} breaks ascending phase order (${phases[i]} -> ${phases[i + 1]})`);
    }
    if (/6-8/.test(tpl.team || '')) {
      const totalMin = tpl.items.reduce((s, it) => s + Number(it.duration || 0), 0);
      assert.ok(totalMin <= 60, `U8 Template ${tpl.id} exceeds 60 min cap (${totalMin} min)`);
    }
  }
});

test('P1/P2 audit regressions: email domain, player min bounds, tablet nav, smart search, Spain PnR X2', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const drills = readJson('data/drills.json');
  const diagrams = readJson('data/diagrams.json');

  assert.equal(html.includes('paintplanbasketbol.com'), false, 'Legacy typo email domain must not appear');
  assert.ok(html.includes('mailto:info@paintplanbasketball.com'), 'Official contact email must be present');
  assert.ok(html.includes('function normalizeSearchText('), 'Turkish/synonym search normalizer must exist');
  assert.ok(html.includes('id="lab-u8-cap-notice"'), 'U8 60-min cap notice must exist in Atölye');
  assert.ok(html.includes('id="cd-tactical-board"'), 'Interactive tactical drawing board must exist in custom drill modal');
  assert.ok(html.includes('id="btn-lab-add-water"'), 'Water break quick-add button must exist in Atölye');
  assert.ok(html.includes('id="btn-share-plan-link"'), 'Shareable plan link button must exist in Atölye');
  assert.ok(html.includes('function checkSharedPlanHash('), 'Shared plan URL hash loader must exist');
  assert.ok(html.includes('id="hoop-count-select"'), 'Hoop count filter must exist in Drills Library');
  assert.ok(html.includes('id="lab-attendance-drawer"'), 'Attendance & team splitter drawer must exist in Atölye');
  assert.ok(html.includes('id="lab-post-review-note"'), 'Post-session review note must exist in Atölye');
  assert.ok(html.includes('class="hidden xl:flex items-center gap-0.5 bg-slate-800/80'), 'Desktop nav must switch at xl with compact spacing to prevent overlap');
  assert.ok(diagrams['off-14b'].defenders.some((d) => d.l === 'X2'), 'Spain PnR off-14b must include X2');

  for (const d of drills) {
    const diag = diagrams[d.diagramId || d.id] || {};
    const diagCount = (diag.players?.length || 0) + (diag.defenders?.length || 0);
    const m = String(d.players || '').match(/(\d+)/);
    const minP = m ? Number(m[1]) : 1;
    // A smaller group is fine when the text says how it plays ("4 kişiyseniz...", "4 oyuncu varsa...").
    const smallGroup = new RegExp(`(^|\\D)${minP} (kişiyseniz|kişilik grup|oyuncu varsa)`).test(`${d.setup?.tr} ${d.rules?.tr}`);
    assert.ok(minP >= diagCount || smallGroup, `Drill ${d.id} players min (${minP}) < diagram count (${diagCount})`);
  }
});

test('Game format filter ignores court dimensions such as "4x4 metre"', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const block = html.match(/const FORMAT_PATTERNS = (\{[\s\S]*?\r?\n    \});/);
  assert.ok(block, 'FORMAT_PATTERNS not found');
  const patterns = new Function(`return ${block[1]}`)();

  assert.ok(!patterns['4v4'].test('4x4 metrelik karede'));
  assert.ok(!patterns['5v5'].test('5x5 m alan'));
  assert.ok(patterns['4v4'].test('Yarı sahada 4v4 canlı'));
  assert.ok(patterns['5v5'].test('5x5 maç'));

  for (const drill of readJson('data/drills.json').filter((d) => d.format)) {
    assert.ok(patterns[drill.format], `${drill.id}: unknown format ${drill.format}`);
  }
});
