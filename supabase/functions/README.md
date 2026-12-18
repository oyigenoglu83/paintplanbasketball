# Stripe Billing Edge Functions (İskelet — `T-003`)

Bu klasör, **PCI-DSS uyumlu** Stripe Hosted Checkout ve imza doğrulamalı Webhook işleyicilerinin Supabase Edge Function iskeletlerini içerir.

> **Güvenlik Kuralı:** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` ve `SUPABASE_SERVICE_ROLE_KEY` **asla** frontend dosyalarına (`index.html`, `supabase-config.js`) veya Git deposuna yazılmaz. `profiles.is_pro` sütunu yalnızca imza doğrulamalı webhook tarafından `service_role` ile güncellenir.

## Kurulum & Yayın Komutları (Supabase CLI ile)

```bash
supabase login
supabase link --project-ref noavvqmbqdizjplcfrqy

supabase secrets set \
  STRIPE_SECRET_KEY=sk_live_... \
  STRIPE_WEBHOOK_SECRET=whsec_... \
  STRIPE_PRICE_PRO_MONTHLY=price_... \
  STRIPE_PRICE_PRO_ANNUAL=price_... \
  APP_BASE_URL=https://paintplanbasketball.com

supabase functions deploy create-checkout-session
supabase functions deploy stripe-webhook --no-verify-jwt
```

## Stripe Dashboard Webhook Ayarı
- **Endpoint URL:** `https://noavvqmbqdizjplcfrqy.supabase.co/functions/v1/stripe-webhook`
- **Dinlenecek olaylar:**
  - `checkout.session.completed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
