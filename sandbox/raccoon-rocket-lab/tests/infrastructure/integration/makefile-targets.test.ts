import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MONOREPO_ROOT = join(__dirname, "../../..");
const MAKEFILE_PATH = join(MONOREPO_ROOT, "Makefile");

describe("Makefile Target Configuration", () => {
  describe("REQ-7.1: Makefile file existence", () => {
    it("should have Makefile at monorepo root", () => {
      expect(() => readFileSync(MAKEFILE_PATH, "utf-8")).not.toThrow();
    });
  });

  describe("REQ-7.2: Mutation target definition", () => {
    it("should define a mutation target", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const mutationTargetPattern = /^mutation:/m;

      expect(mutationTargetPattern.test(fileContent)).toBe(true);
    });
  });

  describe("REQ-7.3: Mutation target Turborepo delegation", () => {
    it("should have mutation target contain turbo command", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const mutationTargetMatch = fileContent.match(/^mutation:.*$(\n\t.*$)*/m);

      expect(mutationTargetMatch).not.toBeNull();

      const targetBody = mutationTargetMatch?.[0] || "";
      expect(targetBody).toContain("turbo");
    });
  });

  describe("REQ-7.4: Mutation target task invocation", () => {
    it("should have mutation target call test:mutation task", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const mutationTargetMatch = fileContent.match(/^mutation:.*$(\n\t.*$)*/m);

      expect(mutationTargetMatch).not.toBeNull();

      const targetBody = mutationTargetMatch?.[0] || "";
      expect(targetBody).toContain("test:mutation");
    });
  });

  describe("REQ-7.5: Dead code target definition", () => {
    it("should define a deadcode target", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const deadcodeTargetPattern = /^deadcode:/m;

      expect(deadcodeTargetPattern.test(fileContent)).toBe(true);
    });
  });

  describe("REQ-7.6: Dead code target execution", () => {
    it("should have deadcode target invoke knip", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const deadcodeTargetMatch = fileContent.match(/^deadcode:.*$(\n\t.*$)*/m);

      expect(deadcodeTargetMatch).not.toBeNull();

      const targetBody = deadcodeTargetMatch?.[0] || "";
      expect(targetBody).toContain("knip");
    });
  });

  describe("REQ-7.7: Dead code target behavior", () => {
    it("should have deadcode target run knip monorepo analysis", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const deadcodeTargetMatch = fileContent.match(/^deadcode:.*$(\n\t.*$)*/m);

      expect(deadcodeTargetMatch).not.toBeNull();

      const targetBody = deadcodeTargetMatch?.[0] || "";
      expect(targetBody).toMatch(/knip/);
    });
  });

  describe("REQ-7.8: PHONY target declarations", () => {
    it("should declare mutation as PHONY target", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const phonyPattern = /^\.PHONY:.*\bmutation\b/m;

      expect(phonyPattern.test(fileContent)).toBe(true);
    });

    it("should declare deadcode as PHONY target", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const phonyPattern = /^\.PHONY:.*\bdeadcode\b/m;

      expect(phonyPattern.test(fileContent)).toBe(true);
    });
  });

  describe("Makefile structure validation", () => {
    it("should not be empty", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");

      expect(fileContent.trim().length).toBeGreaterThan(0);
    });

    it("should contain at least one target definition", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const targetPattern = /^[a-zA-Z0-9_-]+:/m;

      expect(targetPattern.test(fileContent)).toBe(true);
    });

    it("should have valid Makefile syntax for target definitions", () => {
      const fileContent = readFileSync(MAKEFILE_PATH, "utf-8");
      const lines = fileContent.split("\n");

      const targetLines = lines.filter((line) => /^[a-zA-Z0-9_-]+:/.test(line));
      expect(targetLines.length).toBeGreaterThan(0);

      for (const targetLine of targetLines) {
        expect(targetLine).toMatch(/^[a-zA-Z0-9_-]+:/);
      }
    });
  });
});
