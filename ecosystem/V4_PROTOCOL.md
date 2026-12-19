# PaintPlan Basketball — Otonom Ajan Ekosistemi (V4 Runbook)

Bu belge, V4 Orkestrasyon protokolünün **güncel modüler PaintPlan Basketball** projesine (`index.html` + `data/*.json` + PWA + Supabase) uyarlanmış çalışma kılavuzudur.

## 1. Gerçek SSOT ve Envanter
- **Ana giriş:** `index.html` *(eski `index .html` dosyası `archive/index_legacy_2026-12-14.html` altına arşivlendi; `paintplan_basketball_MASTER_12.html` çalışma alanında mevcut değildir).*
- **Doğrulanmış Envanter (`ecosystem/SSOT.json`):**
  - **1.000 Antrenör Çalışması:** `672` Dril + `120` Oyun + `208` Atletik Performans
  - **100 Bireysel/Solo Çalışma** (+ `9` hazır solo rutin)
  - **37 Hazır Şablon** (`tpl-*`)
  - **792 Saha Diyagramı** (`data/diagrams.json`)
  - **Yasaklı eski rakam:** `612` (hiçbir kod, metin veya lansman içeriğinde kullanılmaz).

## 2. Yayınlanmış Yetkinlik Kartları (Gate-1)
- `.agents/skills/skill-ltad-pedagogy/SKILL.md`
- `.agents/skills/skill-court-svg/SKILL.md`
- `.agents/skills/skill-supabase-stripe-security/SKILL.md`
- `.agents/skills/skill-youth-kvkk-compliance/SKILL.md`
- `.agents/skills/skill-social-12point-audit/SKILL.md`
*(Mevcut teknik becerilerle birlikte: `frontend-ui`, `systematic-debugging`, `verification-gate`, `context-efficiency`, `code-simplification`, `security-hardening`, `performance-optimization`, `automated-testing`, `accessibility-standards`, `ux-writing`, `paintplan-10-agent-audit`.)*

## 3. Yapısal Haberleşme Zarfları
Ajanlar arası tüm geçişlerde yalnızca aşağıdaki 5 zarf kullanılır:
- `[TIME_TICK]` — 30 dk periyot / faz durumu ve kalan iş özeti.
- `[TASK_DISPATCH]` — Görev ID, sahip birim, kabul kriteri ve bağlı `SKILL.md`.
- `[ARTIFACT_SUBMIT]` — Üretilen dosya yolları ve doğrulama çıktısı.
- `[AUDIT_VERDICT]` — `PASS` / `REJECT` (aynı görev 2 kez `REJECT` alırsa üretim durur, Katman 0A müdahale eder).
- `[TOPOLOGY_CHANGE]` — `SPAWN_AGENT` / `DECOMMISSION_AGENT` kararı.

## 4. 300 Dakikalık Döngü Fazları (V4 Durumu)
| Faz | Zaman | Amaç | Durum |
|---|---|---|---|
| Faz 0 | T+00:00–00:10 | Başlatma & SSOT doğrulama (Gate-0) | **PASS** |
| Faz 1 | T+00:10–01:30 | Dalga 1 paralel görevler (`T-001`..`T-004`) | **COMPLETED_WAVE_1** |
| Faz 2 | T+01:30–01:45 | Ara Checkpoint (`TIME_TICK`, `BLK-001` kapatma) | **PASS** |
| Faz 3 | T+01:45–03:30 | Dalga 2 bağımlı entegrasyonlar (`T-005`..`T-007`: `src/` TS modülleri & `tests/`) | **COMPLETED_WAVE_2** |
| Faz 4 | T+03:30–04:30 | Çift Kilitli QA + Hukuk Denetimi (`T-008`: `ecosystem/FAZ4_AUDIT_REPORT.md`) | **PASS** |
| Faz 5 | T+04:30–04:55 | Konsolidasyon, dokümantasyon & `README.md` güncelleme (`T-009`) | **PASS** |
| Faz 6 | T+04:55–05:00 | `GRACEFUL_DRAIN` ve yeni devir (`ecosystem/HANDOFF_V4.md`) | **COMPLETED** |

> **Ortam Notu:** Antigravity gizli Gemini token kotasını/burn-rate değerini doğrudan okuyamaz. 30 dakikalık nabız için isteğe bağlı zamanlayıcı (`/schedule`) veya uzun soluklu görevler için `/goal` kullanılabilir.
