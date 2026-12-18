---
name: ux-writing
description: >-
  Guides clear, concise, action-oriented microcopy for headings, buttons, empty
  states, and error messages in both Turkish and English. Use this skill
  whenever adding or editing user-facing UI text, labels, toasts, placeholders,
  or I18N entries in this project.
---

# UX Writing Guidelines

Write short, clear, action-oriented copy tailored to youth basketball coaches, athletes, and parents. Keep both **Turkish (`tr`)** and **English (`en`)** natural—never produce stiff literal translations.

## 1. Headings & Labels
- Keep headings brief and scannable (typically **2–5 words**); lead with what the user can do or see.
- Use consistent terminology across the app (e.g., TR: *Dril*, *Antrenman Atölyesi*, *Sahada Başlat*, *Programlarım*, *Solo Rutin*; EN: *Drill*, *Practice Lab*, *Start on Court*, *My Plans*, *Solo Routine*).
- Avoid redundant filler words, excessive punctuation (`!!!`), or ALL CAPS outside tiny uppercase badges.

## 2. Buttons & Calls to Action
- Start buttons with a **specific verb** describing the exact outcome (**1–3 words**).
  - Prefer: *Sahada Başlat*, *Planı Kaydet*, *Filtreyi Temizle*, *Tekrar Dene* / *Start on Court*, *Save Plan*, *Clear Filters*, *Try Again*.
  - Avoid vague labels: *Tamam*, *Gönder*, *Devam*, *OK*, *Submit* when a clearer verb fits.
- Make sure labels fit comfortably without wrapping or clipping on narrow `375px` mobile screens in both TR and EN.

## 3. Empty States
When a list, search, filter, or saved section has no items:
1. State plainly why it is empty (1 short line).
2. Give **one** helpful next action (e.g., *Filtreyi Temizle*, *İlk Planını Kur*, *Dril Ekle*).
- Keep the tone encouraging and practical, never blaming the user.

## 4. Error Messages (One Actionable Sentence)
- Whenever something fails, write **one clear sentence** that states **both** (a) what happened and (b) what the user should do next.
  - Good (TR): *Veriler yüklenemedi; bağlantını kontrol edip Tekrar Dene'ye dokun.*
  - Good (EN): *Couldn't load the library; check your connection and tap Try Again.*
  - Avoid: *Hata 500: Fetch failed / JSON parse exception.*
- Keep error toasts and inline messages calm, specific, and immediately actionable (never expose raw stack traces, HTTP codes, or database errors).

## 5. Zero Technical Jargon
- Replace developer terms with plain everyday language:
  - `localStorage` → *bu cihazda / on this device*
  - `JSON` / `payload` / `API` / `fetch` → *veriler / data* or *bağlantı / connection*
  - `RLS` / `auth token` / `session expired` → *oturumun sona erdi, tekrar giriş yap / your session ended, please sign in again*
  - `sync` (when unclear) → *buluta kaydet / save to the cloud*
  - `debounce` / `cache` / `Service Worker` → *çevrimdışı kullanım / offline access*
- Always add new or updated user-facing strings to both `I18N.tr` and `I18N.en` (or clean `state.lang === 'tr'` pairs where `I18N` is not used) and keep lengths balanced across both languages.
