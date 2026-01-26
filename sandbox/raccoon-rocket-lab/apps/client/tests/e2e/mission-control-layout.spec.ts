import { expect, test } from "@playwright/test";

test.describe("Leaderboard in Mission Control", () => {
  test("leaderboard is visible inside mission control panel", async ({ page }) => {
    await page.goto("/");

    const missionControl = page.getByRole("region", { name: /mission control/i });
    const leaderboard = missionControl.getByText("Leaderboard");

    await expect(leaderboard).toBeVisible();
  });

  test("leaderboard is not in the config panel", async ({ page }) => {
    await page.goto("/");

    const configPanel = page.locator("aside").first();
    const leaderboardInConfig = configPanel.getByText("Leaderboard");

    await expect(leaderboardInConfig).toHaveCount(0);
  });

  test("leaderboard is positioned next to observation window", async ({ page }) => {
    await page.goto("/");

    const observationWindow = page.getByRole("region", { name: /observation window/i });
    const leaderboard = page.getByText("Leaderboard").locator("..");

    const windowBox = await observationWindow.boundingBox();
    const leaderboardBox = await leaderboard.boundingBox();

    expect(windowBox).not.toBeNull();
    expect(leaderboardBox).not.toBeNull();

    if (windowBox && leaderboardBox) {
      // Leaderboard should be horizontally adjacent to observation window (to the right)
      expect(leaderboardBox.x).toBeGreaterThanOrEqual(windowBox.x + windowBox.width - 10);
    }
  });
});

test.describe("Mission Control Layout", () => {
  test("no scrolling in mission control panel", async ({ page }) => {
    await page.goto("/");

    const missionControl = page.getByRole("region", { name: /mission control/i });
    const scrollHeight = await missionControl.evaluate((el) => el.scrollHeight);
    const clientHeight = await missionControl.evaluate((el) => el.clientHeight);

    expect(scrollHeight).toBeLessThanOrEqual(clientHeight);
  });

  test("observation window takes top half of viewport", async ({ page }) => {
    await page.goto("/");

    const observationWindow = page.getByRole("region", { name: /observation window/i });
    const windowBox = await observationWindow.boundingBox();
    const viewportSize = page.viewportSize();

    expect(windowBox).not.toBeNull();
    expect(viewportSize).not.toBeNull();

    if (windowBox && viewportSize) {
      const windowCenterY = windowBox.y + windowBox.height / 2;
      const viewportHalfY = viewportSize.height / 2;

      expect(windowCenterY).toBeLessThan(viewportHalfY);
    }
  });

  test("no overflow in any container", async ({ page }) => {
    await page.goto("/");

    const containers = [
      { selector: ".split-viewport", name: "split viewport" },
      { selector: ".mission-control-panel", name: "mission control panel" },
      { selector: ".config-panel", name: "config panel" },
    ];

    for (const container of containers) {
      const element = page.locator(container.selector).first();
      const count = await element.count();

      if (count > 0) {
        const overflowX = await element.evaluate((el) => window.getComputedStyle(el).overflowX);
        const overflowY = await element.evaluate((el) => window.getComputedStyle(el).overflowY);
        const scrollWidth = await element.evaluate((el) => el.scrollWidth);
        const clientWidth = await element.evaluate((el) => el.clientWidth);
        const scrollHeight = await element.evaluate((el) => el.scrollHeight);
        const clientHeight = await element.evaluate((el) => el.clientHeight);

        expect(overflowX).not.toBe("scroll");
        expect(overflowY).not.toBe("scroll");

        if (overflowX === "hidden" || overflowX === "auto") {
          expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
        }

        if (overflowY === "hidden" || overflowY === "auto") {
          expect(scrollHeight).toBeLessThanOrEqual(clientHeight + 1);
        }
      }
    }

    const body = page.locator("body");
    const bodyScrollHeight = await body.evaluate((el) => el.scrollHeight);
    const bodyClientHeight = await body.evaluate((el) => el.clientHeight);

    expect(bodyScrollHeight).toBeLessThanOrEqual(bodyClientHeight + 1);
  });

  test("rocket preview does not overflow observation window", async ({ page }) => {
    await page.goto("/");

    const rocket = page.getByRole("img", { name: /rocket on launch pad/i });
    const rocketBox = await rocket.boundingBox();

    const window = page.getByRole("region", { name: /observation window/i });
    const windowBox = await window.boundingBox();

    expect(rocketBox).not.toBeNull();
    expect(windowBox).not.toBeNull();

    if (rocketBox && windowBox) {
      expect(rocketBox.y).toBeGreaterThanOrEqual(windowBox.y);
      expect(rocketBox.x).toBeGreaterThanOrEqual(windowBox.x);
      expect(rocketBox.y + rocketBox.height).toBeLessThanOrEqual(
        windowBox.y + windowBox.height + 1,
      );
      expect(rocketBox.x + rocketBox.width).toBeLessThanOrEqual(windowBox.x + windowBox.width + 1);
    }
  });
});
