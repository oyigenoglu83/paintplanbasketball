const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(__dirname, 'instagram-pack-02');
const CAR_DIR = path.join(OUT_DIR, 'carousel');
const STO_DIR = path.join(OUT_DIR, 'stories');
const REEL_DIR = path.join(OUT_DIR, 'reels-covers');
const TMP_DIR = path.join(OUT_DIR, '_html');

[OUT_DIR, CAR_DIR, STO_DIR, REEL_DIR, TMP_DIR].forEach(d => fs.mkdirSync(d, { recursive: true }));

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
  'wu-10': '8 dakikada tüm vücut dinamik ısınma',
  'bh-12': 'Baskı altında top kaybetmeden çıkış',
  'pa-14': 'Savunmayı tek pasla ters tarafa yık',
  'sh-12': '5 nokta yakala-at şut ritmi',
  'cut-10': 'V-Cut ile boşa çık, arka kapıdan vur',
  'off-12': 'Drive & Kick ile boş şutu yarat',
  'def-10': '3 dripling sınırında kontrollü kapatma',
  'reb-14': '3v3 tek ribaund savaşı: kim kapatır?',
  'tr-8': 'U10 tam saha koşu & bitiriş kulvarları',
  'fw-12': 'Jab-step ile savunmayı dondur, geç',
  'ath-14': 'Reaksiyon hızı + güvenli tek ayak iniş',
  'ssg-12': 'Kazanan kalır 3v3 savunma odaklı oyun',
  'gm-3': 'Çocukların enerjisini patlatan ısınma oyunu',
  'gm-4': '8 dakikada dikkat ve yön değiştirme avı',
  'solo-h-6-shot': 'Evde sırtüstü doğru şut bileği çalışması'
};

const REEL_OPENERS = {
  'wu-10': 'İlk 3 sn: "Isınmada oyuncuları hala sıraya mı diziyorsun?" → çizgiden çizgiye ritim.',
  'bh-12': 'İlk 3 sn: "Tam saha baskıda top kaybeden takımın 1 eksiği" → geri çekilme driplingi.',
  'pa-14': 'İlk 3 sn: "U16 hücumunu açan 2 pas tipi" → tek el push ve skip pas.',
  'sh-12': 'İlk 3 sn: "Şut yüzdesini artıran top gelmeden önce yapılan hamle" → ayaklar hazır.',
  'cut-10': 'İlk 3 sn: "Topsuz oyuncun hala sabit mi bekliyor?" → V-Cut + arka kapı.',
  'off-12': 'İlk 3 sn: "3v3 maçta boş şut üretmenin en sade kuralı" → içeri gir, dışarı çıkar.',
  'def-10': 'İlk 3 sn: "1v1 savunmada dengesini kaybeden oyuncu için 3 adımlık düzeltme."',
  'reb-14': 'İlk 3 sn: "Ribaunt uzunluk değil, temas zamanlamasıdır" → 3v3 box-out yarışı.',
  'tr-8': 'İlk 3 sn: "8-10 yaşta tam saha karmaşasını bitiren 3 koridor kuralı."',
  'fw-12': 'İlk 3 sn: "Tek dripling bile vurmadan savunmayı geçen ayak hareketi" → jab-step.',
  'ath-14': 'İlk 3 sn: "Çabukluk sadece hız değil, doğru anda durabilmektir."',
  'ssg-12': 'İlk 3 sn: "Antrenman temposunu 2 katına çıkaran 3v3 kazanan kalır formatı."',
  'gm-3': 'İlk 3 sn: "Spor okulunda herkesin aynı anda koştuğu don-çöz oyunu."',
  'gm-4': 'İlk 3 sn: "8 dakikada dikkati toplayan renkli huni hazine avı."',
  'solo-h-6-shot': 'İlk 3 sn: "Potasız evde doğru şut bileği nasıl oturur?" → sırtüstü bırakış.'
};

const selectedIds = [
  { src: 'drill', id: 'wu-10' },
  { src: 'drill', id: 'bh-12' },
  { src: 'drill', id: 'pa-14' },
  { src: 'drill', id: 'sh-12' },
  { src: 'drill', id: 'cut-10' },
  { src: 'drill', id: 'off-12' },
  { src: 'drill', id: 'def-10' },
  { src: 'drill', id: 'reb-14' },
  { src: 'drill', id: 'tr-8' },
  { src: 'drill', id: 'fw-12' },
  { src: 'drill', id: 'ath-14' },
  { src: 'drill', id: 'ssg-12' },
  { src: 'game', id: 'gm-3' },
  { src: 'game', id: 'gm-4' },
  { src: 'solo', id: 'solo-h-6-shot' }
];

const items = selectedIds.map((ref, idx) => {
  const pool = ref.src === 'drill' ? drills : ref.src === 'game' ? games : solo;
  const item = pool.find(x => x.id === ref.id);
  if (!item) return null;
  const diag = item.diagram || diagrams[item.diagramId || item.id] || {};
  return { index: idx + 16, packNo: idx + 1, srcType: ref.src, item, diag };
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
  .hook { font-size: 22px; font-weight: 700; color: ${accent}; letter-spacing: 0.01em; margin-bottom: 8px; }
  h1 { font-size: 46px; font-weight: 800; line-height: 1.08; color: #FFFFFF; letter-spacing: -0.02em; }
  .diagram-box {
    margin-top: 24px; background: #0B1220; border: 1px solid rgba(203,213,225,0.2);
    border-radius: 16px; padding: 18px;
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
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 22px; }
  .info-col { border-top: 3px solid ${accent}; padding-top: 14px; }
  .info-col.alt { border-top-color: #14B8A6; }
  .info-title {
    font-size: 15px; font-weight: 800; letter-spacing: 0.06em;
    color: #94A3B8; text-transform: uppercase; margin-bottom: 8px;
  }
  .info-text { font-size: 19px; line-height: 1.44; color: #E2E8F0; }
  .prog-line {
    margin-top: 16px; padding: 12px 18px;
    background: rgba(255,255,255,0.05); border-left: 4px solid #EA580C;
    font-size: 17px; line-height: 1.4; color: #F1F5F9;
  }
  .prog-line strong { color: #FDBA74; }
  .footer {
    margin-top: 22px; display: flex; justify-content: space-between; align-items: center;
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
  .hook { font-size: 28px; font-weight: 700; color: ${accent}; margin-bottom: 12px; }
  h1 { font-size: 56px; font-weight: 800; line-height: 1.08; color: #FFFFFF; letter-spacing: -0.02em; margin-bottom: 34px; }
  .diagram-box {
    background: #0B1220; border: 2px solid rgba(203,213,225,0.24);
    border-radius: 20px; padding: 22px; margin-bottom: 34px;
  }
  .cue-block { border-left: 5px solid ${accent}; padding: 14px 0 14px 24px; margin-bottom: 40px; }
  .cue-label {
    font-size: 18px; font-weight: 800; color: #94A3B8;
    letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px;
  }
  .cue-text { font-size: 26px; line-height: 1.4; color: #F1F5F9; }
  .sticker-zone {
    margin-top: auto; border: 2px dashed rgba(248,250,252,0.3);
    border-radius: 18px; padding: 26px 28px; text-align: center;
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

function buildReelsCoverHTML(entry) {
  const { index, srcType, item, diag } = entry;
  const ageStr = (item.age || (item.ages && item.ages[0]) || '6-16').replace('-', '–') + ' YAŞ';
  const catStr = srcType === 'solo' ? 'SOLO ÇALIŞMA' : (CAT_LABELS[item.cat] || 'DRİL');
  const hook = HOOKS[item.id] || trimText(item.title.tr, 40);
  const accent = srcType === 'solo' ? '#14B8A6' : srcType === 'game' ? '#14B8A6' : '#EA580C';

  // Reels cover 1080×1920 with ALL critical content inside the center 1080×1080 / 3:4 profile grid crop (y: 260..1660)
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: #090F1D; color: #F8FAFC;
    font-family: 'Segoe UI', 'Plus Jakarta Sans', system-ui, sans-serif;
    display: flex; align-items: center; justify-content: center;
    background-image:
      radial-gradient(circle at 50% 18%, rgba(234,88,12,0.30), transparent 44%),
      radial-gradient(circle at 50% 84%, rgba(20,184,166,0.24), transparent 44%);
    position: relative;
  }
  .court-watermark {
    position: absolute; inset: 0; opacity: 0.06;
    background-image: linear-gradient(to right, #CBD5E1 2px, transparent 2px),
                      linear-gradient(to bottom, #CBD5E1 2px, transparent 2px);
    background-size: 90px 90px;
  }
  .safe-frame {
    position: relative; z-index: 2;
    width: 940px; height: 1240px;
    display: flex; flex-direction: column; justify-content: space-between;
    align-items: center; text-align: center;
    padding: 36px 24px;
  }
  .reel-badge {
    display: inline-flex; align-items: center; gap: 14px;
    padding: 14px 28px; border-radius: 999px;
    background: ${accent}; color: #FFFFFF;
    font-size: 26px; font-weight: 900; letter-spacing: 0.08em;
    box-shadow: 0 12px 36px rgba(0,0,0,0.45);
  }
  .play-tri {
    width: 0; height: 0;
    border-top: 11px solid transparent;
    border-bottom: 11px solid transparent;
    border-left: 18px solid #FFFFFF;
  }
  .title-wrap { margin-top: 14px; }
  .eyebrow {
    font-size: 28px; font-weight: 800; color: #FDBA74;
    letter-spacing: 0.04em; margin-bottom: 14px;
  }
  h1 {
    font-size: 74px; font-weight: 900; line-height: 1.04;
    color: #FFFFFF; letter-spacing: -0.025em;
    text-shadow: 0 6px 24px rgba(0,0,0,0.5);
  }
  .sub-hook {
    margin-top: 18px; font-size: 32px; font-weight: 700;
    color: #CBD5E1; line-height: 1.25;
  }
  .diagram-card {
    width: 100%; margin: 22px 0;
    background: #0F172A;
    border: 3px solid rgba(248,250,252,0.22);
    border-radius: 26px;
    padding: 20px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.55);
  }
  .bottom-meta {
    display: flex; align-items: center; justify-content: center; gap: 22px;
    font-size: 26px; font-weight: 800; color: #F8FAFC;
    letter-spacing: 0.04em;
  }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: ${accent}; }
  .brand-line {
    font-size: 22px; font-weight: 800; color: #94A3B8; letter-spacing: 0.06em;
    margin-top: 12px;
  }
  .brand-line span { color: #EA580C; }
</style>
</head>
<body>
  <div class="court-watermark"></div>
  <div class="safe-frame">
    <div>
      <div class="reel-badge"><span class="play-tri"></span> ${esc(catStr)} · ${esc(ageStr)}</div>
    </div>

    <div class="title-wrap">
      <div class="eyebrow">REELS #${String(index).padStart(2, '0')} · ${esc(item.duration)} DAKİKA</div>
      <h1>${esc(trimText(item.title.tr, 46))}</h1>
      <div class="sub-hook">${esc(hook)}</div>
    </div>

    <div class="diagram-card">
      ${renderDiagramSVG(diag, item.court)}
    </div>

    <div>
      <div class="bottom-meta">
        <span>KAYDET</span>
        <span class="dot"></span>
        <span>İDMANDA DENE</span>
        <span class="dot"></span>
        <span>PAYLAŞ</span>
      </div>
      <div class="brand-line">PAINTPLAN <span>BASKETBALL</span> · paintplanbasketball.com</div>
    </div>
  </div>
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
captions.push(`# PaintPlan Basketball — Instagram İkinci 15 Paylaşım Paketi + Reels Kapakları (TR)\n`);
captions.push(`> **Doğrulanmış Envanter (SSOT):** **1.168 Antrenör Çalışması** (772 dril + 120 oyun + 276 atletik) + **100 Solo Çalışma** (9 hazır rutin) + **37 Hazır Şablon** + **892 Saha Diyagramı**\n`);
captions.push(`> **2026 Format Standardı:** Carousel \`1080×1350 (4:5)\` · Hikaye \`1080×1920 (9:16)\` (üst 270px / alt 290px güvenli alan) · Reels Kapağı \`1080×1920 (9:16)\` (tüm başlık & diyagram 3:4 profil kırpması merkezinde)\n`);

const galleryCards = [];

for (const entry of items) {
  const slug = `${String(entry.index).padStart(2, '0')}_${entry.item.id}`;
  const carHtml = path.join(TMP_DIR, `${slug}_car.html`);
  const carPng = path.join(CAR_DIR, `${slug}_4x5.png`);
  const stoHtml = path.join(TMP_DIR, `${slug}_sto.html`);
  const stoPng = path.join(STO_DIR, `${slug}_9x16.png`);
  const reelHtml = path.join(TMP_DIR, `${slug}_reel.html`);
  const reelPng = path.join(REEL_DIR, `${slug}_cover.png`);

  fs.writeFileSync(carHtml, buildCarouselHTML(entry), 'utf8');
  fs.writeFileSync(stoHtml, buildStoryHTML(entry), 'utf8');
  fs.writeFileSync(reelHtml, buildReelsCoverHTML(entry), 'utf8');

  renderPNG(carHtml, carPng, 1080, 1350);
  renderPNG(stoHtml, stoPng, 1080, 1920);
  renderPNG(reelHtml, reelPng, 1080, 1920);

  const hook = HOOKS[entry.item.id] || entry.item.title.tr;
  const reelIdea = REEL_OPENERS[entry.item.id] || `İlk 3 sn: ${hook}.`;
  const ageStr = (entry.item.age || (entry.item.ages && entry.item.ages[0]) || '6-16').replace('-', '–');
  const outcome = entry.item.outcomes?.tr || '';
  const equip = entry.item.equip?.tr || 'Basketbol topu';

  captions.push(`## ${String(entry.index).padStart(2, '0')}. ${entry.item.title.tr} (\`${entry.item.id}\`)`);
  captions.push(`- **Görseller:** \`carousel/${slug}_4x5.png\` | \`stories/${slug}_9x16.png\` | \`reels-covers/${slug}_cover.png\``);
  captions.push(`- **Kanca:** ${hook}`);
  captions.push(`- **Reels İlk 3 Saniye Fikri:** ${reelIdea}`);
  captions.push(`- **Paylaşım Metni:**\n`);
  captions.push(`${hook}. ${ageStr} yaş grubu için ${entry.item.duration} dakikada uygulanabilen **${entry.item.title.tr}** çalışmasıyla antrenman temposunu düşürmeden sahada net gelişim alabilirsin.\n`);
  captions.push(`Gerekli ekipman: ${equip}. Hedef kazanım: ${outcome}\n`);
  captions.push(`Kaydet, idmanda dene veya yardımcı antrenörüne gönder. 1.168 çalışmanın tamamı ve 892 temiz saha diyagramı biyografideki paintplanbasketball.com bağlantısında.\n`);
  captions.push(`#basketbol #basketbolantrenmanı #altyapıbasketbol #basketbolkoçu #paintplanbasketball`);
  captions.push(`- **Alt Metni:** Koyu lacivert ve turuncu PaintPlan Basketball saha diyagramı kartı; ${ageStr} yaş grubu için ${entry.item.title.tr} çalışmasının kurulumu, koç ipucu ve Reels kapak tasarımı.\n`);

  galleryCards.push(`<div class="card">
    <div class="meta"><strong>#${String(entry.index).padStart(2, '0')}</strong> · ${esc(entry.item.title.tr)} (${esc(ageStr)} yaş)</div>
    <div class="triplet">
      <div><span>Carousel 4:5</span><img src="carousel/${slug}_4x5.png" alt="${esc(entry.item.title.tr)} Carousel"></div>
      <div><span>Hikaye 9:16</span><img src="stories/${slug}_9x16.png" alt="${esc(entry.item.title.tr)} Story"></div>
      <div><span>Reels Kapağı</span><img src="reels-covers/${slug}_cover.png" alt="${esc(entry.item.title.tr)} Reels Cover"></div>
    </div>
  </div>`);

  console.log(`Generated Pack 02: ${slug}`);
}

fs.writeFileSync(path.join(OUT_DIR, 'CAPTIONS_TR.md'), captions.join('\n'), 'utf8');

const galleryHTML = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>PaintPlan Basketball — Instagram İkinci 15 Paket + Reels Kapakları</title>
<style>
  body { margin: 0; padding: 36px; background: #0B1220; color: #F8FAFC; font-family: system-ui, sans-serif; }
  h1 { margin: 0 0 8px; font-size: 32px; }
  p { margin: 0 0 28px; color: #94A3B8; font-size: 16px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(620px, 1fr)); gap: 28px; }
  .card { background: #132036; padding: 18px; border-radius: 12px; border: 1px solid #243652; }
  .meta { margin-bottom: 12px; font-size: 16px; color: #E2E8F0; }
  .triplet { display: grid; grid-template-columns: 1.12fr 0.94fr 0.94fr; gap: 12px; align-items: start; }
  .triplet span { display: block; font-size: 12px; color: #94A3B8; margin-bottom: 6px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  img { width: 100%; height: auto; border-radius: 6px; display: block; }
</style>
</head>
<body>
  <h1>PaintPlan Basketball — Instagram İkinci 15 Paket (45 Görsel)</h1>
  <p>Sol: Carousel (1080×1350, 4:5) · Orta: Hikaye (1080×1920, 9:16 güvenli alan) · Sağ: Reels Kapağı (1080×1920, 3:4 profil kırpma uyumlu) · Metinler ve ilk 3 sn Reels fikirleri CAPTIONS_TR.md dosyasında.</p>
  <div class="grid">${galleryCards.join('\n')}</div>
</body>
</html>`;

fs.writeFileSync(path.join(OUT_DIR, 'GALLERY_PREVIEW.html'), galleryHTML, 'utf8');
console.log('DONE:', items.length, 'carousels +', items.length, 'stories +', items.length, 'reels covers generated in', OUT_DIR);
