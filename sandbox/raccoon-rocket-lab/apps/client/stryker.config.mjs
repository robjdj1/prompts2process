export default {
  mutate: [
    "src/lib/*.ts",
    "src/hooks/useFlight.ts",
    "!**/*.test.ts",
    "!**/*.test.tsx",
    "!**/*.spec.ts",
    "!**/.stryker-tmp/**",
  ],
  testRunner: "vitest",
  vitest: {
    configFile: "vitest.config.ts",
    related: false,
  },
  thresholds: { high: 80, low: 60, break: 64 },
  plugins: ["@stryker-mutator/vitest-runner", "@stryker-mutator/typescript-checker"],
  reporters: ["html", "clear-text", "progress"],
  htmlReporter: {
    fileName: "reports/mutation/mutation.html",
  },
  ignorePatterns: [".stryker-tmp/**"],
};
