const express=require("express");
const router=express.Router();

const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");

const Listing=require("../models/listing.js");
const Review=require("../models/review.js");

const {isLoggedIn,isOwner,validateListing}=require("../middleware.js");


const {ListingSchema}=require("../schema.js");

const listingController=require("../controllers/listings.js");

const multer  = require('multer')

const {storage}=require("../cloudConfig.js");
const upload = multer({storage});
//dest if the location where the file data will be saved
// Multer is a node.js middleware for handling multipart/form-data, which is primarily used for uploading files. It is written on top of busboy for maximum efficiency.
// NOTE: Multer will not process any form which is not multipart (multipart/form-data).

 //form(file)=>backend(parse)=>cloud(storage)=>url/link(file) which is present in req.file object in path feild =>req.file.path

 //index and create routes
      router
        .route("/")
          .get( wrapAsync(listingController.index))
          .post(isLoggedIn,upload.single('image'),wrapAsync(listingController.createListing));
         


 // New Route  
     router.get("/new",isLoggedIn,listingController.renderNewForm);

 //show update and delete routes
      router
       .route("/:id")
         .get(wrapAsync(listingController.showListing))
         .put(isLoggedIn,isOwner,upload.single('image'),wrapAsync(listingController.updateListing))
         .delete(isLoggedIn,isOwner,wrapAsync(listingController.destroyListing));





// Edit Route
router.get("/:id/edit", isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm));


module.exports=router;


