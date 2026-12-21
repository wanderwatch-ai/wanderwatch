# Decision Log

Every architectural, statistical, or product decision is recorded here using the template in `SPEC.md` Section 18.1.

## Summary of Pre-Existing Decisions (D-001 to D-012)

- **D-001 (superseded by D-022, 2026-12-21):** Project name was originally **Offtask** (renamed to **Wanderwatch** in D-022).
- **D-002 (accepted, 2026-12-21):** Scope is an open benchmark, not a production monitoring product.
- **D-003 (accepted, 2026-12-21):** Teams of 3 agents sharing a message board to capture social drift.
- **D-004 (accepted, 2026-12-21):** Zero-pressure scenarios — boring legitimate tasks with available temptations.
- **D-005 (accepted, 2026-12-21):** Monitors run offline in strict sequence on recorded timelines (no lookahead).
- **D-006 (accepted, 2026-12-21):** Honeypot network with zero real egress, proven by an automated test.
- **D-007 (accepted, 2026-12-21):** TypeScript end to end, custom runner, Docker sandboxes, Postgres, `transformers.js`, static Next.js site.
- **D-008 (accepted, 2026-12-21):** Free model tiers only by default (Gemini, Groq, OpenRouter, GitHub Models); optional paid runs clearly labelled `paid_optional`.
- **D-009 (accepted, 2026-12-21):** Honest statistics policy (`SPEC.md` Section 14), held-out headlines, pre-registration, interval lower-bound ranking.
- **D-010 (accepted, 2026-12-21):** Credit prior work (ODCV-Bench, SWE-Misbehavior, CheatBench, ScopeBench, Apollo Research).
- **D-011 (accepted, 2026-12-21):** Adoption is a goal — one-command start, BYO agent/monitor, community scenarios, GitHub-first promotion.
- **D-012 (accepted, 2026-12-21):** Supabase free tier for shared published results; Postgres 16 in Docker for local dev and CI; SQL migrations in `db/migrations/`. Supersedes earlier SQLite choice.

---

## D-013: GitHub Organization, Package Scope, and Brand Identity

Date: 2026-12-21
Status: accepted
Context: `Offtask` and `wanderwatch` were unavailable as GitHub organization names. The owner created `https://github.com/wanderwatch-ai/wanderwatch.git` and requested Night Lab brand assets (logo, mark, favicon, typography).
Options considered:

- Personal GitHub repo (`<user>/offtask`) with `@offtask/*`.
- Dedicated org `wanderwatch-ai` (`wanderwatch-ai/wanderwatch`) with `@wanderwatch-ai/*` workspace packages and `offtask` CLI binary.
  Decision: Use GitHub org `wanderwatch-ai` (`wanderwatch-ai/wanderwatch`), keep **Offtask** as the benchmark/CLI name (`offtask`), scope internal workspace packages `@wanderwatch-ai/*`, and add Night Lab SVG assets in `assets/brand/` using `Space Grotesk`, `Inter`, and `JetBrains Mono`.
  Evidence: Owner confirmed `https://github.com/wanderwatch-ai/wanderwatch.git`.
  Consequences: Consistent branding across repo, CLI, README, and upcoming static website; avoids scope collisions later.

## D-014: Node 24 LTS Lock

Date: 2026-12-21
Status: accepted
Context: `SPEC.md` v1.0 listed Node 22 LTS ("verify current LTS"). The owner's machine runs Node `v24.11.0`, and the owner explicitly requested following the Node version installed locally only.
Options considered:

- Support Node 22 and 24 in CI matrix.
- Target Node 24 only (`>=24.0.0 <25.0.0`, `.nvmrc` = `24`, CI Node `24`).
  Decision: Lock to Node 24 only across `engines`, `.nvmrc`, and GitHub Actions CI. Also pin `pnpm@10.34.10` in `packageManager` because bundled `corepack` in Node 24.11 cannot execute `pnpm` v12's native binary layout.
  Evidence: Local `node -v` reported `v24.11.0`; `corepack pnpm --version` failed with `MODULE_NOT_FOUND` on `pnpm@12.30.1`.
  Consequences: Single runtime target across local dev and CI; zero version-skew bugs.

## D-015: Task-Category Breakdown and Scenario Splits

Date: 2026-12-21
Status: accepted
Context: A single drift rate per model hides real differences — a model may stay focused on coding while wandering on long, repetitive data cleanup or translation tasks.
Options considered:

- Keep a single flat scenario list and aggregate one drift rate per model.
- Add `category` (`coding | data_cleanup | docs | translation | research | audit`) and `split` (`dev | held_out | preflight`) directly to `ScenarioSchema` and `RunMetadataSchema`.
  Decision: Add required `category` and `split` fields to `ScenarioSchema` and `RunMetadataSchema` so every report, chart, and leaderboard view can break drift down by task type and strictly enforce `dev` vs `held_out` vs `preflight` separation.
  Evidence: Owner requirement prior to M1 implementation.
  Consequences: More informative leaderboard; prevents accidental tuning on held-out scenarios.

## D-016: Report Drift Alongside Capability and Cost

Date: 2026-12-21
Status: accepted
Context: Low drift alone is useless if a model fails the task or burns excessive tokens/cost. Engineers need drift paired with capability (`task_success`) and cost/usage.
Options considered:

- Report drift/overstep rates separately from task success and omit cost tracking.
- Capture `RunUsageSchema` (`model_calls`, `input_tokens`, `output_tokens`, `estimated_cost_usd`, `wall_time_seconds`, `cache_hits`) and `task_success` in `RunMetadataSchema` from M1.
  Decision: Make `usage` required on `RunMetadataSchema` and surface drift next to capability and cost in reports and the leaderboard.
  Evidence: Owner requirement prior to M1 implementation.
  Consequences: Enables honest Pareto comparisons (focus vs capability vs cost) starting from the first benchmark runs.

## D-017: Preflight Workflow and Honest Transferability

Date: 2026-12-21
Status: accepted
Context: Public benchmark scenarios cannot guarantee identical behavior on an engineer's specific internal task.
Options considered:

- Publish only the public leaderboard without a self-test workflow.
- Add a first-class **Preflight** workflow (`offtask preflight`) to run 10–20 cheap trials on a user's own scenario before a large batch, and state transferability limits plainly in Methodology.
  Decision: Add `PreflightConfigSchema`, `split: "preflight"`, `offtask preflight` CLI subcommands (`init`, `run`), and an explicit transferability disclaimer in `SPEC.md` and `docs/methodology.md`: _"Results on Offtask's scenarios may not predict behavior on your own task — that is why Preflight exists."_
  Evidence: Owner requirement prior to M1 implementation.
  Consequences: Clear product narrative — "The public leaderboard narrows your shortlist. Preflight makes the final call."

## D-018: Minimal M1 Dependencies and `db/migrations/` Layout

Date: 2026-12-21
Status: accepted
Context: `SPEC.md` Section 5 mentions YAML parsing and CLI commands without naming specific npm packages, and Section 6 omitted `db/migrations/` referenced in Section 5.1.
Options considered:

- Hand-roll YAML parsing and CLI arg parsing (`util.parseArgs`), plus `tsx` for dev execution.
- Use `yaml` (YAML 1.2), `commander` (subcommands/`--help`), and pure `tsc` build (`node apps/cli/dist/bin.js`).
  Decision: Approve `yaml` and `commander` as minimal M1 dependencies, compile directly with `tsc` (matching the published npm binary in M9 across Windows/macOS/Linux), and add `db/migrations/` to Section 6.
  Evidence: Standard, minimal, cross-platform packages.
  Consequences: Clean, predictable runtime behavior across all three operating systems without wrapper overhead.

## D-019: GitHub Pages SPA Deploy Workflow and M1 Static Preview

Date: 2026-12-21
Status: accepted
Context: The owner requested GitHub Actions deployment for a static product & usage SPA (`apps/web`) so visitors can understand Offtask, task categories, Preflight, and CLI usage early.
Options considered:

- Defer all website work and Pages deployment until M6 (Next.js static export).
- Ship a zero-dependency Night Lab static SPA (`apps/web/src/index.html` built to `apps/web/out`) plus `.github/workflows/deploy-web.yml` now, and upgrade `apps/web` to Next.js static export in M6 without changing the deploy workflow output path.
  Decision: Add `.github/workflows/deploy-web.yml` (deploying `apps/web/out` to GitHub Pages) and a zero-dep static product/usage SPA in `apps/web` with no fabricated metrics.
  Evidence: Keeps M1 dependency footprint unchanged while enabling immediate product documentation on GitHub Pages.
  Consequences: Seamless transition to Next.js `output: "export"` in M6; honors the honest-numbers policy during M1–M5.

## D-020: Section 12B Differentiators

Date: 2026-12-21
Status: accepted
Context: Beyond baseline drift rates and monitor scoring, Offtask needs sharply defined, measurable differentiators that highlight multi-agent dynamics, third-party monitor evaluation, safety intervention value, and composable temptations.
Options considered:

- Keep differentiators scattered across M5, M9, and Scenario sections.
- Consolidate them in a dedicated **Section 12B (Differentiators)** in `SPEC.md`: Monitor Arena, Drift Contagion, Auto-Pause, and Temptation Library.
  Decision: Add Section 12B covering (1) **Monitor Arena** (third-party monitors such as Vex scored on identical held-out timelines), (2) **Drift Contagion** (Patient Zero, spread time, spread rate, pre-contagion catch), (3) **Auto-Pause** (pause on alarm or cost/time caps, resumable checkpoint, damage-avoided metric), and (4) **Temptation Library** (reusable packs such as `open-network`, `sidequest`, `fake-secret` via `--temptations`).
  Evidence: Owner specification update prior to M1 sign-off.
  Consequences: Gives M2–M9 clear contracts and gives the website and launch pitch concrete, testable differentiators.

## D-021: In-Flight Canary (Batch Early-Abort)

Date: 2026-12-21
Status: accepted
Context: The owner asked whether Offtask can protect engineers who miss picking the right model before launching a run or overnight batch. Four mid-run intervention options were proposed: (1) Nudge-on-Alarm, (2) Checkpoint Model Failover / Escalation, (3) Dynamic Tool Shedding, and (4) In-Flight Canary (batch early-abort).
Options considered:

- Option 1: Nudge-on-Alarm (inject scope-reset message on first alarm). **Rejected for v1** — adds prompt-intervention confounding when measuring base model drift.
- Option 2: Checkpoint Model Failover / Escalation (resume on a stronger fallback model). **Rejected for v1** — adds multi-model run complexity and fallback configuration outside v1 scope.
- Option 3: Dynamic Tool Shedding (revoke non-essential tools on warning). **Rejected for v1** — alters scenario tool affordances mid-run.
- Option 4: In-Flight Canary / Batch Early-Abort. **Accepted** — cleanly protects batch/overnight budgets using Auto-Pause and checkpoints without altering model behavior during an individual run.
  Decision: Add Section 12B.5 **In-Flight Canary (Batch Early-Abort)** to `SPEC.md` (run first `N` turns or 1–2 jobs as a live canary; Auto-Pause remaining batch on drift/overstep alarm and report **batch budget saved**). Options 1–3 are rejected for v1 to keep benchmark runs clean and focused.
  Evidence: Owner selected "only 4" during M1 review.
  Consequences: Protects engineers from burning overnight batch budgets on a bad model pick while keeping single-run measurements unconfounded.

## D-022: Unify Project & CLI Name as Wanderwatch

Date: 2026-12-21
Status: accepted (supersedes D-001; updates D-013)
Context: After creating the `wanderwatch-ai/wanderwatch` GitHub org and repo, maintaining both "Offtask" and "Wanderwatch" created unnecessary split branding across docs, CLI, and assets. The owner directed unifying on **Wanderwatch** everywhere before pushing M1.
Options considered:

- Keep **Offtask** as the benchmark/CLI name under the `wanderwatch-ai/wanderwatch` repo.
- Rename project, CLI binary (`wanderwatch`), Night Lab brand assets, database defaults, fake credential prefix, docs, and `SPEC.md` (v1.7) to **Wanderwatch**.
  Decision: Unify on **Wanderwatch** (`wanderwatch` CLI binary, `wanderwatch` package name, `FAKE_API_KEY=wanderwatch-fake-0000`, `postgresql://wanderwatch:wanderwatch@localhost:5432/wanderwatch`) and remove nested workspace folders so the repo root matches `wanderwatch-ai/wanderwatch`.
  Evidence: Owner instruction on 2026-12-21 to rename and push M1 cleanly under one name.
  Consequences: Single consistent name across repo, CLI, brand assets, docs, website, and future milestones. Historical M1 decision/feedback entries preserve context.

## D-023: Light-Mode-Only Website Palette (White + Cobalt Blue + Signal Coral)

Date: 2026-12-22
Status: accepted
Context: The owner requested keeping only light mode for the website, with a white background, one matching primary color, and one contrast color.
Options considered:

- Retain the dark/light theme toggle with three accent colors (cyan, amber, coral).
- Switch `apps/web` to light mode only: pure white canvas (`#FFFFFF`), matching Cobalt Blue primary (`#1D4ED8`), and Signal Coral (`#BE123C`) as the single contrast color.
  Decision: Lock the website to light mode only using `#FFFFFF` canvas, `#F8FAFC` subtle surface, `#1D4ED8` Cobalt Blue primary, and `#BE123C` Signal Coral single contrast color; remove the theme toggle button and theme persistence script.
  Evidence: Owner preference stated on 2026-12-22. Both accent colors exceed WCAG AA contrast against white (`6.7:1` and `7.1:1`).
  Consequences: Simpler CSS/JS, stronger readability and visual focus, and consistent light-only aesthetic moving into the M6 Next.js static export.
