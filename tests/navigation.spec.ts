import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".driver").first()).toBeVisible();
});

test("first visit leaves navigation usable above consent", async ({ page }) => {
  for (const viewport of [
    { width: 390, height: 740 },
    { width: 1024, height: 768 },
  ]) {
    await page.setViewportSize(viewport);
    const header = (await page.locator(".c-header").boundingBox())!;
    const banner = (await page.locator(".c-cookies").boundingBox())!;
    expect(banner.y).toBeGreaterThanOrEqual(header.y + header.height);
    await page.locator(".mail").click({ trial: true });
    if (viewport.width === 390) {
      await page.locator(".menu-toggle").click();
      await page.locator('nav [href="#work"]').click();
      await expect(page).toHaveURL(/#work$/);
      await page.evaluate(() => scrollTo(0, 0));
    }
  }
});

test("work, metrics, replay and beyond navigation", async ({
  page,
  isMobile,
}) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.locator("#hit").press("Home");
  await expect(page.locator("#hit")).toHaveAttribute("aria-valuenow", "0");
  await page.getByText("View my work").click();
  await expect(page.locator("#work h2")).toBeInViewport();
  await expect(page.locator("#choices strong")).toHaveCount(4);
  await page.locator("#choices button").last().click();
  await expect(page.locator("#graphic")).toContainText("200");
  if (isMobile) await page.locator(".menu-toggle").click();
  await page.locator('[href="#beyond"]').click();
  await expect(page.locator('[href="#beyond"]')).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(page.locator("#beyond h2")).toBeInViewport();
});

test("legacy links land on visible content", async ({ page }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  for (const [hash, section] of Object.entries({
    Projects: "work",
    About: "about",
    Experience: "experience",
    Contact: "contact",
    OtherProjects: "work",
    Education: "beyond",
    top: "content",
  })) {
    await page.goto("/#" + hash);
    await expect(
      page.locator("#" + section + " :is(h1,h2)").first(),
    ).toBeInViewport();
  }
});

test("archive cards and enterprise diagrams", async ({ page, request }) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.goto("/projects");
  for (const selector of ['[property="og:image"]', '[name="twitter:image"]']) {
    const url = new URL(
      (await page.locator(selector).getAttribute("content"))!,
    );
    const response = await request.get(url.pathname + url.search);
    expect(response.headers()["content-type"]).toContain("image/png");
  }
  for (const slug of [
    "financial-forecasting",
    "predictive-maintenance",
    "geospatial-analysis",
    "data-pipelines",
  ]) {
    await page.goto("/projects/" + slug);
    const flow = page.locator(".c-flow");
    const detail = page.locator(".c-flow + p");
    const initial = await detail.innerText();
    await flow.locator("button").last().click();
    await expect(detail).not.toHaveText(initial);
  }
});

test("the introduction links to the extraction case study", async ({
  page,
}) => {
  await page.getByText("Decline", { exact: true }).first().click();
  const outcome = page.locator(".hero-result");
  await expect(page.locator(".hero article")).toContainText("10–15 minutes");
  await outcome.click();
  await expect(page).toHaveURL(/projects\/data-pipelines$/);
});

test("race controls leave driver and source targets clear", async ({
  page,
  isMobile,
}) => {
  await page.getByRole("button", { name: "Decline" }).click();
  const norris = page.getByRole("button", { name: /Lando Norris/ });
  if (isMobile) await norris.tap();
  else await norris.click();
  await expect(page.locator("#telemetry")).toContainText("Norris");
  await expect(page.locator(".lights")).toBeHidden();
  await page.setViewportSize({ width: 320, height: 740 });
  await page.getByRole("link", { name: "OpenF1" }).click({ trial: true });
  await page.getByRole("button", { name: "Start race lights" }).click();
  await expect(page.locator(".lights")).toBeVisible();
});

test("search fields match the graph and keyboard selection is exposed", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Decline" }).click();
  await page.goto("/projects");
  await page.getByRole("button", { name: "Graph" }).click();
  const search = page.getByRole("combobox", {
    name: "Search projects and pages",
  });
  const options = page.getByRole("option");
  for (const field of [
    "Machine Learning",
    "Python",
    "Data",
    "Design",
    "Mobile",
    "Web",
  ]) {
    await page
      .locator(".network")
      .getByRole("button", { name: field, exact: true })
      .click();
    const titles = await page.locator(".network a").allTextContents();
    expect(titles.length).toBeGreaterThan(0);
    await page.keyboard.press("Control+k");
    await search.fill(field.toLowerCase());
    await expect(options).toHaveText(titles);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.palette")).toBeHidden();
  }
  await page.keyboard.press("Control+k");
  await search.fill("F1");
  await expect(options).toHaveText(["Pit Wall"]);
  await search.fill("IBM");
  await expect(options).toHaveCount(4);
  await search.press("ArrowDown");
  await expect(search).toHaveAttribute("aria-activedescendant", "result-1");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
  await search.fill("data science");
  await expect(
    options.filter({ hasText: "Financial forecasting" }),
  ).toHaveCount(1);
  await search.fill("no-results-here");
  await expect(search).not.toHaveAttribute("aria-activedescendant", /.+/);
});
