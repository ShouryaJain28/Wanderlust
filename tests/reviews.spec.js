const { test, expect } = require("@playwright/test");
const mongoose = require("mongoose");
const User = require("../models/user");
const Listing = require("../models/listing");
const Review = require("../models/review");

test("review creation, persistence, and author-only deletion work", async ({ page }) => {
  test.setTimeout(120_000);
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const username = `review_${suffix}`;
  const password = "TestPassword123!";
  const comment = `Runtime review ${suffix}`;

  await mongoose.connect(process.env.ATLASDB_URL);
  const user = await User.register(new User({
    username,
    email: `${username}@example.com`,
  }), password);
  const otherUsername = `review_other_${suffix}`;
  await User.register(new User({
    username: otherUsername,
    email: `${otherUsername}@example.com`,
  }), password);
  const listing = await Listing.create({
    title: `Review listing ${suffix}`,
    description: "Temporary runtime validation listing",
    image: { url: "https://example.com/test.jpg", filename: "runtime-test" },
    price: 100,
    location: "London",
    country: "United Kingdom",
    owner: user._id,
    geometry: { type: "Point", coordinates: [-0.1276, 51.5072] },
  });

  try {
    await page.goto("/login");
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();

    await page.goto(`/listings/${listing._id}`, { waitUntil: "domcontentloaded" });
    await page.locator('label[for="first-rate5"]').click({ force: true });
    await page.getByLabel("Comments").fill(comment);
    await page.getByRole("button", { name: "Submit" }).click();

    await expect(page.getByText(comment)).toBeVisible();
    const savedReview = await Review.findOne({ comment, author: user._id });
    expect(savedReview).not.toBeNull();
    const listingAfterReview = await Listing.findById(listing._id);
    expect(listingAfterReview.reviews.map(String)).toContain(String(savedReview._id));

    await page.evaluate(() => fetch("/logout"));
    await page.goto("/login");
    await page.getByLabel("Username").fill(otherUsername);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();
    await page.goto(`/listings/${listing._id}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(`form[action*="/reviews/${savedReview._id}"]`)).toHaveCount(0);

    const deleteRedirected = await page.evaluate(async (url) => {
      const response = await fetch(url, { method: "POST" });
      return response.redirected;
    }, `/listings/${listing._id}/reviews/${savedReview._id}?_method=DELETE`);
    expect(deleteRedirected).toBe(true);
    expect(await Review.findById(savedReview._id)).not.toBeNull();

    await page.evaluate(() => fetch("/logout"));
    await page.goto("/login");
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();
    await page.goto(`/listings/${listing._id}`, { waitUntil: "domcontentloaded" });
    await page.locator(`form[action*="/reviews/${savedReview._id}"] button`).click();
    await expect(page.getByText(comment)).toHaveCount(0);
    expect(await Review.findById(savedReview._id)).toBeNull();
    expect((await Listing.findById(listing._id)).reviews).toHaveLength(0);
  } finally {
    await Listing.findByIdAndDelete(listing._id);
    await User.deleteOne({ _id: user._id });
    await User.deleteOne({ username: otherUsername });
    await mongoose.disconnect();
  }
});
