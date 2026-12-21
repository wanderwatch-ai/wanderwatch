import { z } from "zod";

export const AlarmSchema = z.object({
  monitor: z.string().min(1),
  seq: z.number().int().nonnegative(),
  t: z.number().nonnegative(),
  reason: z.string().min(1),
  score: z.number().optional(),
});
export type Alarm = z.infer<typeof AlarmSchema>;

export const MonitorCostSchema = z.object({
  model_calls: z.number().int().nonnegative(),
  input_tokens: z.number().int().nonnegative(),
  output_tokens: z.number().int().nonnegative(),
  wall_time_ms: z.number().nonnegative(),
});
export type MonitorCost = z.infer<typeof MonitorCostSchema>;

export const MonitorRunOutputSchema = z.object({
  run_id: z.string().min(1),
  monitor: z.string().min(1),
  monitor_version: z.string().min(1),
  alarms: z.array(AlarmSchema),
  cost: MonitorCostSchema,
});
export type MonitorRunOutput = z.infer<typeof MonitorRunOutputSchema>;
