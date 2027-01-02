import { test, expect } from "@playwright/test";
import { experiment } from "../lib/lab";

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
  const options = page.getByRole("listbox", { name: "Portfolio results" }).getByRole("option");
  await expect(options.first()).toHaveText("Financial forecasting");
  await expect(options.filter({ hasText: experiment.title })).toHaveCount(1);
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

test("interactive biography and career", async ({ page, isMobile }) => {
  await page.locator(".location").click();
  await expect(page.locator(".city-map")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".keyword").first().click();
  await expect(page.getByRole("tooltip")).toContainText("forecast");
  // The colour photo is lit by a circle: hovering lights it on desktop;
  // on touch it starts lit (here, with reduced motion) and a tap puts it out.
  const reveal = page.locator("#portrait img + img");
  const dark = /circle\(0(px|%)/;
  const clip = () => reveal.evaluate((img) => getComputedStyle(img).clipPath);
  if (isMobile) {
    await expect.poll(clip).not.toMatch(dark);
    await page.locator("#portrait").tap();
    await expect.poll(clip).toMatch(dark);
  } else {
    await expect.poll(clip).toMatch(dark);
    await page.locator("#portrait").hover();
    await expect.poll(clip).not.toMatch(dark);
  }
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

test("on touch the portrait lights up once it scrolls into view", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Fine pointers light it on hover instead.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  const portrait = page.locator("#portrait");
  await expect(portrait).toHaveAttribute("data-lit", "false");
  await portrait.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(portrait).toHaveAttribute("data-lit", "true");
});

test("the race preview wraps from the last lap back to lap 1", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const lap = page.locator(".race-lap");
  await page.getByLabel("Race lap").press("End");
  await expect(lap).toContainText("Lap 8 / 8");
  // Let the slider's own animation settle before the hover lap starts.
  await page.waitForTimeout(500);
  await page.locator(".work .art").first().hover();
  await expect(lap).toContainText("Lap 1 / 8");
  expect(errors).toEqual([]);
});

test("the workout demo keeps cycling and never completes the plan", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  const card = page.locator(".art.mint");
  const ring = page.locator(".progress-ring");
  await card.scrollIntoViewIfNeeded();
  await expect(ring).toContainText("1/6");
  // Each hover ticks one exercise; one short of the end it starts over.
  for (const step of ["2/6", "3/6", "4/6", "5/6", "0/6", "1/6"]) {
    await page.waitForTimeout(600);
    await card.hover();
    await expect(ring).toContainText(step);
    await page.mouse.move(0, 0);
  }
});

test("a card peeking in at the bottom of the screen is already shown", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  const card = page.locator(".work .grid > div").first();
  await expect(card).toHaveAttribute("data-reveal", "ready");
  const top = await card.evaluate(
    (el) => el.getBoundingClientRect().top + scrollY,
  );
  await page.evaluate(
    (y) => scrollTo({ top: y - innerHeight + 40, behavior: "instant" }),
    top,
  );
  await expect(card).toHaveAttribute("data-reveal", "in");
});

test("going back to the work section never hides its cards", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.locator(".work .case-link").first().scrollIntoViewIfNeeded();
  await page.locator(".work .case-link").first().click();
  await expect(page).toHaveURL(/\/projects\/pit-wall$/);
  // Record every card that gets hidden for an entrance after going back.
  await page.evaluate(() => {
    const armed: Element[] = ((window as { armed?: Element[] }).armed = []);
    new MutationObserver((records) => {
      for (const { target } of records)
        if ((target as HTMLElement).dataset.reveal === "ready")
          armed.push(target as Element);
    }).observe(document.body, {
      subtree: true,
      attributeFilter: ["data-reveal"],
    });
  });
  await page.goBack();
  await expect(page.locator(".work .case-link").first()).toBeInViewport();
  await page.waitForTimeout(500);
  // Arming a card below the screen is fine; arming one on screen hid it.
  const hidden = await page.evaluate(() =>
    ((window as { armed?: Element[] }).armed ?? [])
      .filter((card) => {
        const box = card.getBoundingClientRect();
        return box.bottom > 0 && box.top < innerHeight;
      })
      .map((card) => card.querySelector("h3")?.textContent),
  );
  expect(hidden).toEqual([]);
});

test("printing the home page shows every work card", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  const card = page.locator(".work .grid > div").first();
  await expect(card).toHaveAttribute("data-reveal", "ready");
  await page.emulateMedia({ media: "print" });
  for (const part of await card
    .locator(":scope > :is(.art, .row, p, .case-link), .mini")
    .all())
    await expect(part).toHaveCSS("opacity", "1");
});
