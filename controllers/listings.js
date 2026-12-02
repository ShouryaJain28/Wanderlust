const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const ExpressError = require("../utility/ExpressError.js");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const getGeometry = async (location, country) => {
    const response = await geocodingClient
        .forwardGeocode({
            query: `${location}, ${country}`,
            limit: 1,
        })
        .send();

    const geometry = response.body.features[0]?.geometry;
    if (!geometry) {
        throw new ExpressError(400, "Could not find that location. Please check the location and country.");
    }
    return geometry;
};

module.exports.index = async (req, res) => {
    const allListings =  await  Listing.find({});
    res.render("listings/index.ejs" , { allListings });
    };


module.exports.renderNewform = (req, res) => {
    res.render("listings/new.ejs");
    };


module.exports.showListing = (async(req, res) => {
   let { id } = req.params;
    const listing = await Listing.findById(id)
     .populate({   // to assign each review with author
      path: "reviews", 
      populate : {
      path: "author",
        },
      })
     .populate("owner");
     // when listing does not exist  
     if (!listing) {
        req.flash("error", "Listing you requested does not exist.");
        return res.redirect("/listings");
    } 
    listing.reviews = listing.reviews.filter(review => review.author !== null);
    
     res.render("listings/show.ejs", { listing });
        });


module.exports.createListing =  async (req, res) => {
    if (!req.file) {
        throw new ExpressError(400, "Please upload an image for the listing.");
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url: req.file.path, filename: req.file.filename };
    newListing.geometry = await getGeometry(newListing.location, newListing.country);

    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};


module.exports.renderEditform  = async(req,res) => {
   let { id } = req.params;
   const listing = await Listing.findById(id); 
   if (!listing) {
        req.flash("error", "Listing you requested does not exist.");
        return res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
     originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250")
     res.render("listings/edit.ejs",{ listing , originalImageUrl } );
    }

module.exports.editListing = async (req,res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }

    const locationChanged =
        listing.location !== req.body.listing.location ||
        listing.country !== req.body.listing.country;
    Object.assign(listing, req.body.listing);

    if (req.file) {
        listing.image = { url: req.file.path, filename: req.file.filename };
    }
    if (locationChanged) {
        listing.geometry = await getGeometry(listing.location, listing.country);
    }

    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};


module.exports.destroyListing = async(req,res) => {
        let { id } = req.params;
        await Listing.findByIdAndDelete(id);
        req.flash("success", "Listing Deleted!")
        res.redirect("/listings");
    };
