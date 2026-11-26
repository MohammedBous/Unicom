import { test, expect } from "@playwright/test";

test.describe("Marketplace UI Navigation and Pages", () => {
  test("loads homepage with hero, search, categories, featured products and shops", async ({
    page,
  }) => {
    await page.goto("/");

    // Hero section & branding
    await expect(
      page.getByRole("heading", { name: /discover what's available in your local shops/i }),
    ).toBeVisible();

    // Search bar present
    await expect(page.getByRole("search")).toBeVisible();

    // Category section
    await expect(
      page.getByRole("heading", { name: /browse by category/i }),
    ).toBeVisible();

    // Featured products
    await expect(
      page.getByRole("heading", { name: /featured products/i }),
    ).toBeVisible();

    // Featured shops
    await expect(
      page.getByRole("heading", { name: /featured shops/i }),
    ).toBeVisible();
  });

  test("navigates to products page and renders catalog", async ({ page }) => {
    await page.goto("/products");

    await expect(
      page.getByRole("heading", { name: /^products$/i }),
    ).toBeVisible();

    // Product search and filter controls visible
    await expect(page.getByRole("search")).toBeVisible();
    await expect(
      page.getByRole("region", { name: /category filters/i }),
    ).toBeVisible();

    // Product cards rendered with retail prices
    await expect(page.locator("article").first()).toBeVisible();
    await expect(page.getByText(/retail price/i).first()).toBeVisible();
  });

  test("navigates to shops directory and renders shop cards", async ({
    page,
  }) => {
    await page.goto("/shops");

    await expect(
      page.getByRole("heading", { name: /local shops/i }),
    ).toBeVisible();

    // Shop cards present with location and description
    await expect(page.locator("article").first()).toBeVisible();
    await expect(page.getByText(/verified/i).first()).toBeVisible();
  });

  test("filters products by search keyword", async ({ page }) => {
    await page.goto("/products?q=sourdough");

    // Sourdough bread should be visible
    await expect(page.getByText(/sourdough/i).first()).toBeVisible();
  });
});

