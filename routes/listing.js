const express=require("express");
const router=express.Router();

const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");

const Listing=require("../models/listing.js");
const Review=require("../models/review.js");

const {isLoggedIn,isOwner,validateListing}=require("../middleware.js");


const {ListingSchema}=require("../schema.js");

const listingController=require("../controllers/listings.js");


 //index and create routes
      router
        .route("/")
          .get( wrapAsync(listingController.index))
          .post(isLoggedIn,wrapAsync(listingController.createListing));


 // New Route  
     router.get("/new",isLoggedIn,listingController.renderNewForm);

 //show update and delete routes
      router
       .route("/:id")
         .get(wrapAsync(listingController.showListing))
         .put(isLoggedIn,isOwner,wrapAsync(listingController.updateListing))
         .delete(isLoggedIn,isOwner,wrapAsync(listingController.destroyListing));





// Edit Route
router.get("/:id/edit", isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm));


module.exports=router;


