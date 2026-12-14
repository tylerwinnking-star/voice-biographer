# Voice Biographer

A warm AI interviewer calls a parent once a week for 10 minutes and turns each call into a private family podcast, a written chapter, and an optional printed book. See `brain/reference/` for the product and stack.

## Setup

1. `npm install`
2. `cp .env.example .env.local` and fill in the keys.
3. **Supabase:** run `supabase/migrations/20261211000000_init.sql`. Either paste it into the SQL Editor, or run `npx supabase link` and then `npx supabase db push`. Under Auth → URL Configuration, add `http://localhost:3000/auth/callback` (and your production URL) to the allowed redirect URLs.
4. **Stripe:** create three prices: $25 one-time (3-call pack), $23/month recurring (Monthly) and $219 one-time (One-Year Pass). Put their IDs in `.env.local` (`STRIPE_PRICE_CALLS_3`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_GIFT_ANNUAL`). Add a webhook endpoint at `/api/stripe/webhook` for the events `checkout.session.completed`, `customer.subscription.updated`, and `customer.subscription.deleted`. Locally, run `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
5. `npm run dev`

## Calls (Vapi)

1. Run `supabase/migrations/20261211000002_story_memory.sql`.
2. Fill in the `VAPI_*` keys. Set `NEXT_PUBLIC_APP_URL` to a public URL, so Vapi can reach `/api/vapi/webhook`. Locally, use a tunnel such as `npx cloudflared tunnel --url http://localhost:3000`.
3. Sign in, add a storyteller on `/onboarding`, then use **Test Call Now** on `/dashboard`.
4. Weekly calls: run `/api/cron/run-scheduled-calls` every 15 minutes with `Authorization: Bearer $CRON_SECRET`.

## Flow

Landing page → `/checkout?plan=monthly|gift_annual` → `/login` (magic link) if not signed in → Stripe Checkout → `/onboarding`.
The webhook updates `users.subscription_status`, and `/onboarding` waits until the payment is confirmed.
