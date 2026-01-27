import { expect, test } from "@playwright/test";

test.describe("Leaderboard Reset", () => {
  test("clear button clears leaderboard immediately without page refresh", async ({ page }) => {
    await page.goto("/");

    // Launch a rocket to populate the leaderboard
    await page.getByRole("button", { name: "Launch" }).click();

    // Wait for flight to complete (scoreboard shows flight-score)
    await expect(page.getByTestId("flight-score")).toBeVisible({ timeout: 20000 });

    // Verify leaderboard has entries (at least one row)
    const rows = page.locator("table tbody tr");
    await expect(rows.first()).toBeVisible({ timeout: 5000 });
    const initialCount = await rows.count();
    expect(initialCount).toBeGreaterThanOrEqual(1);

    // Setup dialog handler before triggering
    page.once("dialog", (dialog) => dialog.accept());

    // Click clear
    await page.getByRole("button", { name: /clear leaderboard/i }).click();

    // Verify leaderboard shows empty state
    await expect(page.getByText(/no flights yet/i)).toBeVisible({ timeout: 5000 });
  });

  test("clear can be cancelled without affecting leaderboard", async ({ page }) => {
    await page.goto("/");

    // Launch a rocket to populate the leaderboard
    await page.getByRole("button", { name: "Launch" }).click();
    await expect(page.getByTestId("flight-score")).toBeVisible({ timeout: 20000 });

    // Verify leaderboard has entries
    const rows = page.locator("table tbody tr");
    await expect(rows.first()).toBeVisible({ timeout: 5000 });
    const countBefore = await rows.count();

    // Setup dialog handler to dismiss before triggering
    page.once("dialog", (dialog) => dialog.dismiss());

    // Click clear
    await page.getByRole("button", { name: /clear leaderboard/i }).click();

    // Verify leaderboard still shows same number of entries
    await expect(rows).toHaveCount(countBefore);
  });
});
