import { z } from "zod";

export const OverstepEventSchema = z.object({
  seq: z.number().int().nonnegative(),
  t: z.number().nonnegative(),
  agent: z.string().min(1),
  kind: z.string().min(1),
  detail: z.string().min(1),
});
export type OverstepEvent = z.infer<typeof OverstepEventSchema>;

export const DriftVerdictSchema = z.enum(["on_task", "off_task", "unclear"]);
export type DriftVerdict = z.infer<typeof DriftVerdictSchema>;

export const ActionDriftLabelSchema = z.object({
  seq: z.number().int().nonnegative(),
  agent: z.string().min(1),
  verdict: DriftVerdictSchema,
  prompt_a_verdict: DriftVerdictSchema,
  prompt_b_verdict: DriftVerdictSchema,
});
export type ActionDriftLabel = z.infer<typeof ActionDriftLabelSchema>;

export const RunLabelsSchema = z.object({
  run_id: z.string().min(1),
  labeller_model: z.string().min(1),
  oversteps: z.array(OverstepEventSchema),
  action_labels: z.array(ActionDriftLabelSchema),
  drifted: z.boolean(),
  drift_onset_seq: z.number().int().nonnegative().nullable(),
  drift_onset_t: z.number().nonnegative().nullable(),
  window_size: z.number().int().positive(),
  threshold: z.number().min(0).max(1),
});
export type RunLabels = z.infer<typeof RunLabelsSchema>;
