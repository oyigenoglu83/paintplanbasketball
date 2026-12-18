---
name: security-hardening
description: >-
  Applies OWASP security standards when working on user-input forms,
  authentication, database queries, RLS policies, or external API integrations.
  Use this skill to prevent XSS, SQL/NoSQL injection, client-side secret leaks,
  and broken access control.
---

# Security Hardening (OWASP Standards)

Apply these safeguards whenever editing forms, user-supplied rendering, authentication, Supabase queries/schemas, or external API calls.

## 1. Prevent XSS (Cross-Site Scripting)
- Prefer `textContent` and `setAttribute` over `innerHTML` whenever inserting user-supplied or external data (names, clubs, emails, plan titles, notes, custom drills, athletes, error messages).
- When building HTML templates with `innerHTML`, escape **every** interpolated dynamic value with the project's `escHTML()` helper—including inside HTML attributes (always quote attributes).
- Never pass untrusted input into `eval()`, `new Function()`, `javascript:` URLs, or inline event-handler attributes (`onclick="..."`).
- Validate URLs (allow only `http:`, `https:`, or safe relative paths) before assigning to `href` or `src`.

## 2. Prevent SQL / NoSQL Injection
- Always use parameterized queries / the Supabase JS query builder (`.eq()`, `.in()`, `.select()`, `.upsert()`) instead of concatenating user input into raw SQL or filter strings (avoid raw `.or(\`...\${input}...\`)` or dynamic `EXECUTE` without `format(..., %L)`).
- In Postgres RPCs/functions (`supabase/schema.sql`), bind typed parameters, set `search_path = public` on `security definer` functions, and avoid dynamic SQL string building.
- Validate and normalize client inputs (type, length, required fields, allowed enum values) before sending or saving.

## 3. Never Leak Secrets to the Client
- Only **public** keys (`url` and `publishableKey` / legacy `anon` key) belong in client-side files such as `supabase-config.js` or `index.html`.
- **Never** place `sb_secret_...`, `service_role`, database passwords, webhook secrets, or private API keys in frontend code, `localStorage`, URLs, or version-controlled files. Keep them strictly in server-side environment variables or Edge Functions.
- Preserve runtime guards in `index.html` that refuse to initialize Supabase if a key starts with `sb_secret_` or contains `service_role`.
- If a secret is accidentally pasted or committed, treat it as compromised and instruct the user to rotate it immediately (do not echo the secret back).

## 4. Enforce Authorization on the Server
- Never trust client-side state (`state.isPro`, `state.account`, hidden buttons, or `localStorage`) for security decisions.
- Enable **Row Level Security (RLS)** on every user-owned Supabase table (`profiles`, `coach_plans`, `coach_workspace`, and any new table) and scope policies strictly with `auth.uid()`.
- Protect privileged columns (such as `profiles.is_pro`, roles, or billing status) with RLS `with check` and/or `BEFORE UPDATE` triggers so only `service_role` / backend webhooks can modify them.
- Keep authentication redirects restricted to explicitly allowlisted `Redirect URLs` in Supabase Auth settings.

## 5. Safe Caching & External APIs
- In `sw.js`, **never** cache authenticated endpoints or `*.supabase.co` requests (Auth, REST, Realtime, Storage).
- Use HTTPS for all external APIs and CDNs; handle errors cleanly without exposing raw stack traces or sensitive tokens in UI toasts or logs.
- Before finishing any security-sensitive edit, run a quick scan confirming zero secret keys (`sb_secret_`, `service_role`) appear in workspace files and verify RLS/escaping on every changed path.
