import { test, expect } from "@playwright/test";

test.describe("Authentication Pages and Navigation", () => {
  test("renders registration page with all required accessible fields", async ({
    page,
  }) => {
    await page.goto("/register");

    await expect(
      page.getByRole("heading", { name: /create your account/i }),
    ).toBeVisible();

    await expect(page.getByLabel(/full name/i)).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByLabel(/^password$/i)).toBeVisible();
    await expect(page.getByLabel(/confirm password/i)).toBeVisible();

    const submitBtn = page.getByRole("button", { name: /create account/i });
    await expect(submitBtn).toBeVisible();
  });

  test("renders sign-in page with email and password inputs", async ({
    page,
  }) => {
    await page.goto("/sign-in");

    await expect(
      page.getByRole("heading", { name: /sign in to your account/i }),
    ).toBeVisible();

    await expect(page.getByLabel(/email address/i)).toBeVisible();
    await expect(page.getByLabel(/^password$/i)).toBeVisible();

    const submitBtn = page.getByRole("button", { name: /sign in/i });
    await expect(submitBtn).toBeVisible();
  });

  test("allows navigation from sign-in to register and back", async ({
    page,
  }) => {
    await page.goto("/sign-in");
    await page.getByRole("link", { name: /create an account/i }).click();

    await expect(page).toHaveURL(/.*register/);

    await page.getByRole("link", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/.*sign-in/);
  });

  test("redirects unauthenticated user accessing protected test route to sign-in", async ({
    page,
  }) => {
    await page.goto("/protected-test");
    await expect(page).toHaveURL(/.*sign-in.*callbackUrl=%2Fprotected-test/);
  });

  test("displays live password policy validation feedback", async ({
    page,
  }) => {
    await page.goto("/register");

    const passwordInput = page.getByLabel(/^password$/i);
    await passwordInput.fill("weak");

    await expect(page.locator("#password-rules")).toBeVisible();
    await expect(page.locator("text=8+ characters")).toBeVisible();
  });
});

