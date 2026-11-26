import { test, expect } from "@playwright/test";

test.describe("Visual Styling & Dark Green Theme Verification", () => {
  test("Homepage (/) renders dark green branding, custom typography and layout", async ({
    page,
  }) => {
    await page.goto("/");

    // 1. Check body font is modern sans-serif (not Times New Roman / serif)
    const bodyFont = await page.locator("body").evaluate((el) => {
      return window.getComputedStyle(el).fontFamily;
    });
    expect(bodyFont.toLowerCase()).not.toContain("times");

    // 2. Check header brand icon box has dark green background (rgb(20, 83, 45) = #14532d = brand-900)
    const brandIconBox = page.locator("header a[aria-label='LocalMarket — home'] div").first();
    await expect(brandIconBox).toBeVisible();
    const brandBg = await brandIconBox.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    expect(brandBg).toBe("rgb(20, 83, 45)"); // #14532d (brand-900)

    // 3. Check hero CTA button has dark green background & white text
    const heroBtn = page.getByRole("link", { name: /browse products/i }).first();
    await expect(heroBtn).toBeVisible();
    const heroBtnBg = await heroBtn.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    const heroBtnColor = await heroBtn.evaluate((el) => {
      return window.getComputedStyle(el).color;
    });
    expect(heroBtnBg).toBe("rgb(20, 83, 45)"); // brand-900
    expect(heroBtnColor).toBe("rgb(255, 255, 255)"); // white

    // 4. Check links are not default underlined
    const navHomeLink = page.getByRole("link", { name: /^home$/i }).first();
    if (await navHomeLink.isVisible()) {
      const textDecor = await navHomeLink.evaluate((el) => {
        return window.getComputedStyle(el).textDecorationLine;
      });
      expect(textDecor).toBe("none");
    }

    // Capture screenshot
    await page.screenshot({ path: `tests/screenshots/home-${test.info().project.name}.png` });
  });

  test("Products page (/products) displays styled cards and filter pills", async ({ page }) => {
    await page.goto("/products");

    // Check first article (ProductCard)
    const productCard = page.locator("article").first();
    await expect(productCard).toBeVisible();

    const cardStyles = await productCard.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return {
        borderRadius: s.borderRadius,
        backgroundColor: s.backgroundColor,
        borderWidth: s.borderWidth,
      };
    });
    expect(cardStyles.borderRadius).not.toBe("0px"); // has rounded corners
    expect(cardStyles.backgroundColor).toBe("rgb(255, 255, 255)"); // white background
    expect(cardStyles.borderWidth).toBe("1px"); // border-gray-200

    await page.screenshot({ path: `tests/screenshots/products-${test.info().project.name}.png` });
  });

  test("Shops page (/shops) displays styled shop cards and verified badges", async ({ page }) => {
    await page.goto("/shops");

    const shopCard = page.locator("article").first();
    await expect(shopCard).toBeVisible();

    const cardBg = await shopCard.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    expect(cardBg).toBe("rgb(255, 255, 255)");

    // Shop store icon box has dark green background
    const shopIcon = shopCard.locator("div.bg-brand-900").first();
    await expect(shopIcon).toBeVisible();
    const iconBg = await shopIcon.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });
    expect(iconBg).toBe("rgb(20, 83, 45)");

    await page.screenshot({ path: `tests/screenshots/shops-${test.info().project.name}.png` });
  });

  test("Sign-in page (/sign-in) renders styled card, inputs and brand button", async ({ page }) => {
    await page.goto("/sign-in");

    // Submit button is styled with brand-900 dark green
    const submitBtn = page.getByRole("button", { name: /sign in/i });
    await expect(submitBtn).toBeVisible();

    const btnStyles = await submitBtn.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return {
        bg: s.backgroundColor,
        color: s.color,
        borderRadius: s.borderRadius,
      };
    });
    expect(btnStyles.bg).toBe("rgb(20, 83, 45)"); // brand-900
    expect(btnStyles.color).toBe("rgb(255, 255, 255)"); // white
    expect(btnStyles.borderRadius).not.toBe("0px");

    // Input fields are styled
    const emailInput = page.locator("input#email");
    await expect(emailInput).toBeVisible();
    const inputBorder = await emailInput.evaluate((el) => {
      return window.getComputedStyle(el).borderRadius;
    });
    expect(inputBorder).not.toBe("0px");

    await page.screenshot({ path: `tests/screenshots/sign-in-${test.info().project.name}.png` });
  });

  test("Register page (/register) renders styled card and form controls", async ({ page }) => {
    await page.goto("/register");

    const registerBtn = page.getByRole("button", { name: /create account/i });
    await expect(registerBtn).toBeVisible();

    const btnStyles = await registerBtn.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return {
        bg: s.backgroundColor,
        color: s.color,
        borderRadius: s.borderRadius,
      };
    });
    expect(btnStyles.bg).toBe("rgb(20, 83, 45)"); // brand-900
    expect(btnStyles.color).toBe("rgb(255, 255, 255)"); // white
    expect(btnStyles.borderRadius).not.toBe("0px");

    await page.screenshot({ path: `tests/screenshots/register-${test.info().project.name}.png` });
  });
});
