import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../lib/projects";

test.beforeEach(async ({ page }) => {
  await page.route("https://**/*", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".driver").first()).toBeVisible();
});
test("consent, mobile clearance, persistence and withdrawal", async ({
  page,
}) => {
  const banner = page.locator(".c-cookies");
  const caption = page.locator(".caption");
  const a = (await banner.boundingBox())!,
    b = (await caption.boundingBox())!;
  expect(a.y >= b.y + b.height || a.y + a.height <= b.y).toBeTruthy();
  const analytics = page.locator("#gtag-init");
  await expect(analytics).toHaveCount(0);
  await page
    .getByRole("button", { name: "Cookie settings", exact: true })
    .click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Decline" }).click();
  await page.reload();
  await expect(banner).toHaveCount(0);
  await page
    .getByRole("button", { name: "Privacy and cookie settings" })
    .click();
  await page.getByRole("button", { name: "Accept" }).click();
  await expect(analytics).toHaveCount(1);
  await page
    .getByRole("button", { name: "Privacy and cookie settings" })
    .click();
  await page.getByRole("button", { name: "Withdraw consent" }).click();
  await expect(analytics).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => localStorage.cookies))
    .toBe("declined");
});
test("keyboard and touch controls", async ({ page, isMobile }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.locator(".location").focus();
  await expect(page.getByRole("tooltip")).toContainText("Local time");
  await page.keyboard.press("Escape");
  await expect(page.locator("#play")).toHaveAccessibleName("Play replay");
  await page.locator("#hit").press("Home");
  await expect(page.locator("#hit")).toHaveAttribute("aria-valuenow", "0");
  await page.locator("#hit").press("ArrowRight");
  await page.locator(".driver").first().focus();
  await expect(page.locator("#telemetry")).toContainText("km/h");
  await page.keyboard.press("Escape");
  if (isMobile) await page.getByRole("button", { name: "Menu" }).tap();
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await page.getByRole("button", { name: "Next plan" }).press("Enter");
  await expect(page.locator(".plan")).toContainText("Leg day");
  for (const detail of await page.locator("details").all()) {
    await detail.locator("summary").press("Enter");
    await expect(detail.locator("p")).toBeVisible();
    await detail.locator("summary").press("Enter");
    await expect(detail.locator("p")).toBeHidden();
  }
  await page.getByRole("button", { name: /^Reporting/ }).click();
  await expect(page.locator("#graphic")).toContainText("3 minutes");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("nav [aria-current]")).toHaveCount(0);
  await page.getByRole("link", { name: "Back to top", exact: true }).click();
  await expect(page.locator("h1")).toBeInViewport();
});
test("all project routes and interactive case studies", async ({ page }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page.locator("main a[href^='/projects/']")).toHaveCount(
    projects.length,
  );
  for (const project of projects) {
    const response = await page.goto("/projects/" + project.slug);
    expect(response?.ok()).toBe(true);
    await expect(page.locator("main")).not.toContainText("TODO");
    await expect(page.locator("h1")).toContainText(project.title);
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
    if (["pit-wall", "apollo-fitness"].includes(project.slug)) {
      const steps = page.locator(".c-flow button");
      await steps.last().click();
      await expect(steps.last()).toHaveAttribute("aria-pressed", "true");
      const control = page
        .locator(".c-preview input,.c-preview select")
        .first();
      const prev = await page.locator(".c-preview").innerText();
      await control.press(
        project.slug === "pit-wall" ? "ArrowLeft" : "ArrowDown",
      );
      await expect
        .poll(() => page.locator(".c-preview").innerText())
        .not.toBe(prev);
    }
  }
});
test("homepage and projects have accessible controls", async ({ page }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  for (const path of [
    "/",
    "/lab",
    "/lab/ai-trends",
    "/projects",
    "/projects/apollo-fitness",
    "/projects/pit-wall",
  ]) {
    await page.goto(path);
    await expect(page.locator(".c-cookies")).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        path,
      )
      .toEqual([]);
  }
});
test("visual baseline", async ({ page }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
  });
  await expect(page).toHaveScreenshot("portfolio.png", { fullPage: true });
});

test("navigation alignment and flag motion", async ({ page, isMobile }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.evaluate(() => document.fonts.ready);
  const alignment = await page.locator("nav").evaluate((nav, mobile) => {
    const bar = nav.getBoundingClientRect();
    const item = nav
      .querySelector(mobile ? ".menu-toggle svg" : "#sections")!
      .getBoundingClientRect();
    return mobile
      ? item.y + item.height / 2 - (bar.y + bar.height / 2)
      : item.x + item.width / 2 - innerWidth / 2;
  }, isMobile);
  expect(Math.abs(alignment)).toBeLessThan(1);
  const flag = page.locator(".stripe");
  await expect(flag).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(flag).toHaveCSS("animation-iteration-count", "infinite");
  const frame = await page.locator(".flag").screenshot();
  await expect
    .poll(async () => (await page.locator(".flag").screenshot()).equals(frame))
    .toBe(false);
});
test("navigation stays flush with the viewport over project cards", async ({
  page,
  isMobile,
}) => {
  await page.getByRole("button", { name: "Decline" }).click();
  if (isMobile) await page.setViewportSize({ width: 952, height: 630 });
  const nav = page.locator("nav");
  for (const id of ["work", "impact", "work"]) {
    await page.locator("#" + id).evaluate((section) => {
      window.scrollTo(
        0,
        window.scrollY + section.getBoundingClientRect().top + 180,
      );
    });
    expect((await nav.boundingBox())!.y).toBe(0);
  }
  await page
    .locator(".art")
    .first()
    .evaluate((card) => {
      window.scrollBy(0, card.getBoundingClientRect().bottom - 145);
    });
  await expect(page).toHaveScreenshot("scrolled-header.png", {
    clip: { x: 0, y: 0, width: page.viewportSize()!.width, height: 200 },
  });
});

test("motion and contact feedback", async ({ page, context }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const pause = page.getByRole("button", { name: "Pause replay" });
  await expect(pause).toBeVisible();
  const driver = page.locator(".driver").first();
  const position = await driver.getAttribute("style");
  await expect.poll(() => driver.getAttribute("style")).not.toBe(position);
  await pause.click();
  await page.locator(".location").focus();
  await expect(page.locator(".stripe")).toHaveCSS("animation-name", "wave");
  await page.keyboard.press("Escape");
  const history = page.locator("#history details").first();
  for (const open of [true, false]) {
    const height = await history.evaluate(async (el) => {
      const heights = [el.clientHeight];
      el.querySelector("summary")!.click();
      await new Promise((resolve) => setTimeout(resolve, 150));
      heights.push(el.clientHeight);
      await new Promise((resolve) => setTimeout(resolve, 300));
      return [...heights, el.clientHeight];
    });
    if (!open) height.reverse();
    expect(height[0]).toBeLessThan(height[1]);
    expect(height[1]).toBeLessThan(height[2]);
  }
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.locator(".copy")).toContainText("Copied");
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("arora.aniket@hotmail.com");
});

test("impact rotates while visible and pauses on selection", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Decline" }).click();
  const progress = page.locator(".impact-progress");
  await expect(progress).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(progress).toHaveCSS("animation-play-state", "paused");
  await page
    .locator("#impact")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const panel = page.locator(".impact .split");
  const height = (await panel.boundingBox())!.height;
  for (const label of [
    "Reporting",
    "Maintenance",
    "Incidents",
    "Data extraction",
  ]) {
    await expect(progress).toHaveCSS("animation-play-state", "running");
    await progress.evaluate((el) => el.getAnimations()[0].finish());
    await expect(page.locator("#choices [aria-pressed=true]")).toContainText(
      label,
    );
    expect((await panel.boundingBox())!.height).toBe(height);
  }
  await page.getByRole("button", { name: /^Reporting/ }).click();
  await expect(progress).toHaveCSS("animation-play-state", "paused");
  await page.getByRole("button", { name: "Resume impact rotation" }).click();
  await expect(progress).toHaveCSS("animation-play-state", "running");
  await page.getByRole("button", { name: "Pause impact rotation" }).click();
  await expect(progress).toHaveCSS("animation-play-state", "paused");
});
test("featured previews open project details", async ({ page }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await expect(page.locator("#work details")).toHaveCount(0);
  for (const [index, slug] of ["pit-wall", "apollo-fitness"].entries()) {
    await page.locator("#work .art").nth(index).click();
    await expect(page).toHaveURL(new RegExp("/projects/" + slug + "$"));
    await page.goBack();
  }
});

test("security.txt is plain text and renewed before it expires", async ({
  request,
}) => {
  const response = await request.get("/.well-known/security.txt");
  expect(response.headers()["content-type"]).toMatch(
    /^text\/plain; charset=utf-8$/i,
  );
  const expires = (await response.text()).match(/^Expires: (.+)$/m)?.[1];
  const ahead = Date.parse(expires ?? "") - Date.now();
  const day = 86_400_000;
  // RFC 9116 wants Expires less than a year ahead. Failing a month early
  // leaves time to renew it.
  expect(ahead).toBeGreaterThan(30 * day);
  expect(ahead).toBeLessThan(365 * day);
});

test("the Lab exposes the Python behind each result", async ({ page, isMobile }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  if (isMobile) await page.locator(".menu-toggle").click();
  await page.locator('nav [href="#lab"]').click();
  await page.getByText("Explore The Lab").click();
  await expect(page).toHaveURL(/\/lab$/);
  await page.locator(".c-lab-feature").click();
  await expect(page.getByText(/Momentum caught 14 breakouts/)).toBeVisible();
  await page.getByRole("button", {name: "LLM agents"}).click();
  await expect(page.locator(".c-watch .c-tip")).toContainText("1,063");
  await page.getByLabel("Watchlist year").press("ArrowLeft");
  await expect(page.locator(".c-watch .c-tip")).toContainText("276");
  await expect(page.locator(".c-watch").getByText("2025", { exact: true })).toHaveCSS("font-weight", "800");
  const code = page.locator("article code");
  await expect(code).toHaveCount(6);
  for (const block of await code.all()) await expect(block).toBeVisible();
  await expect(page.locator("article details, article [download], article [href*='intent/tweet']")).toHaveCount(0);
  expect((await page.request.get("/lab/ai-trends.ipynb")).status()).toBe(404);
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy code" }).first().click();
  const source = await code.first().textContent();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  await page.getByRole("button", { name: "Play timeline" }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Reveal 2022" }).click();
  await expect(page.getByText("2 of 5 broke out")).toBeVisible();
  await page.getByLabel("Rank by").selectOption("size");
  await expect(page.getByText("0 of 5 broke out")).toBeVisible();
  await page.getByLabel("Stop at").selectOption({ label: "Sep 2023" });
  await page.getByLabel("Rank by").selectOption("momentum");
  await page.getByRole("button", { name: "Reveal 2024" }).click();
  await expect(page.getByText("4 of 5 broke out")).toBeVisible();
  await page.getByLabel(/Minimum growth/).press("ArrowRight");
  await expect(page.getByText("Minimum growth · 55%")).toBeVisible();
  await page.getByLabel("All tracked phrases").selectOption("diffusion models");
  await page.getByRole("button", { name: "2021, 14 papers" }).click();
  await expect(page.locator(".c-study a").first()).toHaveAttribute("href", /^https:\/\/arxiv.org\/abs\/2/);
});
