import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".c-cookies").getByText("Decline").click();
});

test("race controls, telemetry, start and restart", async ({ page }) => {
  await page.getByLabel("Replay speed").selectOption("12");
  await page.getByLabel("Replay time").press("End");
  await expect(page.locator("#hit")).toHaveAttribute("aria-valuenow", "100");
  await page.getByLabel("Replay time").press("Home");
  await page.locator(".driver").first().press("Enter");
  await page.locator(".driver").nth(1).press("Enter");
  await expect(page.locator("#telemetry")).toContainText("VER vs LEC");
  await expect(page.locator("#telemetry path[d]")).toHaveCount(2);
  await page.getByLabel("Eau Rouge speed profile").press("Enter");
  await expect(page.locator("#telemetry")).toContainText("minimum");
  await page.locator(".night-mode").click();
  await expect(page.locator(".stage")).toHaveClass(/night/);
  await page.locator(".start-line").click();
  await page.locator(".lights").click();
  await expect(page.locator(".lights")).toContainText("Jump start");
  await page.locator("#play").press("r");
  await expect(page.locator(".lights")).toContainText("Tap when");
});

test("audio preference and searchable command palette", async ({ page }) => {
  const toggle = page.getByRole("button", { name: "Sound effects" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Control+k");
  await page
    .getByRole("combobox", { name: "Search projects and pages" })
    .fill("forecasting");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/projects\/financial-forecasting$/);
  await expect(page.locator("dialog.palette")).toBeHidden();
});

test("explore project grid and graph", async ({ page }) => {
  await page.goto("/projects");
  await page.getByRole("button", { name: "Grid" }).click();
  await expect(page.locator(".archive-cover").first()).toBeVisible();
  await page.getByRole("button", { name: "Graph" }).click();
  const links = page.locator(".network a");
  await expect(links.first()).toBeVisible();
  const count = await links.count();
  await page.getByRole("button", { name: "Python" }).click();
  await expect(links.filter({ hasText: "Apollo" })).toHaveCount(1);
  expect(await links.count()).toBeLessThan(count);
  await page.getByRole("button", { name: "Machine Learning" }).click();
  await expect(links.filter({ hasText: "Predictive" })).toHaveCount(1);
  await page.getByText("Show all projects").click();
  await expect(links).toHaveCount(count);
});

test("interactive biography and career", async ({ page }) => {
  await page.locator(".location").click();
  await expect(page.locator(".city-map")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".keyword").first().click();
  await expect(page.getByRole("tooltip")).toContainText("forecast");
  await page.locator("#portrait input").press("End");
  await expect(page.locator("#portrait input")).toHaveValue("100");
  await page
    .locator(".skills")
    .getByText("Data science", { exact: true })
    .click();
  await expect(page.locator("#history details[open]")).toContainText([
    "Senior Data Scientist",
    "Plotly",
  ]);
  await page.locator(".skills").getByText("Forecasting").click();
  await expect(page.locator("#history details[open]")).toContainText("Prophet");
});

test("project demos and impact simulations", async ({ page }) => {
  await page.getByLabel("Race lap").press("End");
  await page.getByText("Tyres", { exact: true }).click();
  await expect(page.locator("#order")).toContainText("Hard");
  await page.getByText("Only 15 min?").click();
  await page.locator(".exercise").click();
  await page.locator(".exercise").click();
  await expect(page.locator(".exercise")).toContainText("Plan complete");
  await page.getByLabel("Pipeline elapsed time").press("End");
  await expect(page.locator("#graphic")).toContainText("Ready · 65 min");
  await page.locator("#choices button").nth(1).click();
  await page.getByText(/Run query/).click();
  await expect(page.locator("#graphic")).toContainText("Run again");
  await page.locator("#choices button").nth(2).click();
  await page.getByText("Apply patch").click();
  await expect(page.locator(".is-fixed")).toHaveCount(99);
  await page.locator("#choices button").last().click();
  await page.getByText("Connectivity").click();
  await expect(page.locator("#graphic")).toContainText("40%");
});

test("both demos fit the work section at narrow widths", async ({ page }) => {
  for (const width of [320, 390, 650, 980]) {
    await page.setViewportSize({ width, height: 740 });
    const section = (await page.locator("#work").boundingBox())!;
    for (const demo of await page.locator("#work .art").all()) {
      const box = (await demo.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(
        section.x + section.width + 1,
      );
    }
  }
});

test("selected work assembles when scrolled into view", async ({ page }) => {
  const cards = page.locator(".work .grid > div");
  // Reduced motion (the suite default) never hides or animates the cards.
  await expect(cards.first()).not.toHaveAttribute("data-reveal");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(cards.first()).toHaveAttribute("data-reveal", "ready");
  await page.locator("#work .grid").scrollIntoViewIfNeeded();
  await expect(cards.first()).toHaveAttribute("data-reveal", "in");
  await expect(page.locator(".mini")).toHaveCSS("opacity", "1");
  // Once assembled, the previews play their demo: one lap and one exercise.
  await expect(page.locator(".race-lap")).toContainText("Lap 2 / 8");
  await expect(page.locator(".progress-ring")).toContainText("1/6");

  // Leaving through the bottom re-arms the card for the next scroll down.
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(cards.first()).toHaveAttribute("data-reveal", "ready");

  // Cards already on screen when the page loads are never hidden.
  await page.goto("/#work");
  await expect(cards.first()).toBeVisible();
  await expect(cards.first()).not.toHaveAttribute("data-reveal", "ready");
});
