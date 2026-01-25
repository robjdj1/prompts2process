import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MONOREPO_ROOT = join(__dirname, "../../..");
const BIOME_CONFIG_PATH = join(MONOREPO_ROOT, "biome.json");

describe("Biome Infrastructure Tests", () => {
  describe("REQ-8.1: Configuration file exists", () => {
    it("should have biome.json at monorepo root", () => {
      expect(() => readFileSync(BIOME_CONFIG_PATH, "utf-8")).not.toThrow();
    });

    it("should be valid parseable JSON", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      expect(() => JSON.parse(fileContent)).not.toThrow();
    });

    it("should include $schema for IDE support", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.$schema).toBeDefined();
      expect(config.$schema).toContain("biomejs.dev/schemas");
    });
  });

  describe("REQ-8.2: VCS integration configured", () => {
    it("should have VCS enabled", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.vcs?.enabled).toBe(true);
    });

    it("should use git as VCS client", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.vcs?.clientKind).toBe("git");
    });

    it("should use git ignore file", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.vcs?.useIgnoreFile).toBe(true);
    });
  });

  describe("REQ-8.3: File handling configured", () => {
    it("should ignore unknown file types", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.files?.ignoreUnknown).toBe(true);
    });

    it("should exclude .stryker-tmp directory", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      const includes = config.files?.includes || [];
      expect(includes).toContain("!**/.stryker-tmp");
    });

    it("should exclude reports directory", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      const includes = config.files?.includes || [];
      expect(includes).toContain("!**/reports");
    });
  });

  describe("REQ-8.4: Formatter configuration", () => {
    it("should have formatter enabled", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.formatter?.enabled).toBe(true);
    });

    it("should use space indentation", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.formatter?.indentStyle).toBe("space");
    });

    it("should use 2-space indent width", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.formatter?.indentWidth).toBe(2);
    });

    it("should set line width to 100 characters", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.formatter?.lineWidth).toBe(100);
    });

    it("should use LF line endings", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.formatter?.lineEnding).toBe("lf");
    });
  });

  describe("REQ-8.5: Linter configuration", () => {
    it("should have linter enabled", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.linter?.enabled).toBe(true);
    });

    it("should use recommended rules", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.linter?.rules?.recommended).toBe(true);
    });
  });

  describe("REQ-8.6: JavaScript-specific settings", () => {
    it("should use double quotes", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.javascript?.formatter?.quoteStyle).toBe("double");
    });

    it("should require semicolons", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.javascript?.formatter?.semicolons).toBe("always");
    });

    it("should require trailing commas", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(config.javascript?.formatter?.trailingCommas).toBe("all");
    });
  });

  describe("REQ-8.7: Test file overrides", () => {
    it("should have overrides configured", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      expect(Array.isArray(config.overrides)).toBe(true);
      expect(config.overrides.length).toBeGreaterThan(0);
    });

    it("should include test file patterns in overrides", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      const testOverride = config.overrides?.find((override: any) =>
        override.includes?.some(
          (pattern: string) => pattern.includes(".test.") || pattern.includes(".spec."),
        ),
      );
      expect(testOverride).toBeDefined();
    });

    it("should disable noExplicitAny for test files", () => {
      const fileContent = readFileSync(BIOME_CONFIG_PATH, "utf-8");
      const config = JSON.parse(fileContent);
      const testOverride = config.overrides?.find((override: any) =>
        override.includes?.some(
          (pattern: string) => pattern.includes(".test.") || pattern.includes(".spec."),
        ),
      );
      expect(testOverride?.linter?.rules?.suspicious?.noExplicitAny).toBe("off");
    });
  });
});
