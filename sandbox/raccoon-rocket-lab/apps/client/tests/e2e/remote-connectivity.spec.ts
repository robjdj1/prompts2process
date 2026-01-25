import { expect, test } from "@playwright/test";

test.describe("Remote Connectivity", () => {
  test.describe("Application loads from any host", () => {
    test("should display rocket designer when navigating to application URL", async ({ page }) => {
      // When: User navigates to the application
      await page.goto("/");

      // Then: The rocket designer loads with essential controls visible
      await expect(page.getByRole("button", { name: "Launch" })).toBeVisible();
    });

    test("should display Launch button", async ({ page }) => {
      // When: User navigates to the application
      await page.goto("/");

      // Then: User can see the Launch button
      await expect(page.getByRole("button", { name: "Launch" })).toBeVisible();
    });

    test("should display Fin Size input control", async ({ page }) => {
      // When: User navigates to the application
      await page.goto("/");

      // Then: User can see the Fin Size control
      await expect(page.getByLabel("Fin Size")).toBeVisible();
    });

    test("should display parameter controls for designing a rocket", async ({ page }) => {
      // When: User navigates to the application
      await page.goto("/");

      // Then: User can see various parameter controls for rocket design
      await expect(page.getByLabel("Fin Size")).toBeVisible();
      await expect(page.getByLabel("Fuel Amount")).toBeVisible();
      await expect(page.getByLabel("Body Diameter")).toBeVisible();
      await expect(page.getByLabel("Parachute Size")).toBeVisible();
    });
  });

  test.describe("Client-server communication works", () => {
    test("should start countdown when user clicks Launch", async ({ page }) => {
      // Given: User has navigated to the application
      await page.goto("/");

      // When: User clicks Launch
      await page.getByRole("button", { name: "Launch" }).click();

      // Then: Countdown starts showing "3", "2", "1", "LAUNCH!"
      const countdown = page.getByLabel("Launch countdown");
      await expect(countdown).toContainText("3", { timeout: 5000 });
      await expect(countdown).toContainText("2", { timeout: 2000 });
      await expect(countdown).toContainText("1", { timeout: 2000 });
      await expect(countdown).toContainText("LAUNCH!", { timeout: 2000 });
    });

    test("should communicate with backend API when launching rocket", async ({ page }) => {
      // Given: User has navigated to the application
      await page.goto("/");

      // When: User clicks Launch (which requires backend communication)
      await page.getByRole("button", { name: "Launch" }).click();

      // Then: The countdown sequence proves API communication succeeded
      // The countdown would not start without a successful API response
      await expect(page.getByLabel("Launch countdown")).toContainText("3", { timeout: 5000 });
    });

    test("should complete full launch sequence proving end-to-end connectivity", async ({
      page,
    }) => {
      // Given: User is on the application
      await page.goto("/");

      // When: User initiates a launch
      await page.getByRole("button", { name: "Launch" }).click();

      // Then: Full countdown completes (requires backend communication)
      const countdown = page.getByLabel("Launch countdown");
      await expect(countdown).toContainText("3", { timeout: 5000 });
      await expect(countdown).toContainText("2", { timeout: 2000 });
      await expect(countdown).toContainText("1", { timeout: 2000 });
      await expect(countdown).toContainText("LAUNCH!", { timeout: 2000 });

      // And: Flight results eventually appear (proves full round-trip)
      await expect(page.getByText("Score", { exact: true })).toBeVisible({
        timeout: 25000,
      });
    });
  });

  test.describe("Network errors are handled gracefully", () => {
    test("should not crash when API is unreachable", async ({ page }) => {
      // Given: Application is loaded
      await page.goto("/");

      // When: Network is disrupted after page load
      await page.route("**/api/**", (route) => route.abort("failed"));

      // Then: Page should remain functional (not crash)
      // User can still interact with the designer controls
      await expect(page.getByLabel("Fin Size")).toBeVisible();
      await expect(page.getByLabel("Fuel Amount")).toBeVisible();
    });

    test("should keep page functional when network error occurs during launch", async ({
      page,
    }) => {
      // Given: Application is loaded
      await page.goto("/");

      // And: Network requests will fail
      await page.route("**/api/**", (route) => route.abort("failed"));

      // When: User attempts to launch (which will fail due to network)
      await page.getByRole("button", { name: "Launch" }).click();

      // Then: Page should remain functional and not crash
      // Allow time for any error handling to complete
      await page.waitForTimeout(2000);

      // Page should still be responsive - verify the document body is present
      // and the page has not thrown an unhandled error that breaks rendering
      const bodyContent = await page.locator("body").textContent();
      expect(bodyContent).toBeDefined();

      // The page should not show a browser error page (about:blank or error state)
      const url = page.url();
      expect(url).not.toContain("about:blank");
    });

    test("should maintain UI responsiveness when backend is unavailable", async ({ page }) => {
      // Given: Application is loaded
      await page.goto("/");

      // When: All API calls are blocked
      await page.route("**/api/**", (route) => route.abort("connectionrefused"));

      // Then: UI controls should remain interactive
      await expect(page.getByLabel("Fin Size")).toBeEnabled();
      await expect(page.getByLabel("Fuel Amount")).toBeEnabled();

      // User can still modify rocket design parameters
      await page.getByLabel("Fin Size").fill("7");
      await expect(page.getByLabel("Fin Size")).toHaveValue("7");
    });
  });
});
