import { access, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// NO IMPLEMENTATION ACCESS - Tests verify REQUIREMENTS only
// These are environment validation tests for Stryker configuration
// They ensure the config file exists and has required structure

const currentDir = dirname(fileURLToPath(import.meta.url));
const clientRoot = resolve(currentDir, "../../..");
const configPath = resolve(clientRoot, "stryker.config.mjs");

describe("Stryker Mutation Testing Configuration", () => {
  describe("REQ-1.1: Configuration file exists", () => {
    it("should have stryker.config.mjs at apps/client/stryker.config.mjs", async () => {
      await expect(access(configPath).then(() => true)).resolves.toBe(true);
    });

    it("should be a readable file", async () => {
      const content = await readFile(configPath, "utf-8");
      expect(content.length).toBeGreaterThan(0);
    });
  });

  describe("REQ-1.2: Test runner configuration", () => {
    it("should use Vitest as the test runner", async () => {
      const content = await readFile(configPath, "utf-8");
      expect(content).toMatch(/testRunner\s*:\s*["']vitest["']/);
    });
  });

  describe("REQ-1.3: Vitest runner plugin", () => {
    it("should include @stryker-mutator/vitest-runner plugin", async () => {
      const content = await readFile(configPath, "utf-8");
      expect(content).toMatch(/@stryker-mutator\/vitest-runner/);
    });
  });

  describe("REQ-1.4: TypeScript checker plugin", () => {
    it("should include @stryker-mutator/typescript-checker plugin", async () => {
      const content = await readFile(configPath, "utf-8");
      expect(content).toMatch(/@stryker-mutator\/typescript-checker/);
    });
  });

  describe("REQ-1.5: Package manager configuration", () => {
    it("should specify bun as the package manager", async () => {
      const content = await readFile(configPath, "utf-8");
      expect(content).toMatch(/packageManager\s*:\s*["']bun["']/);
    });
  });

  describe("REQ-1.6: Mutation scope", () => {
    it("should specify which files to mutate", async () => {
      const content = await readFile(configPath, "utf-8");
      expect(content).toMatch(/mutate\s*:/);
    });

    it("should define mutate as an array", async () => {
      const content = await readFile(configPath, "utf-8");
      const mutateMatch = content.match(/mutate\s*:\s*\[/);
      expect(mutateMatch, "mutate field should be an array").not.toBeNull();
    });
  });

  describe("REQ-1.7: HTML reporter", () => {
    it("should include html reporter in reporters array", async () => {
      const content = await readFile(configPath, "utf-8");
      const reportersMatch = content.match(/reporters\s*:\s*\[([^\]]+)\]/s);
      expect(reportersMatch, "should have reporters array").not.toBeNull();

      const reportersContent = reportersMatch?.[1] ?? "";
      expect(reportersContent).toMatch(/["']html["']/);
    });
  });

  describe("REQ-1.8: Report output directory", () => {
    it("should specify htmlReporter reportDir configuration", async () => {
      const content = await readFile(configPath, "utf-8");
      expect(content).toMatch(/htmlReporter\s*:/);
      expect(content).toMatch(/reportDir\s*:/);
    });

    it("should define reportDir as a string path", async () => {
      const content = await readFile(configPath, "utf-8");
      const reportDirMatch = content.match(/reportDir\s*:\s*["']([^"']+)["']/);
      expect(reportDirMatch, "reportDir should be a string path").not.toBeNull();
      expect(reportDirMatch?.[1]?.length).toBeGreaterThan(0);
    });
  });

  describe("REQ-1.9: Test file exclusion", () => {
    it("should exclude test files from mutation", async () => {
      const content = await readFile(configPath, "utf-8");
      const mutateMatch = content.match(/mutate\s*:\s*\[([^\]]+)\]/s);
      expect(mutateMatch, "should have mutate array").not.toBeNull();

      const mutateContent = mutateMatch?.[1] ?? "";
      const hasTestExclusion =
        mutateContent.includes("!**/*.test.") ||
        mutateContent.includes("!**/*.spec.") ||
        mutateContent.match(/!\*\*\/test/);

      expect(hasTestExclusion, "should exclude test files from mutation").toBe(true);
    });
  });

  describe("REQ-1.10: Temporary directory exclusion", () => {
    it("should exclude .stryker-tmp directory from mutation", async () => {
      const content = await readFile(configPath, "utf-8");
      const mutateMatch = content.match(/mutate\s*:\s*\[([^\]]+)\]/s);
      expect(mutateMatch, "should have mutate array").not.toBeNull();

      const mutateContent = mutateMatch?.[1] ?? "";
      expect(mutateContent).toMatch(/!.*\.stryker-tmp/);
    });
  });

  describe("Configuration structure validation", () => {
    it("should export a valid ES module default configuration", async () => {
      const content = await readFile(configPath, "utf-8");
      const hasExport =
        content.includes("export default") ||
        content.includes("module.exports") ||
        content.match(/export\s*\{[^}]*default[^}]*\}/);

      expect(hasExport, "config should export configuration object").toBe(true);
    });

    it("should define all required top-level fields", async () => {
      const content = await readFile(configPath, "utf-8");

      const requiredFields = [
        "testRunner",
        "packageManager",
        "mutate",
        "reporters",
        "htmlReporter",
      ];

      for (const field of requiredFields) {
        expect(content.includes(field), `config should define ${field} field`).toBe(true);
      }
    });
  });
});
