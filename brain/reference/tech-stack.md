# Tech Stack

| Layer | Choice | Use |
|---|---|---|
| App framework | **Next.js 16** (App Router, TypeScript, Tailwind CSS) | Web app, dashboard, API routes |
| Backend | **Supabase** | Auth (magic link), Postgres, pgvector for story memory |
| Payments | **Stripe** | $25 3-call pack, $23/mo subscriptions, $149 One-Year Pass. Only the 3-call pack limits calls (`users.calls_remaining`); other plans aren't enforced yet |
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
- `src/lib/voice/vapi-assistant.json` holds the model, voice, turn-taking, denoising and background sound. Currently OpenAI
  `gpt-realtime-2` speech-to-speech with the `marin` voice (Vapi allows only alloy/echo/shimmer/marin/cedar with realtime).
- `src/lib/voice/vapi.ts` sends it as `assistantOverrides` on every call (model included, with the per-call prompt); nothing
  is inherited from the dashboard. Push the same file to the saved assistant with
  `node --env-file=.env.local scripts/sync-vapi-assistant.mjs` (`--dry-run` to preview).
- Vapi's API has no `backchannelingEnabled` / `backgroundDenoisingEnabled` any more; replacements are
  `stopSpeakingPlan.acknowledgementPhrases` and `backgroundSpeechDenoisingPlan`. Realtime assistants don't play `office` background sound.

- Intro beat (test, off by default): `ITV_INTRO_V2=true` swaps in `src/lib/prompts-intro.ts` greetings and an
  OPENING THE CALL section (persona "Ellie", says it's an AI, who asked, recorded for the family) for weekly and demo calls.

## Homepage sample call
- `scripts/generate-sample-call.mjs` renders `public/media/sample-call.mp3` and `src/components/sample-call-segments.json`
  (transcript timings) with ElevenLabs `eleven_v3` (ELEVENLABS_API_KEY) or OpenAI `gpt-4o-mini-tts` (OPENAI_API_KEY),
  then assembles it with ffmpeg: overlapping turns, phone EQ on the parent, room tone.

## ElevenLabs (connected 2026-12-13)
- `ELEVENLABS_API_KEY` in `.env.local` and Vercel (Production + Preview, Secret). Starter plan.
- Vapi credential "ElevenLabs" (provider `11labs`) holds the same key, so Vapi assistants can use library voices.
- A/B test: live assistant `aecc15c1-…` = OpenAI `gpt-realtime-2` + `marin` (what the site uses);
  test assistant `f701c206-03af-4c29-8166-e045220e86ea` = `gpt-4o` + ElevenLabs `eleven_flash_v2_5`, Jessica
  (`cgSgspJ2msm6clMCkdW9`), config in `src/lib/voice/vapi-assistant-elevenlabs.json`. To switch the site, copy that
  config into `vapi-assistant.json` and run the sync script. Backup of the realtime assistant:
  `scripts/vapi-backups/assistant-marin-realtime-2026-12-13.json`.
- Homepage sample: ElevenLabs `eleven_v3`, Jessica `cgSgspJ2msm6clMCkdW9` (biographer) + "Mark - Senior American male"
  `JC5CBXLZbkEMt52L9Raa` (Ray). Script: `scripts/sample-call-test/script.json`.
