---
name: skill-supabase-stripe-security
description: >-
  Enforces strict security and RLS rules for Supabase Auth/DB/RPCs and future
  Stripe billing integrations in PaintPlan Basketball. Use when touching
  supabase/schema.sql, supabase-config.js, auth/sync handlers, or billing flows.
---

# Supabase & Stripe Security Standards

## 1. Key Segregation (Zero Client Secrets)
- `supabase-config.js` may **only** contain `url` and `publishableKey` (or legacy `anon` key).
- **Never** place `sb_secret_...`, `service_role`, `sk_live_...`, `sk_test_...`, or Stripe `whsec_...` webhook secrets in `index.html`, JS, `localStorage`, URLs, or committed files.
- Keep the runtime guard in `getSupabasePublicConfig()` rejecting any key starting with `sb_secret_` or containing `service_role`.
- If a secret is ever pasted into chat or a file, treat it as compromised and rotate it immediately without echoing it back.

## 2. Supabase RLS & Privilege Guards
- Enable **Row Level Security (RLS)** on every table in `supabase/schema.sql` (`profiles`, `coach_plans`, `coach_workspace`, `drill_ratings`, `drill_reports`, and any future table).
- Protect privileged columns (`profiles.is_pro`, `profiles.is_admin`) with `insert` `with check` (`= false`) **and** `BEFORE UPDATE` triggers allowing changes only from `service_role` / SQL Editor.
- Never expose `voter_hash` / `reporter_hash` rows publicly; route anonymous writes and aggregate reads through validated `SECURITY DEFINER` RPCs with `set search_path = public`.
- Restrict admin monitoring RPCs (`get_monitoring_overview`, `update_drill_report_status`) using `public.is_admin_user()`.
- Keep `*.supabase.co` requests excluded from `sw.js` caching.

## 3. Stripe Billing (Future Production Gate)
- Follow **PCI-DSS** strictly: never collect or store raw card numbers in frontend code or Supabase tables.
- Create Checkout Sessions and Customer Portal sessions **only** on a trusted backend (e.g., Supabase Edge Functions) using server-side env vars.
- Update `profiles.is_pro` **only** from a signature-verified Stripe webhook (`stripe.webhooks.constructEvent`) running with `service_role` on the server—never trust client-side redirects or `state.isPro`.
