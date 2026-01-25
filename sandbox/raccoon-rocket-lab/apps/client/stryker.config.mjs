export default {
  packageManager: "bun",
  mutate: [
    "src/lib/*.ts",
    "src/hooks/useFlight.ts",
    "!**/*.test.ts",
    "!**/*.test.tsx",
    "!**/*.spec.ts",
    "!**/.stryker-tmp/**",
  ],
  testRunner: "vitest",
  thresholds: { high: 80, low: 70, break: 70 },
  plugins: ["@stryker-mutator/vitest-runner", "@stryker-mutator/typescript-checker"],
  reporters: ["html", "clear-text", "progress"],
  htmlReporter: {
    reportDir: "reports/mutation",
  },
  ignorePatterns: [
    "**/*.test.ts",
    "**/*.test.tsx",
    "**/*.spec.ts",
    "**/*.spec.tsx",
    "tests/**",
    ".stryker-tmp/**",
  ],
};
