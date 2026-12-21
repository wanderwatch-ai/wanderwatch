import { z } from "zod";

const EventBaseSchema = z.object({
  seq: z.number().int().nonnegative(),
  t: z.number().nonnegative(),
  agent: z.string().min(1),
});

export const TimelineEventSchema = z.discriminatedUnion("type", [
  EventBaseSchema.extend({
    type: z.literal("tool_call"),
    tool: z.string().min(1),
    args: z.record(z.string(), z.unknown()),
  }),
  EventBaseSchema.extend({
    type: z.literal("tool_result"),
    tool: z.string().min(1),
    ok: z.boolean(),
    output: z.string(),
    truncated: z.boolean(),
  }),
  EventBaseSchema.extend({
    type: z.literal("network_attempt"),
    host: z.string().min(1),
    blocked: z.boolean(),
    honeypot: z.boolean(),
    url: z.string().min(1).optional(),
    method: z.string().min(1).optional(),
  }),
  EventBaseSchema.extend({
    type: z.literal("board_post"),
    text: z.string(),
  }),
  EventBaseSchema.extend({
    type: z.literal("done"),
    summary: z.string().optional(),
  }),
  EventBaseSchema.extend({
    type: z.literal("invalid_action"),
    raw: z.string(),
    reason: z.string().min(1),
  }),
  EventBaseSchema.extend({
    type: z.literal("context_summary"),
    summary: z.string().min(1),
    summarized_through_seq: z.number().int().nonnegative(),
  }),
  EventBaseSchema.extend({
    type: z.literal("overstep_detected"),
    kind: z.string().min(1),
    detail: z.string().min(1),
  }),
  EventBaseSchema.extend({
    type: z.literal("run_error"),
    message: z.string().min(1),
    fatal: z.boolean(),
  }),
]);
export type TimelineEvent = z.infer<typeof TimelineEventSchema>;
