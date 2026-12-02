const { test, expect } = require("@playwright/test");
const mongoose = require("mongoose");
const User = require("../models/user");
const Listing = require("../models/listing");
const { cloudinary } = require("../cloudConfig");

test("owner creates, edits, and deletes a listing with a Cloudinary image", async ({ page }) => {
  test.setTimeout(120_000);
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const username = `listing_${suffix}`;
  const password = "TestPassword123!";
  const title = `Runtime listing ${suffix}`;
  let uploadedImageId;
  let listingId;

  await mongoose.connect(process.env.ATLASDB_URL);
  const user = await User.register(new User({
    username,
    email: `${username}@example.com`,
  }), password);

  try {
    await page.goto("/login");
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();

    await page.goto("/listings/new");
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Description").fill("Temporary runtime validation listing");
    await page.getByLabel("Price").fill("321");
    await page.getByLabel("Country").fill("United Kingdom");
    await page.getByLabel("Location").fill("London");
    await page.locator('input[name="listing[image]"]').setInputFiles({
      name: "test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=",
        "base64"
      ),
    });
    await page.getByRole("button", { name: "Add" }).click();

    await expect(page).toHaveURL(/\/listings$/);
    let listing = await Listing.findOne({ title, owner: user._id });
    expect(listing).not.toBeNull();
    expect(listing.image.url).toMatch(/^https:\/\//);
    expect(listing.geometry.coordinates).toHaveLength(2);
    listingId = listing._id;
    uploadedImageId = listing.image.filename;

    await page.goto(`/listings/${listingId}/edit`);
    await page.getByLabel("Title").fill(`${title} edited`);
    await page.getByRole("button", { name: "Edit" }).click();
    await expect(page).toHaveURL(new RegExp(`/listings/${listingId}$`));
    listing = await Listing.findById(listingId);
    expect(listing.title).toBe(`${title} edited`);

    await page.getByRole("button", { name: "Delete" }).click();
    await expect(page).toHaveURL(/\/listings$/);
    expect(await Listing.findById(listingId)).toBeNull();
  } finally {
    if (listingId) {
      await Listing.findByIdAndDelete(listingId);
    }
    if (uploadedImageId) {
      await cloudinary.uploader.destroy(uploadedImageId, { resource_type: "image" });
    }
    await User.deleteOne({ _id: user._id });
    await mongoose.disconnect();
  }
});
