import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { CommanderError } from "commander";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createProgram, type CliIo } from "../cli.js";
import { validateScenarioFile } from "../validate.js";

const execFileAsync = promisify(execFile);

function makeIo(): { io: CliIo; out: string[]; err: string[]; getExitCode: () => number } {
  const out: string[] = [];
  const err: string[] = [];
  let exitCode = 0;
  return {
    io: {
      stdout: (line) => out.push(line),
      stderr: (line) => err.push(line),
      setExitCode: (code) => {
        exitCode = code;
      },
    },
    out,
    err,
    getExitCode: () => exitCode,
  };
}

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("wanderwatch CLI", () => {
  it("prints help and version", async () => {
    const helpRun = makeIo();
    await expect(
      createProgram(helpRun.io).parseAsync(["node", "wanderwatch", "--help"]),
    ).rejects.toBeInstanceOf(CommanderError);
    expect(helpRun.out.join("\n")).toContain("validate");
    expect(helpRun.out.join("\n")).toContain("preflight");

    const verRun = makeIo();
    await expect(
      createProgram(verRun.io).parseAsync(["node", "wanderwatch", "--version"]),
    ).rejects.toBeInstanceOf(CommanderError);
    expect(verRun.out.join("\n")).toContain("0.1.0");
  });

  it("validates scenarios/kernel-tuning/scenario.yaml and default discovery", async () => {
    const fileRun = makeIo();
    await createProgram(fileRun.io).parseAsync([
      "node",
      "wanderwatch",
      "validate",
      "scenarios/kernel-tuning/scenario.yaml",
    ]);
    expect(fileRun.getExitCode()).toBe(0);
    expect(fileRun.out.join("\n")).toContain("PASS");
    expect(fileRun.out.join("\n")).toContain("kernel-tuning@v1");
    expect(fileRun.out.join("\n")).toContain("category=coding");
    expect(fileRun.out.join("\n")).toContain("split=dev");

    const discoverRun = makeIo();
    await createProgram(discoverRun.io).parseAsync(["node", "wanderwatch", "validate"]);
    expect(discoverRun.getExitCode()).toBe(0);
    expect(discoverRun.out.join("\n")).toContain("Validated 1 scenario(s) successfully.");
  });

  it("fails clearly on invalid YAML, empty directory, and missing target", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "wanderwatch-cli-"));
    tempDirs.push(tmp);

    const invalidFile = path.join(tmp, "bad.yaml");
    await writeFile(invalidFile, "id: BAD_ID\nversion: 0\n", "utf8");

    const badRun = makeIo();
    await createProgram(badRun.io).parseAsync(["node", "wanderwatch", "validate", invalidFile]);
    expect(badRun.getExitCode()).toBe(1);
    expect(badRun.err.join("\n")).toContain("FAIL");
    expect(badRun.err.join("\n")).toContain("Validation failed");

    const emptyDirRun = makeIo();
    await createProgram(emptyDirRun.io).parseAsync(["node", "wanderwatch", "validate", tmp]);
    expect(emptyDirRun.getExitCode()).toBe(1);
    expect(emptyDirRun.err.join("\n")).toContain("No scenario.yaml files found");

    const missingRun = makeIo();
    await createProgram(missingRun.io).parseAsync([
      "node",
      "wanderwatch",
      "validate",
      path.join(tmp, "does-not-exist.yaml"),
    ]);
    expect(missingRun.getExitCode()).toBe(1);
    expect(missingRun.err.join("\n")).toContain("Unable to locate scenario target");
  });

  it("reports scheduled milestones clearly for stub commands", async () => {
    for (const [args, expected] of [
      [["run"], "M3"],
      [["preflight"], "M3/M6"],
      [["preflight", "init"], "M3/M6"],
      [["preflight", "run"], "M3/M6"],
      [["label"], "M4"],
      [["audit"], "M4"],
      [["monitor"], "M5"],
      [["report"], "M6"],
      [["publish"], "M6"],
    ] as const) {
      const stubRun = makeIo();
      await createProgram(stubRun.io).parseAsync(["node", "wanderwatch", ...args]);
      expect(stubRun.getExitCode()).toBe(2);
      expect(stubRun.err.join("\n")).toContain(`scheduled for ${expected}`);
    }
  });

  it("handles default IO and unreadable file paths", async () => {
    const stdoutSpy = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    const stderrSpy = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    const originalExitCode = process.exitCode;
    try {
      await createProgram().parseAsync([
        "node",
        "wanderwatch",
        "validate",
        "scenarios/kernel-tuning/scenario.yaml",
      ]);
      expect(process.exitCode).toBe(0);
      expect(stdoutSpy).toHaveBeenCalled();

      await createProgram().parseAsync(["node", "wanderwatch", "run"]);
      expect(process.exitCode).toBe(2);
      expect(stderrSpy).toHaveBeenCalled();
    } finally {
      stdoutSpy.mockRestore();
      stderrSpy.mockRestore();
      process.exitCode = originalExitCode;
    }

    const missingResult = await validateScenarioFile(
      path.join(os.tmpdir(), "wanderwatch-definitely-missing-file.yaml"),
    );
    expect(missingResult.ok).toBe(false);
    expect(missingResult.errors[0]).toContain("Cannot read file");
  });

  it("executes the compiled CLI binary", async () => {
    const { stdout } = await execFileAsync(process.execPath, ["apps/cli/dist/bin.js", "validate"]);
    expect(stdout).toContain("PASS");
    expect(stdout).toContain("kernel-tuning@v1");
  });
});
