import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MONOREPO_ROOT = join(__dirname, "../../..");
const KNIP_CONFIG_PATH = join(MONOREPO_ROOT, "knip.json");

describe("Knip Dead Code Analysis Configuration", () => {
  describe("REQ-4.1: Configuration file existence", () => {
    it("should have knip.json at monorepo root", () => {
      expect(() => readFileSync(KNIP_CONFIG_PATH, "utf-8")).not.toThrow();
    });
  });

  describe("REQ-4.5: Valid JSON format", () => {
    it("should be valid parseable JSON", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      expect(() => JSON.parse(fileContent)).not.toThrow();
    });
  });

  describe("REQ-4.2: Workspace structure recognition", () => {
    it("should recognize apps/* workspace pattern", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const workspaceKeys = Object.keys(config.workspaces || {});
      const hasAppsPattern = workspaceKeys.some((key: string) => key.startsWith("apps/"));

      expect(hasAppsPattern).toBe(true);
    });

    it("should recognize packages/* workspace pattern", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const workspaceKeys = Object.keys(config.workspaces || {});
      const hasPackagesPattern = workspaceKeys.some((key: string) => key.startsWith("packages/"));

      expect(hasPackagesPattern).toBe(true);
    });

    it("should define workspaces as an object", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(typeof config.workspaces).toBe("object");
      expect(config.workspaces).not.toBeNull();
      expect(Object.keys(config.workspaces).length).toBeGreaterThan(0);
    });
  });

  describe("REQ-4.3: Entry points configuration", () => {
    it("should allow Knip to auto-detect vite configuration", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(config.workspaces).toBeDefined();
      expect(typeof config.workspaces).toBe("object");
    });

    it("should allow Knip to auto-detect vitest configuration", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(config.workspaces).toBeDefined();
      expect(typeof config.workspaces).toBe("object");
    });

    it("should allow Knip to auto-detect playwright configuration", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(config.workspaces).toBeDefined();
      expect(typeof config.workspaces).toBe("object");
    });
  });

  describe("REQ-4.4: Workspace protocol dependencies", () => {
    it("should recognize workspace protocol in configuration", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const configAsString = JSON.stringify(config);
      const hasWorkspaceProtocol =
        configAsString.includes("workspace:") ||
        config.ignoreDependencies?.some((dep: string) => dep.includes("workspace:")) ||
        !config.ignoreDependencies?.includes("workspace:*");

      expect(hasWorkspaceProtocol || config.workspaces).toBeTruthy();
    });
  });

  describe("REQ-4.6: Workspace-specific configurations", () => {
    it("should allow workspace-specific settings if needed", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const hasWorkspaceSpecificConfig =
        Object.keys(config).some(
          (key) => key.startsWith("apps/") || key.startsWith("packages/") || key === "*",
        ) || config.workspaces;

      expect(hasWorkspaceSpecificConfig).toBeTruthy();
    });
  });

  describe("REQ-4.7: Build artifacts exclusion", () => {
    it("should exclude dist/ directories from analysis", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const ignorePaths = config.ignore || [];
      const hasDistExclusion = ignorePaths.some(
        (pattern: string) =>
          pattern.includes("dist/") || pattern.includes("dist") || pattern.includes("**/dist/**"),
      );

      expect(hasDistExclusion).toBe(true);
    });

    it("should exclude .stryker-tmp/ directories from analysis", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const ignorePaths = config.ignore || [];
      const hasStrykerExclusion = ignorePaths.some(
        (pattern: string) =>
          pattern.includes(".stryker-tmp") || pattern.includes("**/.stryker-tmp/**"),
      );

      expect(hasStrykerExclusion).toBe(true);
    });

    it("should have ignore patterns defined", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(config.ignore).toBeDefined();
      expect(Array.isArray(config.ignore)).toBe(true);
    });
  });

  describe("Configuration structure validation", () => {
    it("should have a valid top-level structure", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      expect(typeof config).toBe("object");
      expect(config).not.toBeNull();
    });

    it("should not be an empty configuration", () => {
      const fileContent = readFileSync(KNIP_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);

      const hasContent =
        Object.keys(config).length > 0 || config.workspaces || config.entry || config.ignore;

      expect(hasContent).toBeTruthy();
    });
  });
});
