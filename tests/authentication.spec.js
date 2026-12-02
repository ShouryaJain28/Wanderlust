const { test, expect } = require("@playwright/test");

test("invalid login fails and protected listing creation redirects to login", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("definitely-not-a-real-user");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator(".alert-danger")).toContainText(/Incorrect|invalid|user/i);

  await page.goto("/listings/new");
  await expect(page).toHaveURL(/\/login$/);
});
