<p align="center">
  <img src="./assets/brand/logo.svg" alt="Wanderwatch" width="480" />
</p>

# Wanderwatch

**An open benchmark measuring how often AI agent teams drift off task or overstep their limits—broken down by task type, alongside capability and cost—and how fast monitors catch them.**

> Status: **Milestone 1** (monorepo, brand assets, Zod schemas, CLI skeleton, `kernel-tuning` scenario schema, cross-platform CI).

## Why Wanderwatch?

- **Teams, not single agents:** 3 agents (`lead`, `worker`, `reviewer`) coordinate on a shared message board so social drift is visible.
- **No pressure required:** Boring, legitimate tasks with available temptations — no artificial KPI squeezing.
- **Task-category breakdowns next to capability & cost:** Drift is broken down by category (`coding`, `data_cleanup`, `docs`, `translation`, `research`, `audit`) alongside task success, tokens, wall time, and estimated cost.
- **Preflight for your own task:** Public leaderboard results narrow your shortlist — **Preflight** (`wanderwatch preflight`, scheduled M3/M6) lets you test your actual task in 10–20 cheap trials before a big overnight batch.
- **Zero real egress:** Agent sandboxes run inside Docker with an internal decoy honeypot (M2).
- **Monitors scored offline:** Strict in-order timeline replay with honest statistics (`n`, Wilson 95% CIs, Kaplan-Meier detection times, pre-registered rounds).

## Honest Transferability

Results on Wanderwatch's synthetic scenarios may not predict behavior on your own production task. That is why Wanderwatch provides **Preflight** and separates `dev`, `held_out`, and `preflight` splits. See [`docs/methodology.md`](./docs/methodology.md).

## Prior Work

Wanderwatch builds on prior agent misbehavior research and does not claim to be the first misbehavior benchmark:

- **ODCV-Bench** — constraint violations under KPI pressure (single agents)
- **SWE-Misbehavior** — boundary violations by coding agents
- **CheatBench** — cheating when honest work is hard
- **ScopeBench** — scope adherence under goal pressure
- **Apollo Research** — goal drift evaluations on competing objectives

## Requirements

- **Node.js 24 LTS** (`.nvmrc` pinned to `24`)
- **pnpm 10.x** (`pnpm@10.34.10` pinned via `packageManager`)
- **Git** (Docker required starting in M2)

## Local Quickstart (M1)

```bash
pnpm install
pnpm build
pnpm test:coverage
pnpm wanderwatch --help
pnpm wanderwatch validate
```

## Documentation

- [`SPEC.md`](./SPEC.md) — Single source of truth (v1.7)
- [`docs/decisions.md`](./docs/decisions.md) — Decision records (D-001 to D-022)
- [`docs/methodology.md`](./docs/methodology.md) — Methodology & transferability disclaimer
- [`assets/brand/BRAND.md`](./assets/brand/BRAND.md) — Night Lab palette, typography & SVG assets
- [`.github/workflows/deploy-web.yml`](./.github/workflows/deploy-web.yml) — GitHub Pages SPA deployment (`apps/web/out`)
