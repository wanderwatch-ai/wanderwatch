import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { parseScenarioYaml, type Scenario } from "@wanderwatch-ai/schemas";

export interface ScenarioValidationResult {
  filePath: string;
  ok: boolean;
  scenario?: Scenario;
  errors: string[];
}

export async function discoverScenarioFiles(rootDir: string): Promise<string[]> {
  const entries = await readdir(rootDir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const candidate = path.join(rootDir, entry.name, "scenario.yaml");
    try {
      const candidateStat = await stat(candidate);
      if (candidateStat.isFile()) {
        files.push(candidate);
      }
    } catch {
      // Directory does not contain scenario.yaml; skip it.
    }
  }

  return files.sort((a, b) => a.localeCompare(b));
}

export async function validateScenarioFile(filePath: string): Promise<ScenarioValidationResult> {
  let raw: string;
  try {
    raw = await readFile(filePath, "utf8");
  } catch (error) {
    return {
      filePath,
      ok: false,
      errors: [`Cannot read file: ${error instanceof Error ? error.message : String(error)}`],
    };
  }

  const parsed = parseScenarioYaml(raw);
  if (!parsed.ok) {
    return { filePath, ok: false, errors: parsed.errors };
  }

  return { filePath, ok: true, scenario: parsed.data, errors: [] };
}

export async function resolveScenarioTargets(target?: string): Promise<string[]> {
  if (!target) {
    return discoverScenarioFiles(path.join(process.cwd(), "scenarios"));
  }

  const resolved = path.resolve(process.cwd(), target);
  const targetStat = await stat(resolved);
  if (targetStat.isDirectory()) {
    return discoverScenarioFiles(resolved);
  }
  return [resolved];
}
