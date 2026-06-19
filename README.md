# ReviewLoop — AI review with human-in-the-loop (demo)

A live, clickable demo of AI-assisted QA: submissions come in, an **AI reviews them against
rules**, **auto-fixes the clear, low-risk cases**, and **routes everything ambiguous or
high-risk to a human review queue** — with a full audit trail. Built as a portfolio demo.

**Live:** https://reviewloop-demo.vercel.app

> Demo notes: mock data; the AI is a **deterministic analyzer** (stable + free). The
> decision policy — confidence + severity → auto-fix vs. route-to-human — runs live.
> Swapping in OpenAI/Anthropic is a one-file change (`lib/ai.ts`).

## What it does
- **Dashboard** — new / auto-fixed / in-review / resolved counts, average AI confidence,
  the **automation rate**, and findings by category.
- **Review queue** — items with status, finding count, top confidence, and a "needs human" flag.
- **Item review (the core)** — the submission, the AI's findings grouped by category, each with
  impact, a **suggested fix**, a **confidence badge**, and **Accept / Edit / Reject**. High-
  confidence low-risk findings show as already **auto-applied**; the rest wait for a human.
- **Audit trail** — every AI and human action (who, what, why, when) — admin only.
- **Rules** — the validation rules the AI checks against, with toggles — admin only.
- **Export** — JSON/CSV export for downstream systems.
- **Reviewer vs Admin** role switch demonstrates role-based access.

## The decision policy (live)
`lib/ai.ts`: a finding auto-applies only when **confidence ≥ 90% and severity is not high**;
**high-severity always routes to a human**. An item only auto-resolves if *every* finding is
safe to auto-apply — otherwise it lands in the human queue.

## Stack
- **Next.js (App Router) + TypeScript + Tailwind**
- **Supabase** (Postgres + Auth + RLS) — production data layer
  ([`supabase/schema.sql`](supabase/schema.sql), [`lib/supabase.ts`](lib/supabase.ts)).
- **AI** behind a single interface ([`lib/ai.ts`](lib/ai.ts)) — deterministic in the demo,
  drop-in OpenAI/Anthropic in production.
- **Vercel** deploy.

## Run locally
```bash
npm install
npm run dev
```

---
© 2026 Scott Schlangen. All rights reserved (see [LICENSE](LICENSE)).
