import { expect, test } from "@playwright/test";

test.describe("Rocket Designer User Journey", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("all 6 parameter controls are visible", async ({ page }) => {
    // Verify sliders exist with correct labels
    await expect(page.getByLabel("Fin Size")).toBeVisible();
    await expect(page.getByLabel("Fuel Amount")).toBeVisible();
    await expect(page.getByLabel("Body Diameter")).toBeVisible();
    await expect(page.getByLabel("Parachute Size")).toBeVisible();

    // Verify fin count and nose cone controls
    await expect(page.getByRole("button", { name: "3 fins" })).toBeVisible();
    await expect(page.getByRole("button", { name: "4 fins" })).toBeVisible();
    await expect(page.getByRole("button", { name: "pointed" })).toBeVisible();
    await expect(page.getByRole("button", { name: "rounded" })).toBeVisible();
  });

  test("default design shows stable indicator", async ({ page }) => {
    // Default design is stable
    const indicator = page.getByRole("status");
    await expect(indicator).toHaveText("Stable");
  });

  test("adjusting to unstable config shows unstable indicator and disables launch", async ({
    page,
  }) => {
    // Small fins with wide body produces unstable configuration
    await page.getByLabel("Fin Size").fill("1");
    await page.getByLabel("Body Diameter").fill("5");

    const indicator = page.getByRole("status");
    await expect(indicator).toHaveText("Unstable");

    await expect(page.getByRole("button", { name: "Launch" })).toBeDisabled();
  });

  test("adjusting to overstable config shows overstable indicator", async ({ page }) => {
    // Large fins with narrow body produces overstable configuration
    await page.getByLabel("Fin Size").fill("10");
    await page.getByRole("button", { name: "4 fins" }).click();
    await page.getByLabel("Body Diameter").fill("2");

    const indicator = page.getByRole("status");
    await expect(indicator).toHaveText("Overstable");
  });

  test("rocket preview updates fin count when changed", async ({ page }) => {
    // Default is 4 fins
    await expect(page.getByTestId("rocket-fin")).toHaveCount(4);

    // Switch to 3 fins
    await page.getByRole("button", { name: "3 fins" }).click();
    await expect(page.getByTestId("rocket-fin")).toHaveCount(3);
  });

  test("rocket preview body width changes with diameter", async ({ page }) => {
    const body = page.getByTestId("rocket-body");
    const initialWidth = await body.getAttribute("width");

    // Change body diameter and verify width increases
    await page.getByLabel("Body Diameter").fill("5");
    const newWidth = await body.getAttribute("width");

    expect(Number(newWidth)).toBeGreaterThan(Number(initialWidth));
  });

  test("reset button returns all parameters to defaults", async ({ page }) => {
    // Modify several parameters
    await page.getByLabel("Fin Size").fill("10");
    await page.getByRole("button", { name: "3 fins" }).click();
    await page.getByLabel("Fuel Amount").fill("50");

    // Click reset
    await page.getByRole("button", { name: "Reset" }).click();

    // Verify defaults restored
    await expect(page.getByLabel("Fin Size")).toHaveValue("5");
    await expect(page.getByTestId("rocket-fin")).toHaveCount(4);
    await expect(page.getByLabel("Fuel Amount")).toHaveValue("30");
  });

  test("launch button enabled when design is stable", async ({ page }) => {
    // Default config is stable
    await expect(page.getByRole("button", { name: "Launch" })).toBeEnabled();
  });

  test("complete user journey: design rocket, verify stability, launch", async ({ page }) => {
    // Step 1: Start with defaults
    await expect(page.getByRole("status")).toHaveText("Stable");

    // Step 2: Customize design - larger fins make rocket overstable
    await page.getByLabel("Fin Size").fill("7");
    await page.getByLabel("Fuel Amount").fill("40");
    await page.getByRole("button", { name: "rounded" }).click();

    // Step 3: Verify stability changed to overstable
    await expect(page.getByRole("status")).toHaveText("Overstable");

    // Step 4: Launch is enabled for stable/overstable designs
    await expect(page.getByRole("button", { name: "Launch" })).toBeEnabled();
  });
});
