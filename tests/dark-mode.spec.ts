import { test, expect, type Page } from "@playwright/test";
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
