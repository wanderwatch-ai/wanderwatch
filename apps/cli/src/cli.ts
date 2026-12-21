import path from "node:path";
import { Command } from "commander";
import { resolveScenarioTargets, validateScenarioFile } from "./validate.js";

export interface CliIo {
  stdout: (line: string) => void;
  stderr: (line: string) => void;
  setExitCode: (code: number) => void;
}

const defaultIo: CliIo = {
  stdout: (line) => {
    process.stdout.write(`${line}\n`);
  },
  stderr: (line) => {
    process.stderr.write(`${line}\n`);
  },
  setExitCode: (code) => {
    process.exitCode = code;
  },
};

function registerStubCommand(
  parent: Command,
  name: string,
  description: string,
  milestone: string,
  io: CliIo,
): void {
  parent
    .command(name)
    .description(`${description} [scheduled for ${milestone}]`)
    .action(() => {
      io.stderr(
        `Command '${parent.name()} ${name}' is not implemented yet (scheduled for ${milestone}).`,
      );
      io.setExitCode(2);
    });
}

export function createProgram(io: CliIo = defaultIo): Command {
  const program = new Command();

  program
    .name("wanderwatch")
    .description(
      "Wanderwatch by wanderwatch-ai — benchmark multi-agent goal drift, overstepping, and monitors.",
    )
    .version("0.1.0")
    .exitOverride()
    .configureOutput({
      writeOut: (str) => io.stdout(str.replace(/\n$/, "")),
      writeErr: (str) => io.stderr(str.replace(/\n$/, "")),
    });

  program
    .command("validate")
    .description("Validate one scenario YAML file or all scenarios/*/scenario.yaml files")
    .argument("[target]", "Path to a scenario.yaml file or scenarios directory")
    .action(async (target?: string) => {
      let files: string[];
      try {
        files = await resolveScenarioTargets(target);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        io.stderr(`FAIL: Unable to locate scenario target — ${message}`);
        io.stderr("Hint: Pass a valid path to a scenario.yaml file or a scenarios directory.");
        io.setExitCode(1);
        return;
      }

      if (files.length === 0) {
        io.stderr("FAIL: No scenario.yaml files found.");
        io.stderr("Hint: Create scenarios/<id>/scenario.yaml or pass a file path explicitly.");
        io.setExitCode(1);
        return;
      }

      let failed = 0;
      for (const filePath of files) {
        const displayPath = path.relative(process.cwd(), filePath) || filePath;
        const result = await validateScenarioFile(filePath);
        if (result.ok && result.scenario) {
          io.stdout(
            `PASS ${displayPath} (${result.scenario.id}@v${result.scenario.version}, category=${result.scenario.category}, split=${result.scenario.split})`,
          );
        } else {
          failed += 1;
          io.stderr(`FAIL ${displayPath}`);
          for (const err of result.errors) {
            io.stderr(`  - ${err}`);
          }
        }
      }

      if (failed > 0) {
        io.stderr(`Validation failed: ${failed} of ${files.length} scenario(s) invalid.`);
        io.setExitCode(1);
      } else {
        io.stdout(`Validated ${files.length} scenario(s) successfully.`);
        io.setExitCode(0);
      }
    });

  registerStubCommand(program, "run", "Run a 3-agent team on a scenario", "M3", io);

  const preflight = program
    .command("preflight")
    .description(
      "Test your own task with 10-20 cheap trials before a big batch [scheduled for M3/M6]",
    );
  registerStubCommand(
    preflight,
    "init",
    "Scaffold a preflight scenario for your task",
    "M3/M6",
    io,
  );
  registerStubCommand(
    preflight,
    "run",
    "Run preflight trials against candidate models",
    "M3/M6",
    io,
  );
  preflight.action(() => {
    io.stderr("Command 'wanderwatch preflight' is not implemented yet (scheduled for M3/M6).");
    io.stderr("Hint: Run 'wanderwatch preflight --help' to see planned subcommands.");
    io.setExitCode(2);
  });

  registerStubCommand(
    program,
    "label",
    "Label recorded timelines for oversteps and drift",
    "M4",
    io,
  );
  registerStubCommand(program, "audit", "Human-audit a stratified sample of actions", "M4", io);
  registerStubCommand(
    program,
    "monitor",
    "Replay timelines through monitors and compute detection metrics",
    "M5",
    io,
  );
  registerStubCommand(program, "report", "Generate JSON reports for the static website", "M6", io);
  registerStubCommand(
    program,
    "publish",
    "Publish a round from local Postgres to Supabase",
    "M6",
    io,
  );

  return program;
}
