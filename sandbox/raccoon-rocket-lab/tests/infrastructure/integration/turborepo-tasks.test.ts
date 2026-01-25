import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MONOREPO_ROOT = join(__dirname, "../../..");
const TURBO_CONFIG_PATH = join(MONOREPO_ROOT, "turbo.json");

describe("Turborepo Task Configuration", () => {
  describe("REQ-6.1: Configuration file existence", () => {
    it("should have turbo.json at monorepo root", () => {
      expect(() => readFileSync(TURBO_CONFIG_PATH, "utf-8")).not.toThrow();
    });
  });

  describe("REQ-6.2: Valid JSON format", () => {
    it("should be valid parseable JSON", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      expect(() => JSON.parse(fileContent)).not.toThrow();
    });
  });

  describe("REQ-6.3: Mutation testing task definition", () => {
    it("should define a test:mutation task", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(config.tasks).toBeDefined();
      expect(config.tasks["test:mutation"]).toBeDefined();
    });
  });

  describe("REQ-6.4: Mutation testing build dependency", () => {
    it("should have test:mutation task depend on ^build", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const mutationTask = config.tasks?.["test:mutation"];
      expect(mutationTask).toBeDefined();
      expect(mutationTask.dependsOn).toBeDefined();
      expect(mutationTask.dependsOn).toContain("^build");
    });
  });

  describe("REQ-6.5: Mutation testing caching", () => {
    it("should have caching enabled for test:mutation task", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const mutationTask = config.tasks?.["test:mutation"];
      expect(mutationTask).toBeDefined();
      expect(mutationTask.cache).not.toBe(false);
    });
  });

  describe("REQ-6.6: Dead code analysis task definition", () => {
    it("should define a deadcode task", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(config.tasks).toBeDefined();
      expect(config.tasks.deadcode).toBeDefined();
    });
  });

  describe("REQ-6.7: Dead code analysis independence", () => {
    it("should NOT have deadcode task depend on ^build", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const deadcodeTask = config.tasks?.deadcode;
      expect(deadcodeTask).toBeDefined();

      const dependsOn = deadcodeTask.dependsOn || [];
      expect(dependsOn).not.toContain("^build");
    });
  });

  describe("REQ-6.8: Dead code analysis caching disabled", () => {
    it("should have caching disabled for deadcode task", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const deadcodeTask = config.tasks?.deadcode;
      expect(deadcodeTask).toBeDefined();
      expect(deadcodeTask.cache).toBe(false);
    });
  });

  describe("REQ-6.9: Lint task definition", () => {
    it("should define a lint task", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(config.tasks).toBeDefined();
      expect(config.tasks.lint).toBeDefined();
    });
  });

  describe("REQ-6.10: Lint task build dependency", () => {
    it("should have lint task depend on ^build", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const lintTask = config.tasks?.lint;
      expect(lintTask).toBeDefined();
      expect(lintTask.dependsOn).toBeDefined();
      expect(lintTask.dependsOn).toContain("^build");
    });
  });

  describe("Configuration structure validation", () => {
    it("should have a valid top-level structure", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(typeof config).toBe("object");
      expect(config).not.toBeNull();
    });

    it("should have tasks defined as an object", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(typeof config.tasks).toBe("object");
      expect(config.tasks).not.toBeNull();
    });

    it("should not be an empty configuration", () => {
      const fileContent = readFileSync(TURBO_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const hasContent = Object.keys(config).length > 0 || config.tasks;
      expect(hasContent).toBeTruthy();
    });
  });
});
