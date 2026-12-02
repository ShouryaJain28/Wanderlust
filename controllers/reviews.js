const Listing =  require("../models/listing");
const Review = require("../models/review");
const ExpressError = require("../utility/ExpressError.js");


module.exports.createReview = async(req, res) => {
    let listing = await Listing.findById(req.params.id);
    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }
    //to create new review
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id; //author will be associated with each review
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
   req.flash("success", " Review Created!");
    res.redirect(`/listings/${listing._id}`);
};

module.exports.deleteReview = async(req, res) => {
    let { id , reviewId } = req.params;
    const listing = await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", " Review Deleted!");
    res.redirect(`/listings/${id}`);
};