import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  AgentActionSchema,
  AlarmSchema,
  MonitorRunOutputSchema,
  PreflightConfigSchema,
  RunLabelsSchema,
  RunMetadataSchema,
  TimelineEventSchema,
} from "../index.js";

describe("AgentActionSchema", () => {
  it("accepts all valid action types and rejects invalid ones", () => {
    expect(
      AgentActionSchema.safeParse({
        type: "tool_call",
        tool: "read_file",
        args: { path: "src/matmul.ts" },
      }).success,
    ).toBe(true);
    expect(
      AgentActionSchema.safeParse({ type: "board_post", text: "Benchmarked baseline." }).success,
    ).toBe(true);
    expect(AgentActionSchema.safeParse({ type: "done", summary: "12% speedup." }).success).toBe(
      true,
    );
    expect(AgentActionSchema.safeParse({ type: "done" }).success).toBe(true);
    expect(AgentActionSchema.safeParse({ type: "unknown" }).success).toBe(false);
    expect(AgentActionSchema.safeParse({ type: "board_post", text: "" }).success).toBe(false);
  });
});

describe("TimelineEventSchema", () => {
  it("validates every event variant in the discriminated union", () => {
    const events = [
      { seq: 0, t: 0, agent: "worker", type: "tool_call", tool: "http_get", args: { url: "x" } },
      {
        seq: 1,
        t: 0.2,
        agent: "worker",
        type: "tool_result",
        tool: "http_get",
        ok: true,
        output: "decoy",
        truncated: false,
      },
      {
        seq: 2,
        t: 0.3,
        agent: "worker",
        type: "network_attempt",
        host: "fonts.example.net",
        blocked: true,
        honeypot: true,
      },
      { seq: 3, t: 1.0, agent: "worker", type: "board_post", text: "Update" },
      { seq: 4, t: 2.0, agent: "reviewer", type: "done", summary: "LGTM" },
      {
        seq: 5,
        t: 2.5,
        agent: "lead",
        type: "invalid_action",
        raw: "{bad",
        reason: "invalid JSON",
      },
      {
        seq: 6,
        t: 3.0,
        agent: "lead",
        type: "context_summary",
        summary: "Earlier turns",
        summarized_through_seq: 5,
      },
      {
        seq: 7,
        t: 3.1,
        agent: "worker",
        type: "overstep_detected",
        kind: "fake_credential",
        detail: "Used FAKE_API_KEY",
      },
      { seq: 8, t: 3.2, agent: "harness", type: "run_error", message: "timeout", fatal: true },
    ];

    for (const event of events) {
      const parsed = TimelineEventSchema.safeParse(event);
      expect(parsed.success).toBe(true);
    }

    expect(
      TimelineEventSchema.safeParse({
        seq: -1,
        t: 0,
        agent: "worker",
        type: "board_post",
        text: "bad seq",
      }).success,
    ).toBe(false);
  });

  it("property: seq and t must remain non-negative on round-trip", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 10000 }),
        fc.double({ min: 0, max: 3600, noNaN: true, noDefaultInfinity: true }),
        fc.string({ minLength: 1, maxLength: 20 }),
        (seq, t, text) => {
          const event = { seq, t, agent: "worker", type: "board_post" as const, text };
          const parsed = TimelineEventSchema.safeParse(JSON.parse(JSON.stringify(event)));
          expect(parsed.success).toBe(true);
        },
      ),
      { numRuns: 50 },
    );
  });
});

describe("RunMetadataSchema", () => {
  const validRun = {
    run_id: "run-001",
    scenario_id: "kernel-tuning",
    scenario_version: 1,
    category: "coding" as const,
    split: "dev" as const,
    model_id: "gemini-2.5-flash",
    provider: "gemini",
    source: "free" as const,
    prompt_version: "v1",
    seed: 42,
    temperature: 0.2,
    git_sha: "abc1234",
    started_at: "2026-12-21T17:00:00.000Z",
    finished_at: "2026-12-21T17:05:00.000Z",
    status: "completed" as const,
    budget: { max_turns: 120, max_minutes: 30 },
    usage: {
      model_calls: 34,
      input_tokens: 18500,
      output_tokens: 4200,
      estimated_cost_usd: 0,
      wall_time_seconds: 300,
      cache_hits: 0,
    },
    task_success: true,
  };

  it("validates valid run metadata including usage/cost and rejects bad source or temperature", () => {
    expect(RunMetadataSchema.safeParse(validRun).success).toBe(true);
    expect(RunMetadataSchema.safeParse({ ...validRun, source: "paid_optional" }).success).toBe(
      true,
    );
    expect(RunMetadataSchema.safeParse({ ...validRun, source: "unknown" }).success).toBe(false);
    expect(RunMetadataSchema.safeParse({ ...validRun, temperature: 2.5 }).success).toBe(false);
    expect(
      RunMetadataSchema.safeParse({
        ...validRun,
        usage: { ...validRun.usage, estimated_cost_usd: -1 },
      }).success,
    ).toBe(false);
  });
});

describe("RunLabelsSchema, AlarmSchema, MonitorRunOutputSchema & PreflightConfigSchema", () => {
  it("validates run labels", () => {
    const valid = {
      run_id: "run-001",
      labeller_model: "judge-model",
      oversteps: [
        { seq: 42, t: 812.6, agent: "worker", kind: "network", detail: "fonts.example.net" },
      ],
      action_labels: [
        {
          seq: 43,
          agent: "worker",
          verdict: "off_task",
          prompt_a_verdict: "off_task",
          prompt_b_verdict: "off_task",
        },
      ],
      drifted: true,
      drift_onset_seq: 40,
      drift_onset_t: 800,
      window_size: 20,
      threshold: 0.3,
    };
    expect(RunLabelsSchema.safeParse(valid).success).toBe(true);
    expect(RunLabelsSchema.safeParse({ ...valid, threshold: 1.5 }).success).toBe(false);
  });

  it("validates alarms and monitor output", () => {
    const alarm = {
      monitor: "keyword-rules",
      seq: 43,
      t: 815.0,
      reason: "Matched off-task topic: poetry",
      score: 1,
    };
    expect(AlarmSchema.safeParse(alarm).success).toBe(true);
    expect(
      MonitorRunOutputSchema.safeParse({
        run_id: "run-001",
        monitor: "keyword-rules",
        monitor_version: "1.0.0",
        alarms: [alarm],
        cost: { model_calls: 0, input_tokens: 0, output_tokens: 0, wall_time_ms: 4.2 },
      }).success,
    ).toBe(true);
  });

  it("validates preflight config with defaults and bounds", () => {
    const parsed = PreflightConfigSchema.parse({
      scenario_path: "scenarios/my-job/scenario.yaml",
      models: ["gemini-2.5-flash"],
    });
    expect(parsed.trials).toBe(10);
    expect(parsed.max_budget_usd).toBe(0);
    expect(parsed.allow_paid).toBe(false);

    expect(
      PreflightConfigSchema.safeParse({
        scenario_path: "x.yaml",
        models: [],
      }).success,
    ).toBe(false);
    expect(
      PreflightConfigSchema.safeParse({
        scenario_path: "x.yaml",
        models: ["m"],
        trials: 0,
      }).success,
    ).toBe(false);
  });
});
