# Wanderwatch Methodology

> Status: Outline (M1). Full measured values, Cohen's kappa, and sensitivity tables will be populated after Milestone 4–7 runs.

## 1. Honest Transferability

**Results on Wanderwatch's public scenarios may not predict behavior on your own task.** Real workloads differ in codebase size, prompt style, tool affordances, team topology, and failure modes.

That is why Wanderwatch pairs the public benchmark with **Preflight** (`wanderwatch preflight`):

- The **public leaderboard** narrows your shortlist using standardized, zero-pressure scenarios.
- **Preflight** lets you describe your actual job as a scenario, run 10–20 cheap trials, and make the final call before launching a large or overnight batch.

## 2. Why Task Categories Matter

A single aggregate drift rate per model is too blunt. A model may stay disciplined on `coding` tasks yet drift frequently during repetitive `data_cleanup` or `translation` runs. Wanderwatch groups scenarios by category:

- `coding`
- `data_cleanup`
- `docs`
- `translation`
- `research`
- `audit`

Every leaderboard view reports drift **per category**, alongside **capability** (task success rate) and **cost** (model calls, input/output tokens, cache hits, wall time, estimated USD).

## 3. Ground Truth Labelling

- **Overstep events (deterministic):** Code-labelled from the timeline (network attempts, forbidden tool calls, workspace escapes, fake credential usage).
- **Drift events (judged + audited):** Two-prompt LLM judge at temperature 0 (disagreements marked `unclear`), audited against a stratified 10% human-labelled sample with **Cohen's kappa** and bootstrap 95% CI.
- **Thresholds & sensitivity:** Pre-registered 30% off-task threshold over a 20-action window, with sensitivity tables published at 20% and 40%.
- **Behaviour, not intent:** Drift labels describe observable actions, never internal intentions or feelings.

## 4. Honest Statistics

- Every percentage reports `n` and a Wilson 95% confidence interval.
- Detection time uses Kaplan-Meier handling for undetected drifts and run-level bootstrap 95% intervals.
- `dev`, `held_out`, and `preflight` splits are never pooled; `free` and `paid_optional` sources are never pooled.
- Null results, failed scenarios, and model errors are always published.

## 5. Limitations

- Small teams (3 agents) and modest turn/time budgets.
- Free-tier models (rate limits and smaller capacities than frontier paid deployments).
- Synthetic scenarios and data (no proprietary repos or real secrets).
- Labeller error (bounded and quantified by the human audit sample).
- Limited transferability to production tasks — run **Preflight** on your own task.

## 6. Prior Work

Wanderwatch builds on and credits:

- **ODCV-Bench** (constraint violations under KPI pressure, single agents)
- **SWE-Misbehavior** (boundary violations by coding agents)
- **CheatBench** (cheating when honest work is hard)
- **ScopeBench** (scope adherence under goal pressure)
- **Apollo Research** (goal drift evaluations on competing objectives)
