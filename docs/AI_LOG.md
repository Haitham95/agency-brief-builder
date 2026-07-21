# AI Coding Log

How AI assistance was used to build this project: what it generated, what was reviewed and changed, and which defects surfaced. Kept as we go, not reconstructed afterwards.

## Tooling

| Tool | Model | Used for |
|---|---|---|
| Claude Code (VS Code extension) | Claude Opus 4.8 | Planning, scaffolding, implementation, tests, docs |

The reusable context prompt lives in [PROJECT_BRIEF.md](./PROJECT_BRIEF.md). Every session starts from it.

## Working method

1. **Plan before code.** The full execution plan was produced and approved before any file was written, so the AI worked against a fixed architecture rather than improvising one per request.
2. **Human decides architecture.** Every non-obvious fork (email scope, DB access, results routing, LLM provider strategy) was an explicit question answered by the human teammate — see *Decisions overridden* below.
3. **Review every diff.** No generated file was accepted without being read. Findings are recorded below.

## Decisions overridden by human review

| AI proposal | Human decision | Rationale |
|---|---|---|
| `@neondatabase/serverless` for DB access | Rejected | Unnecessary dependency; the project is a Node.js server, not an edge runtime. |
| Hand-rolled `fetch` against Neon's HTTP SQL endpoint | Rejected | Same reasoning — no serverless/edge coupling. |
| — | Adopted `pg` | The standard Node Postgres driver; the one genuinely necessary dependency for this layer. |
| Vendor SDK for the optional LLM | Rejected | Provider-agnostic `fetch` behind a factory keeps the bundle minimal and avoids lock-in. |
| Loading a Claude-API reference skill while designing the provider | Rejected | Provider-agnostic design needs no vendor-specific detail. |
| Catalogue values as `as const` arrays | Rejected — use enums | Enums in a dedicated constants file; barrels re-export so one import path serves a layer. |
| An analytics module | Rejected | Not needed in the prototype. Analytics events are specified in the README as a design, not shipped as dead code. |
| `MIN/MAX_DISCOVERY_QUESTIONS` constants | Rejected | A named constant used in exactly one place is indirection, not abstraction. Literals inline. |
| `daysFromNow` helper local to a test file | Rejected | Date helpers belong in `lib/utils/`, shared by schema, UI and tests. |
| `lib/errors.ts` — `AppError` class + `toAppError` | Rejected, file deleted | Over-engineered for one catch site. A `code` on the response carries everything the caller needs. |
| `lib/schemas/api.schema.ts` — envelope + Zod mirrors + status map | Rejected, file deleted | Not a schema: we never parse our own responses. `apiFailureSchema` / `apiResponseSchema` had no callers. |
| Five error codes | Reduced to three | `GENERATION_FAILED` is unreachable — the AI provider always falls back to the mock. `PERSISTENCE_FAILED` collapses into `INTERNAL`, since the client cannot act on the difference. |
| Generic types living under `lib/` | Moved to `src/types/` | Shared types get their own layer; `lib/` holds behaviour. |
| Shared `aria.ts` / `styles.ts` helper modules | Rejected | Classes and aria wiring stay inline in each component. |
| Flat `ui/` folder of component files | Rejected | Every component is a folder: `ComponentName/index.tsx` + `types.ts`. |
| A separate `SubmitButton` component | Rejected | The pending state belongs to the form that owns it. |
| In-memory repository + repository factory | Rejected | Postgres is the single store. A brief must never exist without being saved. |
| `SubmissionsRepository` interface + `db/briefs.ts` | Rejected | No repository pattern. The `lib/brief/` functions query Postgres directly. |
| Brief exploded into five SQL columns | Rejected | One `result jsonb` column. The Zod schema already guarantees the shape, and the system prompt fixes the keys. |
| `src/api/` sitting outside `app/` | Rejected | Next already owns `app/api/`. Logic moved to `lib/brief/`, with route handlers as the HTTP layer. |
| `POST /api/brief` route handler | Rejected | Route handlers serve **reads** only; writes go through the server action. One way in per direction. |

## Defects found by review or tests

| # | Defect | Where | How it surfaced | Fix |
|---|---|---|---|---|
| 1 | `.min(2, ...).trim()` validated **before** trimming, so `"  a  "` passed a 2-character minimum and stored a 1-character name. Present on all four text fields. | `brief-form.schema.ts` | Manual review of the pre-existing schema, then pinned by a regression test. | Reordered to `.trim().min(...)`. |
| 2 | `neededServices` was `z.array(z.string())` and `budgetRange` a free string — any value was accepted, including one never offered by the UI. | `brief-form.schema.ts` | Manual review. | Typed against the `BeyondXService` / `BudgetRange` enums. |
| 3 | `desiredDeadline` accepted any non-empty string, including past dates and non-dates. | `brief-form.schema.ts` | Manual review. | `z.iso.date()` plus not-in-past and 5-year-horizon bounds. |
| 4 | Chained `.refine()` calls kept running after the date-format check failed, so `"31/12/2030"` produced **two** contradictory errors ("Enter a valid date" *and* "Deadline must be within 5 years" — the latter because the malformed string compares lexicographically). | `brief-form.schema.ts` | Caught by `brief-form.schema.test.ts`, not by review. | Replaced the chain with `.pipe()`, which short-circuits so exactly one error is reported. |
| 5 | Unknown keys were silently stripped by `z.object()`. | `brief-form.schema.ts` | Manual review. | `z.strictObject()` — a tampered payload now fails loudly. |

## Step log

### Step 0 — Init & scaffolding

**Generated:** `vitest.config.ts`, `vitest.setup.ts`, `.env.example`, `docs/PROJECT_BRIEF.md`, this file; `package.json` scripts; directory restructure.

**Manual review / changes:**
- Moved `lib/` out of `src/app/` to `src/lib/`. Inside `app/`, the layer boundary is unenforceable and `app/` should hold routing only.
- Renamed `breifFormSchema.ts` → `brief-form.schema.ts` (typo, plus consistent kebab-case).
- `npm audit` reports 2 moderate advisories from a `postcss` version transitively pinned by Next 16. Not introduced by our dependencies, and `audit fix --force` would downgrade Next to v9. Accepted and documented rather than "fixed".

### Steps 1–4 — Schemas, UI, persistence, entry points

Built against the conventions in the table above. Every step ended with `tsc`, `eslint`, Vitest and `next build` green before the next began. Verified end to end against a live Neon database: submission persists, `jsonb` and `text[]` round-trip, recent list capped and ordered, absent uuid 404s on both page and endpoint, and `GET /api/brief/'; drop table briefs;--` returns 404 with the table intact.

### Review pass — auditing earlier code against later decisions

The human's conventions arrived **incrementally**, so code written early no longer matched them. A dedicated review pass audited the whole tree. Findings are defects 6–9 below, plus removal of code the decisions had orphaned (`NewBrief`, `RECENT_SUBMISSIONS_LIMIT`, two dead types) and typing of the route responses.

An accessibility change came out of it too: field errors no longer carry `role="alert"`. Two live regions announcing at once talks over the user, so the summary announces once and each field message is read via `aria-describedby` when its control takes focus.

### Step 5 — AI provider abstraction

Vendor providers (`openai`, `anthropic`, `gemini`) behind one port and a factory, plain `fetch`, no SDKs. **Wire formats were verified against the live vendor documentation rather than written from memory** — worth doing: Gemini puts the model in the path, and Anthropic needs `anthropic-version: 2023-06-01`. No model IDs are hardcoded; all come from environment variables so nothing in the repo goes stale.

Injection defence is structural (delimiter escaping + system prompt + Zod on the reply). A phrase blocklist was deliberately **not** written: trivially reworded, and it would give false confidence.

### Step 6 — Email step

`Mailer` port with a console mailer default, an email template, and a rate-limited server action. The email action is limited harder than the brief form (3 per 5 minutes vs 5 per minute) because it sends mail to an address the caller chooses — otherwise it is a spam relay.

### Working boundary — where human review stopped

The human reviewed every diff through Step 5 and the three hardening fixes that followed (retry, rate limiting, surfaced degradation). **From the email step onward — Step 6, the README, and this entry — the work was completed without human review**, at the human's direction, because they ran out of time. That code is covered by the automated suite and by `tsc`/`eslint`/`next build`, but it has not had a second pair of eyes. It should be read before the project is treated as finished.

## Defects found (continued)

| # | Defect | Found by | Fix |
|---|---|---|---|
| 6 | The app rendered in **Arial**, never Geist. A leftover `create-next-app` `body { font-family: Arial }` rule overrode the fonts `layout.tsx` loads. | Review pass | Point the rule at `var(--font-sans)`. |
| 7 | The `pg` pool was held in a module-scope variable, so every dev hot reload opened a fresh 5-connection pool while the old one stayed open — a long session exhausts Neon's ceiling. | Review pass | Cache on `globalThis`. |
| 8 | **The budget `<select>` was silently cleared on every validation error.** React 19 resets a form once its action settles, and a select's `defaultValue` only applies at mount, so the reset wiped the user's choice while text inputs survived. Users re-picked their budget on every failed submit. | RTL test — invisible to review | Key the select on the returned value so it remounts. |
| 9 | **Live database rows were compiled into static HTML.** Adding the recent-briefs drawer made `/` read the database, but Next still prerendered it, baking a real company name into `.next/server/app/index.html`. Production would have served a build-time snapshot forever. | Inspecting build output | `export const dynamic = "force-dynamic"`. |
| 10 | The Gemini API key was sent as a `?key=` query parameter — which is what Google documents, but it lands in access logs, proxy logs and any URL embedded in a fetch error. | Security audit | Confirmed `x-goog-api-key` is supported and switched to it; a test asserts the key never appears in the URL. |

Defects 8 and 9 are the ones worth remembering: **both were invisible to code review and to the type checker.** One needed a test that exercised the failure path, the other needed someone to look at what the build actually emitted. Neither would have been caught by reading the diff.
