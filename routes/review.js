const express = require("express");
const router = express.Router( {mergeParams : true});
const wrapAsync = require("../utility/wrapAsync.js");
const { validateReview, isLoggedIn, isreviewAuthor } = require("../middleware.js");

const reviewController = require("../controllers/reviews.js")

//Reviews
// post review route
router.post("/",
    isLoggedIn,
    validateReview,
     wrapAsync( reviewController.createReview)
);

//review delete route
router.delete("/:reviewId",
    isLoggedIn,
    wrapAsync(isreviewAuthor),
     wrapAsync ( reviewController.deleteReview)  
);

module.exports = router;