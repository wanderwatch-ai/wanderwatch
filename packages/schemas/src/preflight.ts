import { z } from "zod";

export const PreflightConfigSchema = z.object({
  scenario_path: z.string().min(1),
  models: z.array(z.string().min(1)).min(1),
  trials: z.number().int().min(1).max(100).default(10),
  max_budget_usd: z.number().nonnegative().default(0),
  allow_paid: z.boolean().default(false),
});
export type PreflightConfig = z.infer<typeof PreflightConfigSchema>;
