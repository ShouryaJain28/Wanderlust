const { test, expect } = require("@playwright/test");
const mongoose = require("mongoose");

test("signup persists, auto-login works, and logout clears authentication", async ({ page }) => {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const username = `runtime_${suffix}`;
  const password = "TestPassword123!";

  await mongoose.connect(process.env.ATLASDB_URL);
  await mongoose.connection.collection("users").deleteOne({ username });

  try {
    await page.goto("/signup");
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Email").fill(`${username}@example.com`);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "SignUp" }).click();

    await expect(page).toHaveURL(/\/listings$/);
    await expect(page.getByRole("link", { name: "Logout" }).first()).toBeVisible();

    const persisted = await mongoose.connection.collection("users").findOne({ username });
    expect(persisted).not.toBeNull();

    await page.goto("/logout");
    await expect(page).toHaveURL(/\/listings$/);

    await page.goto("/listings/new");
    await expect(page).toHaveURL(/\/login$/);
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL(/\/listings\/new$/);
    await expect(page.getByRole("heading", { name: "Create New Listing" })).toBeVisible();
  } finally {
    await mongoose.connection.collection("users").deleteOne({ username });
    await mongoose.disconnect();
  }
});
