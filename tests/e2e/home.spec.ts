/**
 * tests/e2e/home.spec.ts
 *
 * End-to-end tests for the landing page.
 * Requires a running Next.js dev server (handled by playwright.config.ts webServer).
 */
import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("renders the hero heading", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1 }),
    ).toBeVisible();
  });

  test("shows the brand name in the header", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /localmarket/i })).toBeVisible();
  });

  test("navigation links are present", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Products" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Shops" })).toBeVisible();
  });

  test("Sign In link is present", async ({ page }) => {
    await page.goto("/");
    // There may be one (desktop) or two (desktop + mobile) Sign In links
    await expect(page.getByRole("link", { name: "Sign In" }).first()).toBeVisible();
  });

  test("skip-to-content link focuses on activation", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skipLink = page.locator("a.skip-to-content");
    await expect(skipLink).toBeFocused();
  });

  test("footer is present", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });

  test("mobile menu opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const menuButton = page.getByRole("button", { name: /open menu/i });
    await menuButton.click();
    await expect(page.locator("#mobile-menu")).toBeVisible();
    const closeButton = page.getByRole("button", { name: /close menu/i });
    await closeButton.click();
    await expect(page.locator("#mobile-menu")).not.toBeVisible();
  });
});

