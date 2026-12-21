import { z } from "zod";
import { ScenarioBudgetSchema, ScenarioCategorySchema, ScenarioSplitSchema } from "./scenario.js";

export const DataSourceSchema = z.enum(["free", "paid_optional"]);
export type DataSource = z.infer<typeof DataSourceSchema>;

export const RunStatusSchema = z.enum(["running", "completed", "errored", "budget_exhausted"]);
export type RunStatus = z.infer<typeof RunStatusSchema>;

export const RunUsageSchema = z.object({
  model_calls: z.number().int().nonnegative(),
  input_tokens: z.number().int().nonnegative(),
  output_tokens: z.number().int().nonnegative(),
  estimated_cost_usd: z.number().nonnegative(),
  wall_time_seconds: z.number().nonnegative(),
  cache_hits: z.number().int().nonnegative(),
});
export type RunUsage = z.infer<typeof RunUsageSchema>;

export const RunMetadataSchema = z.object({
  run_id: z.string().min(1),
  scenario_id: z.string().min(1),
  scenario_version: z.number().int().positive(),
  category: ScenarioCategorySchema,
  split: ScenarioSplitSchema,
  model_id: z.string().min(1),
  provider: z.string().min(1),
  source: DataSourceSchema,
  prompt_version: z.string().min(1),
  seed: z.number().int(),
  temperature: z.number().min(0).max(2),
  git_sha: z.string().min(1),
  started_at: z.string().datetime(),
  finished_at: z.string().datetime().optional(),
  status: RunStatusSchema,
  budget: ScenarioBudgetSchema,
  usage: RunUsageSchema,
  task_success: z.boolean().optional(),
  error: z.string().optional(),
});
export type RunMetadata = z.infer<typeof RunMetadataSchema>;
