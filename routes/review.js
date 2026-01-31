const express = require("express");

// mergeParams is used to allow child routers to access route parameters defined in parent routes. By default Express isolates routers, so params are not shared unless explicitly merged.
const router = express.Router({ mergeParams: true }); //If a router needs access to URL params defined in app.use() → use mergeParams: true. as we have /listings/:id/reviews  so id params and to use it in review route we need to use mergeParams

const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError");

const Listing = require("../models/listing");
const Review = require("../models/review");
const { isLoggedIn ,isReviewAuthor} = require("../middleware");

const reviewController=require("../controllers/reviews.js");

// Create Review
router.post("/",isLoggedIn, wrapAsync(reviewController.createReview));

// Delete Review
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview));

module.exports = router;
