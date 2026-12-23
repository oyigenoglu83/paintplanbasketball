const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(__dirname, 'instagram-pack-01');
const CAR_DIR = path.join(OUT_DIR, 'carousel');
const STO_DIR = path.join(OUT_DIR, 'stories');
const TMP_DIR = path.join(OUT_DIR, '_html');

[OUT_DIR, CAR_DIR, STO_DIR, TMP_DIR].forEach(d => fs.mkdirSync(d, { recursive: true }));

const CHROME = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].find(p => fs.existsSync(p));

if (!CHROME) {
  throw new Error('Chrome or Edge executable not found.');
}

const drills = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/drills.json'), 'utf8'));
const games = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/games.json'), 'utf8'));
const solo = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/solo_drills.json'), 'utf8'));
const diagrams = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/diagrams.json'), 'utf8'));

const CAT_LABELS = {
  warmup: 'ISINMA',
  ballhandling: 'TOP HAKİMİYETİ',
  passing: 'PAS',
  shooting: 'ŞUT',
  cutting: 'KAT & BOŞ ALAN',
  offense: 'HÜCUM',
  defense: 'SAVUNMA',
  rebounding: 'RİBAUND',
  transition: 'GEÇİŞ HÜCUMU',
  footwork: 'AYAK ÇALIŞMASI',
  athletic: 'ATLETİK',
  ssg: 'OYUN (SSG)',
  finishing: 'BİTİRİCİLİK'
};

const HOOKS = {
  'wu-8f': 'Sıra bekletmeyen 8 dakikalık ısınma',
  'bh-10f': 'Savunmayı tek hamlede geçiren dripling',
  'ps-10f': 'Kanattan içeri: temiz pas ve kat',
  'sh-10f': 'Pas ver, yer değiştir, ritimle şut at',
  'ct-12f': 'Perdeyi kurup içeri sıyrılma tuzağı',
  'of-14f': 'U16 için erken hücum akışı (Pistol)',
  'df-14f': 'Perdede adam değiştirme & yardım',
  'rb-8f': 'Seken topu havada kap, hızlı çık',
  'tr-12f': '3 koridor tek dokunuş hızlı hücum',
  'fw-8f': 'Yakala, dengelen, doğru pivot at',
  'ath-8f': 'Güvenli iniş ve çabuk ayak oyunu',
  'ssg-10f': '3v3 karar verme ve pas bonusu',
  'gm-1': 'Çocukların en sevdiği top koruma oyunu',
  'gm-2': '8 dakikada dikkat ve yön değiştirme',
  'solo-h-6-handle': 'Evde potasız 4 dakikalık top hissi'
};

const selectedIds = [
  { src: 'drill', id: 'wu-8f' },
  { src: 'drill', id: 'bh-10f' },
  { src: 'drill', id: 'ps-10f' },
  { src: 'drill', id: 'sh-10f' },
  { src: 'drill', id: 'ct-12f' },
  { src: 'drill', id: 'of-14f' },
  { src: 'drill', id: 'df-14f' },
  { src: 'drill', id: 'rb-8f' },
  { src: 'drill', id: 'tr-12f' },
  { src: 'drill', id: 'fw-8f' },
  { src: 'drill', id: 'ath-8f' },
  { src: 'drill', id: 'ssg-10f' },
  { src: 'game', id: 'gm-1' },
  { src: 'game', id: 'gm-2' },
  { src: 'solo', id: 'solo-h-6-handle' }
];

const items = selectedIds.map((ref, idx) => {
  const pool = ref.src === 'drill' ? drills : ref.src === 'game' ? games : solo;
  const item = pool.find(x => x.id === ref.id);
  if (!item) return null;
  const diag = item.diagram || diagrams[item.diagramId || item.id] || {};
  return { index: idx + 1, srcType: ref.src, item, diag };
}).filter(Boolean);

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function trimText(s, max) {
  if (!s) return '';
  const clean = String(s).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,:;.\-]+$/, '') + '…';
}

function renderZigZag(x1, y1, x2, y2, stroke, width = 2.4) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 10) return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}"/>`;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const steps = Math.max(4, Math.floor(len / 8));
  const amp = 3.8;
  let d = `M ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const sign = i % 2 === 0 ? 1 : -1;
    const px = x1 + dx * t + nx * amp * sign;
    const py = y1 + dy * t + ny * amp * sign;
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ` L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#arr-orange)"/>`;
}

function renderScreen(x1, y1, x2, y2, stroke) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 9;
  const ny = (dx / len) * 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="${(x2 - nx).toFixed(1)}" y1="${(y2 - ny).toFixed(1)}" x2="${(x2 + nx).toFixed(1)}" y2="${(y2 + ny).toFixed(1)}" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>`;
}

function renderCourtLines(courtType) {
  const line = 'rgba(203, 213, 225, 0.36)';
  const accentLine = 'rgba(234, 88, 12, 0.45)';
  if (courtType === 'full') {
    return `
      <rect x="12" y="12" width="296" height="216" rx="4" fill="#132036" stroke="${line}" stroke-width="2"/>
      <line x1="160" y1="12" x2="160" y2="228" stroke="${line}" stroke-width="1.6"/>
      <circle cx="160" cy="120" r="24" fill="none" stroke="${line}" stroke-width="1.6"/>
      <rect x="12" y="84" width="54" height="72" fill="rgba(234,88,12,0.10)" stroke="${accentLine}" stroke-width="1.5"/>
      <path d="M 66 96 A 24 24 0 0 1 66 144" fill="none" stroke="${line}" stroke-width="1.4"/>
      <path d="M 12 36 C 110 36, 110 204, 12 204" fill="none" stroke="${line}" stroke-width="1.5"/>
      <circle cx="24" cy="120" r="5" fill="none" stroke="#EA580C" stroke-width="1.8"/>
      <line x1="18" y1="108" x2="18" y2="132" stroke="#F8FAFC" stroke-width="2"/>
      <rect x="254" y="84" width="54" height="72" fill="rgba(234,88,12,0.10)" stroke="${accentLine}" stroke-width="1.5"/>
      <path d="M 254 96 A 24 24 0 0 0 254 144" fill="none" stroke="${line}" stroke-width="1.4"/>
      <path d="M 308 36 C 210 36, 210 204, 308 204" fill="none" stroke="${line}" stroke-width="1.5"/>
      <circle cx="296" cy="120" r="5" fill="none" stroke="#EA580C" stroke-width="1.8"/>
      <line x1="302" y1="108" x2="302" y2="132" stroke="#F8FAFC" stroke-width="2"/>
    `;
  }
  if (courtType === 'solo_room') {
    return `
      <rect x="16" y="16" width="288" height="208" rx="6" fill="#132036" stroke="rgba(20,184,166,0.45)" stroke-width="2" stroke-dasharray="6 5"/>
      <rect x="96" y="62" width="128" height="116" rx="6" fill="rgba(20,184,166,0.08)" stroke="rgba(20,184,166,0.35)" stroke-width="1.5"/>
      <circle cx="160" cy="120" r="34" fill="none" stroke="rgba(234,88,12,0.35)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text x="160" y="206" fill="#94A3B8" font-family="Plus Jakarta Sans, sans-serif" font-size="10" text-anchor="middle">2×2 m EVDE POTASIZ ÇALIŞMA ALANI</text>
    `;
  }
  // half court (top hoop)
  return `
    <rect x="12" y="12" width="296" height="216" rx="4" fill="#132036" stroke="${line}" stroke-width="2"/>
    <rect x="114" y="12" width="92" height="92" fill="rgba(234,88,12,0.11)" stroke="${accentLine}" stroke-width="1.6"/>
    <path d="M 124 104 A 36 36 0 0 0 196 104" fill="none" stroke="${line}" stroke-width="1.5"/>
    <path d="M 124 104 A 36 36 0 0 1 196 104" fill="none" stroke="${line}" stroke-width="1.2" stroke-dasharray="4 4"/>
    <path d="M 38 12 L 38 64 C 38 176, 282 176, 282 64 L 282 12" fill="none" stroke="${line}" stroke-width="1.6"/>
    <path d="M 124 228 A 36 36 0 0 1 196 228" fill="none" stroke="${line}" stroke-width="1.4"/>
    <line x1="142" y1="22" x2="178" y2="22" stroke="#F8FAFC" stroke-width="2.4"/>
    <circle cx="160" cy="30" r="6" fill="none" stroke="#EA580C" stroke-width="2"/>
  `;
}

function renderDiagramSVG(diag, courtType) {
  const zones = (diag.zones || []).map(z => {
    const r = z.r || 18;
    if (z.w && z.h) {
      return `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="4" fill="rgba(20,184,166,0.16)" stroke="rgba(20,184,166,0.55)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    }
    return `<circle cx="${z.x}" cy="${z.y}" r="${r}" fill="rgba(20,184,166,0.16)" stroke="rgba(20,184,166,0.55)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
  }).join('');

  const actions = (diag.actions || []).map(a => {
    const x1 = Number(a.x1), y1 = Number(a.y1), x2 = Number(a.x2), y2 = Number(a.y2);
    if ([x1, y1, x2, y2].some(isNaN)) return '';
    if (a.type === 'pass') {
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#F8FAFC" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#arr-white)"/>`;
    }
    if (a.type === 'dribble') {
      return renderZigZag(x1, y1, x2, y2, '#FB923C', 2.4);
    }
    if (a.type === 'screen') {
      return renderScreen(x1, y1, x2, y2, '#2DD4BF');
    }
    if (a.type === 'shot') {
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#EA580C" stroke-width="2.8" marker-end="url(#arr-orange)"/>`;
    }
    // run
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#93C5FD" stroke-width="2.2" marker-end="url(#arr-blue)"/>`;
  }).join('');

  const cones = (diag.cones || []).map(c =>
    `<polygon points="${c.x},${c.y - 6} ${c.x - 5.5},${c.y + 4.5} ${c.x + 5.5},${c.y + 4.5}" fill="#14B8A6" stroke="#0F172A" stroke-width="1"/>`
  ).join('');

  const looseBalls = (diag.looseBalls || []).map(b =>
    `<circle cx="${b.x}" cy="${b.y}" r="5" fill="#EA580C" stroke="#FFF7ED" stroke-width="1"/>`
  ).join('');

  const coach = (diag.coach || []).map(c => `
    <g>
      <circle cx="${c.x}" cy="${c.y}" r="10.5" fill="#0D9488" stroke="#F8FAFC" stroke-width="1.8"/>
      <text x="${c.x}" y="${c.y + 3.8}" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="800" text-anchor="middle">${esc(c.l || 'C')}</text>
    </g>
  `).join('');

  const defenders = (diag.defenders || []).map(d => `
    <g>
      <circle cx="${d.x}" cy="${d.y}" r="10" fill="#1E293B" stroke="#F43F5E" stroke-width="2"/>
      <text x="${d.x}" y="${d.y + 3.6}" fill="#FDA4AF" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="700" text-anchor="middle">${esc(d.l || 'X')}</text>
    </g>
  `).join('');

  const players = (diag.players || []).map(p => `
    <g>
      <circle cx="${p.x}" cy="${p.y}" r="10.5" fill="#EA580C" stroke="${p.ball ? '#FEF08A' : '#F8FAFC'}" stroke-width="${p.ball ? '2.6' : '1.8'}"/>
      <text x="${p.x}" y="${p.y + 3.8}" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="800" text-anchor="middle">${esc(p.l || '1')}</text>
    </g>
  `).join('');

  return `<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;">
    <defs>
      <marker id="arr-orange" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#FB923C"/></marker>
      <marker id="arr-white" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#F8FAFC"/></marker>
      <marker id="arr-blue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#93C5FD"/></marker>
    </defs>
    ${renderCourtLines(courtType)}
    ${zones}
    ${actions}
    ${cones}
    ${looseBalls}
    ${defenders}
    ${coach}
    ${players}
  </svg>`;
}

function buildCarouselHTML(entry) {
  const { index, srcType, item, diag } = entry;
  const ageStr = (item.age || (item.ages && item.ages[0]) || '6-16').replace('-', '–') + ' YAŞ';
  const catStr = srcType === 'solo' ? 'SOLO EV ÇALIŞMASI' : (CAT_LABELS[item.cat] || 'DRİL');
  const courtStr = item.court === 'full' ? 'TAM SAHA' : item.court === 'solo_room' ? 'POTASIZ ALAN' : 'YARI SAHA';
  const hook = HOOKS[item.id] || trimText(item.title.tr, 46);
  const setupText = trimText(item.setup?.tr || item.rules?.tr, 150);
  const cueText = trimText(item.cues?.tr || item.outcomes?.tr, 150);
  const progText = trimText(item.prog?.tr || item.parentCheck?.tr, 120);
  const accent = srcType === 'solo' ? '#14B8A6' : srcType === 'game' ? '#14B8A6' : '#EA580C';

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1350px; overflow: hidden;
    background: #0F172A; color: #F8FAFC;
    font-family: 'Segoe UI', 'Plus Jakarta Sans', system-ui, sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 58px 66px 52px;
    background-image:
      radial-gradient(circle at 88% 8%, rgba(234,88,12,0.16), transparent 36%),
      radial-gradient(circle at 10% 94%, rgba(20,184,166,0.12), transparent 38%);
  }
  .top-row {
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1px solid rgba(203,213,225,0.22); padding-bottom: 20px;
  }
  .brand { font-size: 22px; font-weight: 800; letter-spacing: 0.04em; color: #F8FAFC; }
  .brand span { color: #EA580C; }
  .pills { display: flex; gap: 10px; }
  .pill {
    font-size: 16px; font-weight: 700; letter-spacing: 0.04em;
    padding: 8px 16px; border-radius: 999px;
    background: rgba(255,255,255,0.08); color: #E2E8F0; border: 1px solid rgba(255,255,255,0.15);
  }
  .pill.accent { background: ${accent}; color: #FFFFFF; border-color: ${accent}; }

  .headline-block { margin-top: 26px; }
  .hook {
    font-size: 22px; font-weight: 700; color: ${accent};
    letter-spacing: 0.01em; margin-bottom: 8px;
  }
  h1 {
    font-size: 46px; font-weight: 800; line-height: 1.08;
    color: #FFFFFF; letter-spacing: -0.02em;
  }

  .diagram-box {
    margin-top: 24px;
    background: #0B1220;
    border: 1px solid rgba(203,213,225,0.2);
    border-radius: 16px;
    padding: 18px;
  }
  .legend {
    display: flex; justify-content: center; gap: 26px;
    margin-top: 14px; font-size: 15px; color: #CBD5E1; font-weight: 600;
  }
  .leg { display: flex; align-items: center; gap: 8px; }
  .sw { display: inline-block; width: 22px; height: 4px; border-radius: 2px; }
  .sw.pass { border-top: 3px dashed #F8FAFC; height: 0; }
  .sw.run { background: #93C5FD; }
  .sw.drib { background: #FB923C; }
  .sw.scr { background: #2DD4BF; }

  .info-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 22px;
    margin-top: 22px;
  }
  .info-col {
    border-top: 3px solid ${accent};
    padding-top: 14px;
  }
  .info-col.alt { border-top-color: #14B8A6; }
  .info-title {
    font-size: 15px; font-weight: 800; letter-spacing: 0.06em;
    color: #94A3B8; text-transform: uppercase; margin-bottom: 8px;
  }
  .info-text { font-size: 19px; line-height: 1.44; color: #E2E8F0; }

  .prog-line {
    margin-top: 16px;
    padding: 12px 18px;
    background: rgba(255,255,255,0.05);
    border-left: 4px solid #EA580C;
    font-size: 17px; line-height: 1.4; color: #F1F5F9;
  }
  .prog-line strong { color: #FDBA74; }

  .footer {
    margin-top: 22px;
    display: flex; justify-content: space-between; align-items: center;
    border-top: 1px solid rgba(203,213,225,0.22); padding-top: 18px;
    font-size: 18px; color: #CBD5E1;
  }
  .save-cta { font-weight: 700; color: #FFFFFF; }
  .save-cta span { color: #FB923C; }
  .handle { font-weight: 700; color: #E2E8F0; }
</style>
</head>
<body>
  <div>
    <div class="top-row">
      <div class="brand">PAINTPLAN <span>BASKETBALL</span></div>
      <div class="pills">
        <div class="pill accent">${esc(catStr)}</div>
        <div class="pill">${esc(ageStr)}</div>
        <div class="pill">${esc(item.duration)} DK · ${esc(courtStr)}</div>
      </div>
    </div>

    <div class="headline-block">
      <div class="hook">${esc(hook)}</div>
      <h1>${esc(item.title.tr)}</h1>
    </div>

    <div class="diagram-box">
      ${renderDiagramSVG(diag, item.court)}
      <div class="legend">
        <div class="leg"><span class="sw pass"></span> Pas</div>
        <div class="leg"><span class="sw run"></span> Koşu</div>
        <div class="leg"><span class="sw drib"></span> Dripling</div>
        <div class="leg"><span class="sw scr"></span> Perde</div>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-col">
        <div class="info-title">Kurulum &amp; Akış</div>
        <div class="info-text">${esc(setupText)}</div>
      </div>
      <div class="info-col alt">
        <div class="info-title">Koç İpucu</div>
        <div class="info-text">${esc(cueText)}</div>
      </div>
    </div>

    ${progText ? `<div class="prog-line"><strong>${srcType === 'solo' ? 'Veli Notu:' : 'Varyasyon:'}</strong> ${esc(progText)}</div>` : ''}
  </div>

  <div class="footer">
    <div class="save-cta"><span>★</span> Bu drili kaydet, antrenmanda uygula · #${String(index).padStart(2, '0')}</div>
    <div class="handle">paintplanbasketball.com</div>
  </div>
</body>
</html>`;
}

function buildStoryHTML(entry) {
  const { index, srcType, item, diag } = entry;
  const ageStr = (item.age || (item.ages && item.ages[0]) || '6-16').replace('-', '–') + ' YAŞ';
  const catStr = srcType === 'solo' ? 'SOLO EV ÇALIŞMASI' : (CAT_LABELS[item.cat] || 'DRİL');
  const hook = HOOKS[item.id] || trimText(item.title.tr, 44);
  const cueText = trimText(item.cues?.tr || item.outcomes?.tr, 125);
  const accent = srcType === 'solo' ? '#14B8A6' : srcType === 'game' ? '#14B8A6' : '#EA580C';

  // Safe zones: top 269px clear, bottom 300px clear, sides 68px clear
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: #0F172A; color: #F8FAFC;
    font-family: 'Segoe UI', 'Plus Jakarta Sans', system-ui, sans-serif;
    display: flex; flex-direction: column;
    padding: 270px 72px 290px;
    background-image:
      radial-gradient(circle at 80% 15%, rgba(234,88,12,0.22), transparent 42%),
      radial-gradient(circle at 18% 82%, rgba(20,184,166,0.18), transparent 44%);
  }
  .top-pill-row { display: flex; gap: 12px; align-items: center; margin-bottom: 24px; }
  .pill {
    font-size: 20px; font-weight: 800; letter-spacing: 0.05em;
    padding: 10px 20px; border-radius: 999px;
    background: rgba(255,255,255,0.1); color: #F1F5F9;
  }
  .pill.accent { background: ${accent}; color: #FFFFFF; }
  .hook {
    font-size: 28px; font-weight: 700; color: ${accent};
    margin-bottom: 12px;
  }
  h1 {
    font-size: 56px; font-weight: 800; line-height: 1.08;
    color: #FFFFFF; letter-spacing: -0.02em; margin-bottom: 34px;
  }
  .diagram-box {
    background: #0B1220;
    border: 2px solid rgba(203,213,225,0.24);
    border-radius: 20px;
    padding: 22px;
    margin-bottom: 34px;
  }
  .cue-block {
    border-left: 5px solid ${accent};
    padding: 14px 0 14px 24px;
    margin-bottom: 40px;
  }
  .cue-label {
    font-size: 18px; font-weight: 800; color: #94A3B8;
    letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px;
  }
  .cue-text { font-size: 26px; line-height: 1.4; color: #F1F5F9; }

  .sticker-zone {
    margin-top: auto;
    border: 2px dashed rgba(248,250,252,0.3);
    border-radius: 18px;
    padding: 26px 28px;
    text-align: center;
    background: rgba(255,255,255,0.04);
  }
  .sticker-title { font-size: 24px; font-weight: 800; color: #FFFFFF; margin-bottom: 6px; }
  .sticker-sub { font-size: 20px; color: #CBD5E1; }
  .brand-foot {
    margin-top: 24px; text-align: center;
    font-size: 20px; font-weight: 700; color: #94A3B8; letter-spacing: 0.04em;
  }
  .brand-foot span { color: #EA580C; }
</style>
</head>
<body>
  <div class="top-pill-row">
    <div class="pill accent">${esc(catStr)}</div>
    <div class="pill">${esc(ageStr)} · ${esc(item.duration)} DK</div>
  </div>
  <div class="hook">${esc(hook)}</div>
  <h1>${esc(item.title.tr)}</h1>
  <div class="diagram-box">
    ${renderDiagramSVG(diag, item.court)}
  </div>
  <div class="cue-block">
    <div class="cue-label">Sahada Tek İpucu</div>
    <div class="cue-text">${esc(cueText)}</div>
  </div>
  <div class="sticker-zone">
    <div class="sticker-title">Tüm 1.168 çalışmaya ve diyagramlara ulaş</div>
    <div class="sticker-sub">paintplanbasketball.com</div>
  </div>
  <div class="brand-foot">PAINTPLAN <span>BASKETBALL</span> · #${String(index).padStart(2, '0')}</div>
</body>
</html>`;
}

function renderPNG(htmlPath, pngPath, width, height) {
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    `--window-size=${width},${height}`,
    `--screenshot=${pngPath}`,
    fileUrl
  ], { stdio: 'ignore' });
}

const captions = [];
captions.push(`# PaintPlan Basketball — Instagram İlk 15 Paylaşım Paketi (TR)\n`);
captions.push(`> **Doğrulanmış Envanter (SSOT):** **1.168 Antrenör Çalışması** (772 dril + 120 oyun + 276 atletik) + **100 Solo Çalışma** (9 hazır rutin) + **37 Hazır Şablon** + **892 Saha Diyagramı**\n`);
captions.push(`> **2026 Format Standardı:** Carousel \`1080×1350 (4:5)\` · Hikaye \`1080×1920 (9:16)\` (üst 270px / alt 290px güvenli alan boşluğu)\n`);

const galleryCards = [];

for (const entry of items) {
  const slug = `${String(entry.index).padStart(2, '0')}_${entry.item.id}`;
  const carHtml = path.join(TMP_DIR, `${slug}_car.html`);
  const carPng = path.join(CAR_DIR, `${slug}_4x5.png`);
  const stoHtml = path.join(TMP_DIR, `${slug}_sto.html`);
  const stoPng = path.join(STO_DIR, `${slug}_9x16.png`);

  fs.writeFileSync(carHtml, buildCarouselHTML(entry), 'utf8');
  fs.writeFileSync(stoHtml, buildStoryHTML(entry), 'utf8');

  renderPNG(carHtml, carPng, 1080, 1350);
  renderPNG(stoHtml, stoPng, 1080, 1920);

  const hook = HOOKS[entry.item.id] || entry.item.title.tr;
  const ageStr = (entry.item.age || (entry.item.ages && entry.item.ages[0]) || '6-16').replace('-', '–');
  const outcome = entry.item.outcomes?.tr || '';
  const equip = entry.item.equip?.tr || 'Basketbol topu';

  captions.push(`## ${String(entry.index).padStart(2, '0')}. ${entry.item.title.tr} (\`${entry.item.id}\`)`);
  captions.push(`- **Görseller:** \`carousel/${slug}_4x5.png\` | \`stories/${slug}_9x16.png\``);
  captions.push(`- **Kanca:** ${hook}`);
  captions.push(`- **Paylaşım Metni:**\n`);
  captions.push(`${hook}. ${ageStr} yaş grubu için ${entry.item.duration} dakikada uygulanabilen **${entry.item.title.tr}** çalışmasıyla antrenman temposunu düşürmeden sahada net gelişim alabilirsin.\n`);
  captions.push(`Gerekli ekipman: ${equip}. Hedef kazanım: ${outcome}\n`);
  captions.push(`Kaydet, idmanda dene veya yardımcı antrenörüne gönder. 1.168 çalışmanın tamamı ve 892 temiz saha diyagramı biyografideki paintplanbasketball.com bağlantısında.\n`);
  captions.push(`#basketbol #basketbolantrenmanı #altyapıbasketbol #basketbolkoçu #paintplanbasketball`);
  captions.push(`- **Alt Metni:** Koyu lacivert ve turuncu PaintPlan Basketball saha diyagramı kartı; ${ageStr} yaş grubu için ${entry.item.title.tr} çalışmasının kurulumu ve koç ipucu.\n`);

  galleryCards.push(`<div class="card">
    <div class="meta"><strong>#${String(entry.index).padStart(2, '0')}</strong> · ${esc(entry.item.title.tr)} (${esc(ageStr)} yaş)</div>
    <div class="pair">
      <img src="carousel/${slug}_4x5.png" alt="${esc(entry.item.title.tr)} Carousel">
      <img src="stories/${slug}_9x16.png" alt="${esc(entry.item.title.tr)} Story">
    </div>
  </div>`);

  console.log(`Generated ${slug}`);
}

fs.writeFileSync(path.join(OUT_DIR, 'CAPTIONS_TR.md'), captions.join('\n'), 'utf8');

const galleryHTML = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>PaintPlan Basketball — Instagram İlk 15 Görsel Önizleme</title>
<style>
  body { margin: 0; padding: 36px; background: #0B1220; color: #F8FAFC; font-family: system-ui, sans-serif; }
  h1 { margin: 0 0 8px; font-size: 32px; }
  p { margin: 0 0 28px; color: #94A3B8; font-size: 16px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(460px, 1fr)); gap: 28px; }
  .card { background: #132036; padding: 16px; border-radius: 12px; border: 1px solid #243652; }
  .meta { margin-bottom: 12px; font-size: 15px; color: #E2E8F0; }
  .pair { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 12px; align-items: start; }
  img { width: 100%; height: auto; border-radius: 6px; display: block; }
</style>
</head>
<body>
  <h1>PaintPlan Basketball — Instagram İlk 15 Paket (30 Görsel)</h1>
  <p>Sol: Carousel (1080×1350, 4:5) · Sağ: Hikaye (1080×1920, 9:16 güvenli alan uyumlu) · Tüm metinler CAPTIONS_TR.md dosyasında.</p>
  <div class="grid">${galleryCards.join('\n')}</div>
</body>
</html>`;

fs.writeFileSync(path.join(OUT_DIR, 'GALLERY_PREVIEW.html'), galleryHTML, 'utf8');
console.log('DONE:', items.length, 'carousels +', items.length, 'stories generated in', OUT_DIR);
