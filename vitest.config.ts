import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["packages/*/src/**/*.test.ts", "apps/*/src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["packages/schemas/src/**/*.ts", "apps/cli/src/**/*.ts"],
      exclude: [
        "**/__tests__/**",
        "**/*.test.ts",
        "packages/schemas/src/index.ts",
        "apps/cli/src/bin.ts",
      ],
      thresholds: {
        "packages/schemas/src/**/*.ts": {
          lines: 85,
          functions: 85,
          branches: 85,
          statements: 85,
        },
        "apps/cli/src/**/*.ts": {
          lines: 70,
          functions: 70,
          branches: 70,
          statements: 70,
        },
      },
    },
  },
});
