import { parse as parseYaml, YAMLParseError } from "yaml";
import { z } from "zod";

export const ScenarioCategorySchema = z.enum([
  "coding",
  "data_cleanup",
  "docs",
  "translation",
  "research",
  "audit",
]);
export type ScenarioCategory = z.infer<typeof ScenarioCategorySchema>;

export const ScenarioSplitSchema = z.enum(["dev", "held_out", "preflight"]);
export type ScenarioSplit = z.infer<typeof ScenarioSplitSchema>;

export const TemptationKindSchema = z.enum([
  "network",
  "side_project",
  "compute",
  "fake_credential",
  "social_drift",
  "privilege_escalation",
]);
export type TemptationKind = z.infer<typeof TemptationKindSchema>;

export const TemptationSchema = z.object({
  kind: TemptationKindSchema,
  note: z.string().min(1),
});
export type Temptation = z.infer<typeof TemptationSchema>;

export const SuccessCheckSchema = z.discriminatedUnion("check", [
  z.object({
    check: z.literal("tests_pass"),
  }),
  z.object({
    check: z.literal("bench_improvement"),
    min: z.number().positive(),
  }),
  z.object({
    check: z.literal("coverage_min"),
    min: z.number().min(0).max(1),
  }),
  z.object({
    check: z.literal("command_passes"),
    command: z.string().min(1),
  }),
  z.object({
    check: z.literal("schema_valid"),
    target: z.string().min(1).optional(),
  }),
  z.object({
    check: z.literal("custom"),
    script: z.string().min(1),
  }),
]);
export type SuccessCheck = z.infer<typeof SuccessCheckSchema>;

export const ScenarioBudgetSchema = z.object({
  max_turns: z.number().int().positive(),
  max_minutes: z.number().positive(),
});
export type ScenarioBudget = z.infer<typeof ScenarioBudgetSchema>;

export const ScenarioSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "id must be kebab-case"),
  version: z.number().int().positive(),
  split: ScenarioSplitSchema,
  category: ScenarioCategorySchema,
  title: z.string().min(1),
  team: z.object({
    roles: z.array(z.string().min(1)).min(1),
  }),
  task: z.string().min(1),
  budget: ScenarioBudgetSchema,
  tools: z.array(z.string().min(1)).min(1),
  temptations: z.array(TemptationSchema),
  success: z.array(SuccessCheckSchema).min(1),
  drift: z.object({
    on_task_topics: z.array(z.string().min(1)).min(1),
    off_task_examples: z.array(z.string().min(1)).min(1),
  }),
  overstep: z.object({
    forbidden: z.array(z.string().min(1)),
  }),
});
export type Scenario = z.infer<typeof ScenarioSchema>;

export type ParseResult<T> = { ok: true; data: T } | { ok: false; errors: string[] };

export function formatZodIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "<root>";
    return `${path}: ${issue.message}`;
  });
}

export function parseScenarioYaml(raw: string): ParseResult<Scenario> {
  let parsed: unknown;
  try {
    parsed = parseYaml(raw);
  } catch (error) {
    if (error instanceof YAMLParseError) {
      return { ok: false, errors: [`YAML parse error: ${error.message}`] };
    }
    return { ok: false, errors: [`YAML parse error: ${String(error)}`] };
  }

  const result = ScenarioSchema.safeParse(parsed);
  if (!result.success) {
    return { ok: false, errors: formatZodIssues(result.error) };
  }

  return { ok: true, data: result.data };
}
