import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const currentDir = dirname(fileURLToPath(import.meta.url));
const configRoot = join(currentDir, "../../../");
const PLAYWRIGHT_CONFIG_PATH = join(configRoot, "playwright.config.ts");

describe("Playwright Infrastructure Tests", () => {
  describe("REQ-9.1: Configuration file exists", () => {
    it("should have playwright.config.ts at apps/client root", () => {
      expect(() => readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8")).not.toThrow();
    });

    it("should import defineConfig from @playwright/test", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/import.*defineConfig.*from.*@playwright\/test/);
    });

    it("should export default config using defineConfig", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/export\s+default\s+defineConfig\(/);
    });
  });

  describe("REQ-9.2: Test directory configuration", () => {
    it("should configure testDir to point to e2e tests", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/testDir\s*:\s*["']\.\/tests\/e2e["']/);
    });
  });

  describe("REQ-9.3: Timeout configuration", () => {
    it("should define global test timeout", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/timeout\s*:\s*\d+[_,\s]/);
    });

    it("should define expect timeout", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/expect\s*:\s*\{[\s\S]*?timeout\s*:\s*\d+/);
    });
  });

  describe("REQ-9.4: Browser configuration", () => {
    it("should configure headless mode", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/headless\s*:\s*true/);
    });

    it("should configure trace retention", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/trace\s*:\s*["']retain-on-failure["']/);
    });
  });

  describe("REQ-9.5: Project configuration", () => {
    it("should define projects array", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/projects\s*:\s*\[/);
    });

    it("should include Chromium browser", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/name\s*:\s*["']chromium["']/);
    });

    it("should use Desktop Chrome device settings", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/devices\[["']Desktop Chrome["']\]/);
    });
  });

  describe("REQ-9.6: Web server configuration", () => {
    it("should configure webServer for auto-starting dev server", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/webServer\s*:\s*\{/);
    });

    it("should use bun run dev command", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/command\s*:\s*[`"].*bun\s+run\s+dev/);
    });

    it("should configure server URL", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/url\s*:\s*BASE_URL/);
    });

    it("should configure server timeout", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/webServer\s*:\s*\{[\s\S]*?timeout\s*:\s*\d+/);
    });

    it("should reuse existing server in non-CI environments", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/reuseExistingServer\s*:\s*!process\.env\.CI/);
    });
  });

  describe("REQ-9.7: Base URL configuration", () => {
    it("should define BASE_URL constant", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/const\s+BASE_URL\s*=/);
    });

    it("should use baseURL in configuration", () => {
      const fileContent = readFileSync(PLAYWRIGHT_CONFIG_PATH, "utf-8");
      expect(fileContent).toMatch(/baseURL\s*:\s*BASE_URL/);
    });
  });
});
