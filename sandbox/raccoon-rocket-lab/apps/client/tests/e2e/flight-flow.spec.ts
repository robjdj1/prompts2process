import { expect, test } from "@playwright/test";

test.describe("Flight Flow - User Journeys", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("user completes full flight journey: design, launch, see results, try again", async ({
    page,
  }) => {
    // User sees they can launch
    await expect(page.getByRole("button", { name: "Launch" })).toBeEnabled();

    // User launches rocket
    await page.getByRole("button", { name: "Launch" }).click();

    // User sees countdown
    const countdown = page.getByLabel("Launch countdown");
    await expect(countdown).toContainText("3");
    await expect(countdown).toContainText("2", { timeout: 2000 });
    await expect(countdown).toContainText("1", { timeout: 2000 });
    await expect(countdown).toContainText("LAUNCH!", { timeout: 2000 });

    // User sees flight animation
    await expect(page.getByRole("img", { name: /rocket flight/i })).toBeVisible({
      timeout: 2000,
    });

    // User sees results with score
    await expect(page.getByText("Score", { exact: true })).toBeVisible({ timeout: 20000 });
    const score1 = await page.getByTestId("flight-score").textContent();
    expect(Number(score1)).toBeGreaterThanOrEqual(0);

    // User can try again
    await page.getByRole("button", { name: /design again/i }).click();
    await expect(page.getByRole("button", { name: "Launch" })).toBeVisible();
  });

  test("user can launch multiple rockets in a session", async ({ page }) => {
    // First flight
    await page.getByRole("button", { name: "Launch" }).click();
    await expect(page.getByText("Score", { exact: true })).toBeVisible({ timeout: 20000 });
    const firstScore = await page.getByTestId("flight-score").textContent();
    expect(Number(firstScore)).toBeGreaterThanOrEqual(0);

    // Return to design
    await page.getByRole("button", { name: /design again/i }).click();

    // Second flight works the same
    await page.getByRole("button", { name: "Launch" }).click();
    await expect(page.getByLabel("Launch countdown")).toContainText("3");
    await expect(page.getByText("Score", { exact: true })).toBeVisible({ timeout: 20000 });
    const secondScore = await page.getByTestId("flight-score").textContent();
    expect(Number(secondScore)).toBeGreaterThanOrEqual(0);
  });

  test("user cannot launch during an active flight", async ({ page }) => {
    await page.getByRole("button", { name: "Launch" }).click();

    // During countdown, user cannot launch again
    await expect(page.getByLabel("Launch countdown")).toContainText("3");
    await expect(page.getByRole("button", { name: "Launch" })).toBeDisabled();
  });

  test("user can adjust fuel and see flight results", async ({ page }) => {
    // User adjusts fuel
    await page.getByLabel("Fuel Amount").fill("50");

    // User launches and sees results
    await page.getByRole("button", { name: "Launch" }).click();
    await expect(page.getByText("Score", { exact: true })).toBeVisible({ timeout: 25000 });
    const score = await page.getByTestId("flight-score").textContent();
    expect(Number(score)).toBeGreaterThanOrEqual(0);
  });

  test("different designs produce different max altitudes", async ({ page }) => {
    // First flight with default settings
    await page.getByRole("button", { name: "Launch" }).click();
    await expect(page.getByText("Max Altitude")).toBeVisible({ timeout: 20000 });

    // Capture first altitude from the Max Altitude row
    const firstAltitudeRow = page.getByText("Max Altitude").locator("..");
    const firstAltitude = await firstAltitudeRow.getByText(/\d+ m/).textContent();

    // Return to design
    await page.getByRole("button", { name: /design again/i }).click();

    // Second flight - significantly different design parameters
    await page.getByRole("button", { name: "3 fins" }).click();
    await page.getByLabel("Fuel Amount").fill("50");
    await page.getByRole("button", { name: "Launch" }).click();
    await expect(page.getByText("Max Altitude")).toBeVisible({ timeout: 25000 });

    // Capture second altitude from the Max Altitude row
    const secondAltitudeRow = page.getByText("Max Altitude").locator("..");
    const secondAltitude = await secondAltitudeRow.getByText(/\d+ m/).textContent();

    // Verify altitudes are valid positive numbers
    const firstNum = Number(firstAltitude?.replace(" m", ""));
    const secondNum = Number(secondAltitude?.replace(" m", ""));
    expect(firstNum).toBeGreaterThan(0);
    expect(secondNum).toBeGreaterThan(0);

    // Different configurations should produce different results
    // (This verifies the simulation varies with design parameters)
    expect(firstAltitude).not.toBe(secondAltitude);
  });
});
