const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_TOKEN;
let geocodingClient;
const MONGO_URL = process.env.ATLASDB_URL;

main()
  .then(() => {
    console.log("connected to DB");
    return initDB();
  })
  .catch(async (err) => {
    console.error(err);
    await mongoose.connection.close();
    process.exitCode = 1;
  });

async function main() {
  if (!MONGO_URL) {
    throw new Error("ATLASDB_URL must be set in the environment");
  }
  if (!mapToken) {
    throw new Error("MAP_TOKEN must be set in the environment");
  }
  geocodingClient = mbxGeocoding({ accessToken: mapToken });
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  const listingsWithGeometry = await Promise.all(
    initData.data.map(async (obj) => {
      const response = await geocodingClient
        .forwardGeocode({
          query: `${obj.location}, ${obj.country}`,
          limit: 1,
        })
        .send();

      const coordinates = response.body.features[0].geometry.coordinates;

      return {
        ...obj,
        owner: "67f1694a0f4583c21d0cfcc3",
        geometry: {
          type: "Point",
          coordinates: coordinates,
        },
      };
    })
  );

  await Promise.all(
    listingsWithGeometry.map((listing) =>
      Listing.updateOne(
        {
          title: listing.title,
          location: listing.location,
          country: listing.country,
        },
        { $setOnInsert: listing },
        { upsert: true }
      )
    )
  );
  console.log("data was initialized");

  await mongoose.connection.close();
};
