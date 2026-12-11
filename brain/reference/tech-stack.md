# Tech Stack

| Layer | Choice | Use |
|---|---|---|
| App framework | **Next.js 16** (App Router, TypeScript, Tailwind CSS) | Web app, dashboard, API routes |
| Backend | **Supabase** | Auth (magic link), Postgres, pgvector for story memory |
| Payments | **Stripe** | $29/mo subscriptions and $129/yr gift passes (wired up, but not enforced yet) |
| Voice calls | **Vapi** with a Twilio number (Retell AI can be swapped in) | Outbound weekly phone calls by the AI interviewer |
| Call summaries | **Anthropic Claude** (`claude-opus-5-5`) | Summary and follow-up threads after each call |
| Embeddings | **OpenAI** `text-embedding-3-small` (1536 dims) | Finding relevant past stories |
| Email | **Resend** | Transactional email and new-chapter notifications (not built yet) |
| Hosting | **Vercel** | Deploys, hosting, cron |

## Endpoints
| Route | Purpose | Auth |
|---|---|---|
| `GET /checkout?plan=monthly\|gift_annual` | Start Stripe Checkout | Signed-in user |
| `POST /api/stripe/webhook` | Sync subscription status | Stripe signature |
| `POST /api/calls/trigger` `{ parentId }` | Place a call now ("Test Call Now") | Signed-in user who owns the parent |
| `GET\|POST /api/cron/run-scheduled-calls` | Weekly scheduler; run every 15 min | `Authorization: Bearer $CRON_SECRET` |
| `POST /api/vapi/webhook` | Vapi `status-update` and `end-of-call-report` | `x-vapi-secret: $VAPI_WEBHOOK_SECRET` |

## Call flow
1. `triggerCall` (`src/lib/calls.ts`) inserts a `calls` row with status `scheduled`.
2. It builds the Story Memory Brief (`src/lib/memory.ts`).
3. It places the call through the `VoiceProvider` (`src/lib/voice/`), which sets the status to `in_progress`.
4. On the Vapi end-of-call report, the webhook saves the status, transcript and recording.
5. After responding, it runs Claude for the summary and follow-ups, and OpenAI for the embedding. The next call's brief uses both.

## Env vars
- **Supabase:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
- **Stripe:** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_GIFT_ANNUAL`
- **Voice:** `VOICE_PROVIDER` (`vapi`), `VAPI_API_KEY`, `VAPI_PHONE_NUMBER_ID`, `VAPI_ASSISTANT_ID`, `VAPI_WEBHOOK_SECRET`, `RETELL_API_KEY` (unused for now)
- **AI (optional; each step is skipped if its key is missing):** `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`
- **Scheduler:** `CRON_SECRET`
- **App:** `NEXT_PUBLIC_APP_URL`. Must be a public URL for Vapi webhooks, so use a tunnel when working locally.

## Vapi voice settings (single source of truth)
- `src/lib/voice/vapi-assistant.json`: voice (ElevenLabs `eleven_turbo_v2_5`, voice "Sarah" `EXAVITQu4vr4xnSDxMaL`, Vapi "Elliot" fallback),
  patient turn-taking (`startSpeakingPlan` with LiveKit endpointing), fast yield (`stopSpeakingPlan`), Krisp denoising, background sound.
- Sent as per-call `assistantOverrides` on every call, and pushed to the saved assistant with
  `node --env-file=.env.local scripts/sync-vapi-assistant.mjs` (add `--dry-run` to preview).
- Vapi's API no longer has `backchannelingEnabled` or `backgroundDenoisingEnabled`; the replacements are
  `stopSpeakingPlan.acknowledgementPhrases` (caller "mm-hmm"s don't interrupt) and `backgroundSpeechDenoisingPlan`.
