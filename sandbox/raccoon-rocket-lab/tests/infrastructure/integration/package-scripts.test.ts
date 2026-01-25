import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MONOREPO_ROOT = join(__dirname, "../../..");
const ROOT_PACKAGE_JSON_PATH = join(MONOREPO_ROOT, "package.json");
const CLIENT_PACKAGE_JSON_PATH = join(MONOREPO_ROOT, "apps/client/package.json");

describe("Package Scripts Integration Tests", () => {
  describe("REQ-10.1: Root package.json Biome scripts", () => {
    it("should have root package.json file", () => {
      expect(() => readFileSync(ROOT_PACKAGE_JSON_PATH, "utf-8")).not.toThrow();
    });

    it("should have format script", () => {
      const fileContent = readFileSync(ROOT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.format).toBeDefined();
    });

    it("should have check script", () => {
      const fileContent = readFileSync(ROOT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.check).toBeDefined();
    });

    it("should have format script use biome", () => {
      const fileContent = readFileSync(ROOT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.format).toContain("biome");
    });

    it("should have check script use biome", () => {
      const fileContent = readFileSync(ROOT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.check).toContain("biome");
    });
  });

  describe("REQ-10.2: Root package.json lint script", () => {
    it("should have lint script", () => {
      const fileContent = readFileSync(ROOT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.lint).toBeDefined();
    });

    it("should delegate lint to turbo", () => {
      const fileContent = readFileSync(ROOT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.lint).toContain("turbo");
    });
  });

  describe("REQ-10.3: Client package.json E2E testing script", () => {
    it("should have client package.json file", () => {
      expect(() => readFileSync(CLIENT_PACKAGE_JSON_PATH, "utf-8")).not.toThrow();
    });

    it("should have test:e2e script", () => {
      const fileContent = readFileSync(CLIENT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.["test:e2e"]).toBeDefined();
    });

    it("should use playwright test command", () => {
      const fileContent = readFileSync(CLIENT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.["test:e2e"]).toContain("playwright");
    });
  });

  describe("REQ-10.4: Client package.json lint script", () => {
    it("should have lint script", () => {
      const fileContent = readFileSync(CLIENT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.lint).toBeDefined();
    });

    it("should use biome for linting", () => {
      const fileContent = readFileSync(CLIENT_PACKAGE_JSON_PATH, "utf-8");
      const packageJson = JSON.parse(fileContent);
      expect(packageJson.scripts?.lint).toContain("biome");
    });
  });
});
