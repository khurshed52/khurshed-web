# AI Job Intelligence

Personalised vacancy discovery is publicly accessible by direct URL at `/uae-jobs`. It is intentionally absent from portfolio navigation, marked `noindex`, and excluded from the sitemap. It never creates sample vacancies, submits applications, or sends email.

## Architecture

- Public vacancy reads omit private tracking fields. Stored credentials, scheduler operations and provider secrets remain server-side.
- `JobRepository` isolates Redis persistence so PostgreSQL/Prisma can replace it later.
- Providers implement one discovery interface. Gemini uses Google Search grounding; Greenhouse, Lever and Ashby use their public job-board APIs.
- Provider payloads are treated as untrusted, sanitised, URL-validated and deterministically filtered before storage.
- Redis preserves vacancy history, source metadata, deduplication and match results across synchronisations.
- A Redis NX/expiry lock prevents overlapping runs. Provider failures are isolated and reported as partial results.
- Deterministic scoring enforces mandatory-stack exclusions independently of AI output.

## Setup

1. Copy `.env.example` values into `.env.local`; never commit actual secrets.
2. Reuse the existing `GEMINI_API_KEY`, `GEMINI_MODEL` and Upstash Redis credentials.
3. Set `CRON_SECRET` and tune the public sync/email quotas if needed.
4. Optionally configure comma-separated Greenhouse board tokens, Lever company slugs and Ashby board names.
5. Run `npm run dev` and visit `http://localhost:3000/uae-jobs` directly.

## Scheduling

`vercel.json` defines a Vercel Cron every 15 minutes. Direct ATS adapters can run each invocation; grounded Gemini discovery runs on the hourly invocation. `CRON_SECRET` is mandatory.

Vercel Schedules currently support a 15-minute minimum on Hobby with a 15-minute jitter window. If Schedules are unavailable for the account or deployment, use an authorised external scheduler to send `GET /api/jobs/cron` with `Authorization: Bearer <CRON_SECRET>` every 15 minutes. Do not use browser timers.

## Provider and cost controls

- Empty ATS configurations are skipped without fictional data.
- **Refresh** reads Redis only. **Sync Latest Jobs** and **Deep Search** perform fresh discovery and are protected by per-connection cooldowns, a distributed lock, and a daily global quota.
- Scheduled runs respect the chosen interval.
- Sync runs are locked for ten minutes and deduplicated before storage.
- Missing dates, salary and recruiter details remain `null`/Unknown.

## Deployment

1. Add all required variables in Vercel Production environment settings.
2. Confirm the configured Gemini model supports Google Search grounding.
3. Deploy the feature branch to Preview and test public access, sync controls, filtering and direct links.
4. Review Vercel Schedule history and function logs before promoting.
5. Do not expose `/uae-jobs` through public navigation; its metadata is `noindex`, robots disallows it, and the sitemap omits it.

## Known limitations

- Public ATS APIs require board identifiers; not every employer exposes one.
- Search grounding cannot guarantee exhaustive coverage of LinkedIn or every job portal.
- Employer pages blocked by login, CAPTCHA or robots restrictions are not bypassed and are not automatically marked expired.
- Matching is conservative and informational; the original vacancy remains authoritative.

