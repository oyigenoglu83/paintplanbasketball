---
name: youtube-web-drill-research-agents
description: >-
  "YouTube ve Tarayıcı Basketbol Drill Araştırması Ajanları" — 5 uzman ajanlı
  araştırma, özgünleştirme (sıfır intihal), LTAD pedagojik sıralama ve otomatik
  içerik genişletme akışı. Kullanıcı "YouTube ve Tarayıcı Basketbol Drill
  Araştırması Ajanları" yazdığında veya bu çalışmayı başlattığında bu akışı
  çalıştır.
---

# YouTube ve Tarayıcı Basketbol Drill Araştırması Ajanları

Bu skill, PaintPlan Basketball projesi için YouTube videolarından ve güvenilir basketbol/atletik web sayfalarından gerçek, ekipmanlı basketbol drilleri ve atletik performans hareketleri tarar; bunları **sıfır intihal (tamamen özgün isim, açıklama, ipucu ve saha diyagramı)** kuralıyla yeniden yazar ve **LTAD (6–16 yaş) pedagojik sıralamasına** göre projeye ekler.

## 1. 5 Uzman Ajan Ekibi (Her Ajan Ayrı Kaynağa Gider)

Bu akış başlatıldığında aşağıdaki 5 uzman ajanı paralel/aşama düzeninde görevlendir:

1. **Ajan 1 — YouTube Ekipmanlı Basketbol Dril Analisti (`research`)**
   - **Kaynaklar:** `youtube.com` (`Basketball Immersion`, `Coach Mac Basketball`, `Jr. NBA`, `ShotMechanics`, `ILoveBasketballTV` — 6–14 yaş için pro-only/yüksek riskli hareketler filtrelenir).
   - **Odak:** Gerçek saha uygulamalı, ekipmanlı (huni, çeviklik merdiveni, tenis topu, çift top, çember/panya) driller.
2. **Ajan 2 — Tarayıcı Yazılı Basketbol Dril Analisti (`research`)**
   - **Kaynaklar:** `fiba.basketball`, `wabc.fiba.com`, `usab.com`, `jr.nba.com`, `breakthroughbasketball.com`, `basketballforcoaches.com`, `fastmodelsports.com`, `coachesclipboard.net`.
   - **Odak:** Yazılı oyun/dril kütüphaneleri, adım adım rotasyonlar ve taktik diyagram yapıları.
3. **Ajan 3 — Gençlik Atletik Performans Analisti (`research`)**
   - **Kaynaklar:** `nsca.com`, `kidshealth.org`, `stack.com` ve güvenli YouTube gençlik çeviklik/denge kanalları.
   - **Odak:** 8–16 yaş LTAD uyumlu `saq`, `plyo`, `strength` (vücut ağırlığı / maks. 2–3 kg hafif sağlık topu; sıfır ağır halter/1RM) ve `mobility` hareketleri.
4. **Ajan 4 — Özgünleştirme, İntihal Kontrol & LTAD Pedagoji Editörü (`research` / ana orkestratör)**
   - **Sıfır İntihal Kuralı (ZORUNLU):**
     - Hiçbir kaynak başlığı, cümlesi veya metni kopyalanamaz.
     - Her yeni dril ve atletik hareket için **tamamen yeni ve özgün** Türkçe (`tr`) ve İngilizce (`en`) başlık, kurulum (`setup`), adım adım kural (`rules`), koçluk ipucu (`cues`), kolay/zor seviye (`prog`) ve saha diyagramı (`data/diagrams.json`) yazılır.
     - Dış kaynak adları, URL'ler, YouTube kanal isimleri veya filigranlar metinlere kesinlikle eklenmez.
     - Mevcut `data/drills.json` ve `data/athletic_workouts.json` kayıtlarıyla başlık/kavram çakışması (duplikasyon) kontrolü yapılır.
   - **LTAD Pedagojik Sıralama Kuralı (ZORUNLU):**
     - Yaş bantlarına göre dengeli dağıtım: `8-10` → `10-12` → `12-14` → `14-16`.
     - Kategori sırası: `warmup` → `athletic` → `footwork` → `ballhandling` → `passing` → `shooting` → `cutting` → `offense` → `defense` → `rebounding` → `transition` → `ssg`.
     - Atletik sütunları: `saq`, `plyo`, `strength`, `mobility` (her plyo/iniş hareketinde diz-ayak parmağı hizası ve dinlenme süresi zorunlu).
     - Her yeni drilde açık `Rotasyon:` / `Rotation:`, ekipman/huni açıklaması ve şut oku varsa net bitiriş türü (`turnike` / `şut` / `layup` / `jump shot`) yer alır.
5. **Ajan 5 — Entegrasyon, Doğrulama & Yayın Mühendisi (Ana Ajan)**
   - Her çalışmada dengeli ve kaliteli yeni içerik ekler (örn. 4–8 yeni basketbol drili + 2–4 yeni atletik hareket + eşleşen `data/diagrams.json` kayıtları).
   - `ecosystem/SSOT.json` ve ilgili test/sayım kontrollerini güncel tutar (`tests/ssot-data.test.mjs` uyumlu).
   - `sw.js` önbellek sürümünü artırır (`CACHE_NAME` ve `tailwind.min.css?v=XX`).
   - Zorunlu doğrulama kapısı: `npm run typecheck`, `npm test`, `npm run build` tamamı 0 hata ile geçmelidir.
   - Tüm testler geçtikten sonra gizli anahtar taraması yapıp `origin main` dalına push eder.

## 2. Çıktı Formatı

Her tur sonunda kullanıcıya kısa bir özet sunulur:
- Eklenen yeni basketbol drillerinin ID, yaş grubu, kategori ve özgün başlık listesi
- Eklenen yeni atletik hareketlerin ID, yaş grubu, sütun ve özgün başlık listesi
- İntihal/özgünlük kontrolü ve LTAD güvenlik onayı
- Test (`npm test`), `typecheck`, `build` sonucu ve gönderilen GitHub commit hash'i
