const Listing = require("./models/listing");
const Review = require("./models/review.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const ExpressError = require("./utility/ExpressError.js");



module.exports.isLoggedIn = (req, res, next) => {
if(!req.isAuthenticated()) //passport method
    {
        req.session.redirectUrl = req.originalUrl; // redirect url 
        req.flash("error", " you must be logged in to create listing!");
        return res.redirect("/login");
    }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if( req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();

};

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }
    if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

 
 module.exports.validateListing = (req, res, next) => {
        // server side validations for listing
    let {error} = listingSchema.validate(req.body); //does req body satisfies the cond listedin schema
    if (error) { 
        throw new ExpressError(400, error.details.map((detail) => detail.message).join(", "));
    } else {
        next();
    }
};


// server side validations for review
module.exports.validateReview = (req, res, next) => {
    let {error} = reviewSchema.validate(req.body); //does req body satisfies the cond listedin schema
    
    if (error) {
        throw new ExpressError(400, error.details.map((detail) => detail.message).join(", "));
    } else {
        next();
    }
};


module.exports.isreviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;
    let [review, listing] = await Promise.all([
        Review.findById(reviewId),
        Listing.findById(id),
    ]);
    if (!review || !listing || !listing.reviews.some((entry) => entry.equals(reviewId))) {
        throw new ExpressError(404, "Review not found");
    }
    if (!review.author || !review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};
