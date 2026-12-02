const { test, expect } = require("@playwright/test");

test("root route redirects to listings", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/listings$/);
});

test("browse listings and toggle total-after-tax display", async ({ page }) => {
  await page.goto("/listings");

  const cards = page.locator(".listing-card");
  await expect(cards.first()).toBeVisible();

  const price = cards.first().locator(".price");
  const basePrice = await price.getAttribute("data-base");
  await page.locator("#flexSwitchCheckDefault").check();
  await expect(price).toHaveText(String(Math.round(Number(basePrice) * 1.18)));

  await page.locator("#flexSwitchCheckDefault").uncheck();
  await expect(price).toHaveText(String(basePrice));
});
