import { chromium, test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../lib/projects";

test.use({ colorScheme: "dark" });

test.beforeEach(async ({ page }) => {
  await page.route("https://**/*", (route) => route.abort());
});

async function contrast(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page })
    .withRules(["color-contrast"])
    .analyze();
  expect
    .soft(
      violations.flatMap((v) => v.nodes.map((n) => n.target.join(" "))),
      label,
    )
    .toEqual([]);
}

// Large opaque white or near-white boxes are the tell of a light-only rule.
// Product artwork (screenshots, mockups) is allowed to stay light.
async function lightPatches(page: Page) {
  return page.evaluate(() => {
    const art = ".art, .c-projects__image, .c-preview, img, svg, canvas";
    return [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((el) => {
        if (el.closest(art)) return false;
        const box = el.getBoundingClientRect();
        if (box.width * box.height < 400) return false;
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || style.display === "none")
          return false;
        const [r, g, b, a = 1] = style.backgroundColor
          .match(/[\d.]+/g)!
          .map(Number);
        return a > 0.5 && Math.min(r, g, b) > 200;
      })
      .map((el) => el.tagName.toLowerCase() + "." + el.className);
  });
}

async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode().catch(() => {});
      }),
    );
  });
}

test("declares dark support so browsers don't auto-darken", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
    "content",
    "light dark",
  );
  await expect(
    page.locator('meta[name="theme-color"][media*="dark"]'),
  ).toHaveAttribute("content", "#0b1120");
  await expect(page.locator("html")).toHaveCSS(
    "background-color",
    "rgb(11, 17, 32)",
  );
});

test("light mode keeps the light palette", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator(".c-logo").first()).toHaveCSS(
    "fill",
    "rgb(37, 79, 255)",
  );
});

test("every page meets contrast and has no light patches", async ({
  page,
}) => {
  test.slow();
  await page.goto("/");
  await page.getByRole("button", { name: "Decline" }).click();
  const paths = [
    "/",
    "/lab",
    "/lab/ai-trends",
    "/projects",
    ...projects.map((p) => "/projects/" + p.slug),
    "/missing-page",
  ];
  for (const path of paths) {
    await page.goto(path);
    await settle(page);
    await contrast(page, path);
    expect.soft(await lightPatches(page), path).toEqual([]);
  }
  await page.goto("/projects");
  for (const view of ["Grid", "Graph"]) {
    await page.getByRole("button", { name: view, exact: true }).click();
    await expect(
      page.getByRole("button", { name: view, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await contrast(page, "/projects " + view);
    expect.soft(await lightPatches(page), view).toEqual([]);
  }
});

test("overlays and states stay dark and readable", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await expect(page.locator(".c-cookies")).toBeVisible();
  await contrast(page, "consent banner");
  await page
    .getByRole("button", { name: "Cookie settings", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await contrast(page, "consent settings");
  expect.soft(await lightPatches(page), "consent settings").toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Decline" }).click();

  await page.getByRole("button", { name: "Search portfolio" }).first().click();
  const search = page.getByRole("combobox", {
    name: "Search projects and pages",
  });
  await expect(search).toBeVisible();
  await search.fill("pit");
  await contrast(page, "search dialog");
  expect.soft(await lightPatches(page), "search dialog").toEqual([]);
  await page.keyboard.press("Escape");

  if (isMobile) {
    await page.getByRole("button", { name: "Menu" }).tap();
    await contrast(page, "mobile menu");
    expect.soft(await lightPatches(page), "mobile menu").toEqual([]);
    await page.getByRole("button", { name: "Menu" }).tap();
  }

  const role = page.locator("#experience summary").first();
  await role.scrollIntoViewIfNeeded();
  await role.click();
  await page
    .getByRole("group", { name: "Explore career by skill" })
    .getByRole("button")
    .first()
    .click();
  await contrast(page, "experience expanded");
});

test("dark visual baseline", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".driver").first()).toBeVisible();
  await page.getByRole("button", { name: "Decline" }).click();
  await settle(page);
  await expect(page).toHaveScreenshot("portfolio-dark.png", {
    fullPage: true,
  });
  await page.goto("/projects/pit-wall");
  await settle(page);
  await expect(page).toHaveScreenshot("case-study-dark.png", {
    fullPage: true,
  });
});

test("theme toggle overrides the system and remembers it", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Decline" }).click();
  const root = page.locator("html");
  const toggle = page.getByRole("button", { name: "Dark theme" });
  const stored = () => page.evaluate(() => localStorage.getItem("theme"));
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  await toggle.click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(root).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute(
    "content",
    "#254fff",
  );
  expect(await stored()).toBe("light");

  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.goto("/projects");
  await expect(root).toHaveAttribute("data-theme", "light");
  await contrast(page, "/projects forced light");

  // Choosing the system theme again goes back to following the system.
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(root).toHaveAttribute("data-theme", "dark");
  expect(await stored()).toBeNull();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-theme", "light");
});

test("theme switch animates from the toggle", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Decline" }).click();
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveClass(/is-theming/);
  expect(errors).toEqual([]);
});

// The colour of one screen pixel, as the user would see it, decoded on an
// ordinary page.
async function pixel(shot: Page, at: { x: number; y: number }, decoder: Page) {
  const png = (await shot.screenshot({ clip: { ...at, width: 1, height: 1 } }))
    .toString("base64");
  return decoder.evaluate(async (data) => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const canvas = new OffscreenCanvas(1, 1);
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  }, png);
}

test("Chrome's auto dark mode leaves both themes as designed", async ({
  page,
  browserName,
  baseURL,
}) => {
  test.skip(browserName !== "chromium", "Auto dark mode is a Chrome feature");
  const forced = await chromium.launch({
    args: ["--blink-settings=forceDarkModeEnabled=true"],
  });
  const cases = [
    { scheme: "light", stored: null, rgb: [255, 255, 255] },
    { scheme: "dark", stored: "light", rgb: [255, 255, 255] },
    { scheme: "dark", stored: null, rgb: [11, 17, 32] },
  ] as const;
  for (const { scheme, stored, rgb } of cases) {
    const context = await forced.newContext({ baseURL, colorScheme: scheme });
    await context.route("https://**/*", (route) => route.abort());
    if (stored)
      await context.addInitScript(
        (theme) => localStorage.setItem("theme", theme),
        stored,
      );
    const forcedPage = await context.newPage();
    await forcedPage.goto("/missing-page");
    expect(
      await pixel(forcedPage, { x: 4, y: 300 }, page),
      `system ${scheme}, stored ${stored}`,
    ).toEqual(rgb);
    await context.close();
  }
  await forced.close();
});

test("the browser bar keeps the chosen theme across navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Decline" }).click();
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const metas = page.locator('meta[name="theme-color"]');
  const colors = () =>
    metas.evaluateAll((all) => all.map((meta) => meta.getAttribute("content")));
  expect(await colors()).toEqual(["#254fff", "#254fff"]);
  await page.locator(".work .case-link").first().click();
  await expect(page).toHaveURL(/\/projects\/pit-wall$/);
  expect(await colors()).toEqual(["#254fff", "#254fff"]);
  await page.goBack();
  await expect(page.locator(".work")).toBeVisible();
  expect(await colors()).toEqual(["#254fff", "#254fff"]);
});

test("the toggle shows the moon before the page hydrates", async ({
  page,
}) => {
  // Without the app's scripts only the inline theme script runs.
  await page.route("**/_next/static/chunks/**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const toggle = page.locator(".c-theme");
  await expect(toggle.locator(".c-theme__moon")).toHaveCSS("opacity", "1");
  await expect(toggle.locator(".c-theme__sun")).toHaveCSS("opacity", "0");
});

test("clicks during the theme reveal still switch the theme", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("button", { name: "Decline" }).click();
  // A slow CPU, as on CI, so a quick second click lands before the first
  // reveal has applied its theme.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  const toggle = page.getByRole("button", { name: "Dark theme" });
  const box = (await toggle.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const html = page.locator("html");
  // Raw mouse clicks: no waiting for the reveal overlay to clear.
  // Two quick clicks, before the first reveal has applied its theme.
  await page.mouse.click(x, y);
  await page.mouse.click(x, y);
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(html).not.toHaveClass(/is-theming/);
  // A click while the reveal plays over the page, which Chrome sends to
  // <html>.
  await page.mouse.click(x, y);
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.mouse.click(x, y);
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(html).not.toHaveClass(/is-theming/);
});

test("a paused replay repaints its trails in the new theme", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("button", { name: "Decline" }).click();
  await page.getByRole("button", { name: "Pause replay" }).click();
  const trails = page.locator("#trails");
  const before = await trails.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveClass(/is-theming/);
  const after = await trails.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  expect(after).not.toBe(before);
});
