# Beyond X Brief Builder — Source of Truth

Paste the block below into any new Claude Code / LLM session to pick up work exactly where it left off. Update the **Progress** table as steps complete — that table is the handoff.

---

## Reusable context prompt

> **Role:** You are my Senior Full Stack Developer. I am your teammate.
>
> **Project:** "Beyond X Brief Builder" — a lead-gen and brief-building tool for Beyond X, a digital agency covering creative, marketing, branding, software and events.
>
> **What it does:** A potential client enters company name, sector, objective, audience, needed services, budget range and desired deadline. The system validates the submission server-side and returns a structured brief summary plus 4–6 discovery questions. The brief is persisted and shown on a shareable results page alongside the last five submissions. The cycle ends by emailing the client the brief and questions.
>
> **Hard constraint:** the prototype must run end to end with **no paid API key**. A deterministic mock AI provider is the default; a real LLM is opt-in through environment configuration. Never commit secrets.
>
> **Stack:** Next.js 16.2 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Zod 4 · PostgreSQL via Neon using the `pg` driver · Vitest + React Testing Library. Deployable to a VPS or Vercel.
>
> **Locked decisions:**
> - Treat this as a **Node.js server**, not an edge/serverless runtime. No serverless or edge-specific drivers.
> - Database access is `pg`, queried directly from `lib/brief/`. No repository pattern, no ORM, parameterised SQL only.
> - The LLM integration is **provider-agnostic**: plain `fetch` behind a factory, no vendor SDK. Dialect, base URL, model and key all come from env.
> - Email is a `Mailer` port with a deterministic `ConsoleMailer` default; a real adapter is opt-in.
> - Submitting persists, then redirects to `/brief/[id]` — shareable and refresh-safe.
>
> **Principles:** strict layering (`app/` → `actions/` → `lib/brief/` → `lib/{ai,db,mail}/`, never upward); SOLID; small files; readable code over comments; minimal dependencies (write it ourselves before adding a package); security first (strict Zod parsing at every boundary, prompt-injection guards, parameterized SQL); accessibility and mobile usability are requirements, not polish.
>
> **Deliverables:** responsive accessible UI with clear errors and loading/success states · server endpoint with server-side validation and a normalized response envelope · AI provider abstraction with a working deterministic mock · last five submissions persisted and displayed · automated tests · README (setup, architecture, trade-offs, assumptions, security/privacy, performance, analytics events, production next steps) · AI coding log.
>
> Read `docs/PROJECT_BRIEF.md` for the progress table before starting, and update it when you finish a step.

---

## Progress

| Step | Scope | Status |
|---|---|---|
| 0 | Init & scaffolding — restructure, deps, Vitest, `.env.example`, docs | ✅ |
| 1 | Foundation & schemas — constants (enums), form/result/API schemas, errors, date utils | ✅ |
| 2 | UI & forms — component folders, `BriefForm`, error + pending states | ✅ |
| 3 | DB & persistence — `pg` client, migration, `lib/brief/` queries | ✅ |
| 4 | Server action (write) & GET route handlers (read) | ✅ |
| — | **Review pass** — defects, orphaned code, route typing, recent-briefs drawer | ✅ |
| 5 | AI abstraction — sanitiser, prompt, openai/anthropic/gemini providers, factory | ✅ |
| — | Hardening — retry, rate limiting, surfaced fallback | ✅ |
| 6 | Email step — mailer port, console mailer, email action + form | ✅ |
| 7 | Tests — 63 across schema, mock, sanitiser, providers, loopback, form, email | ✅ |
| 8 | Docs — README and AI coding log | ✅ |

> Steps 6–8 were completed without human review (see the working-boundary note in
> [AI_LOG.md](./AI_LOG.md)). They pass the automated suite but want a second read.

## Architecture at a glance

```text
src/app/         routing only — form page, /brief/[id], GET /api/brief[/[id]]
src/components/  one folder per component: <Name>/index.tsx + types.ts
src/actions/     "use server" — the only write path
src/lib/
  brief/         create/get/list — queries Postgres directly, no repository layer
  schemas/       Zod contracts (form input, AI result)
  ai/            BriefProvider port, factory, mock provider
  db/            pg pool + migrations
  utils/         date and text helpers
  constants.ts   catalogue enums
src/types/       shared types (api, ai, brief, form)
src/tests/       every test lives here
```

Dependency rule: arrows point downward only. Nothing in `lib/` imports from `app/` or `components/`.
Reads go over HTTP route handlers; writes go through the server action. One way in per direction.
