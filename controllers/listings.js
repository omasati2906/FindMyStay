const Listing = require("../models/listing.js");
const NodeGeocoder = require('node-geocoder');
const options = {
  provider: 'openstreetmap'
};
const geocoder = NodeGeocoder(options);

module.exports.index = async (req, res) => {

  const alllistings = await Listing.find();
  res.render("listings/index.ejs", { alllistings });

};

module.exports.renderNewForm = (req, res) => {

  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res, next) => {
  let { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author"
      }
    })
    .populate("owner");  //for each lisintg populating review and for each review populating author and for each listing populaing owner 


  if (!listing) {
    req.flash("error", "Listing you requested for does not exists!")
    return res.redirect("/listings");
  }

  // console.log(listing);

  res.render("listings/show.ejs", { listing });

};

module.exports.createListing = async (req, res, next) => {

  let url = req.file.path;
  let filename = req.file.filename;

  // console.log(url,"..",filename);

  // let result=ListingSchema.validate(req.body);
  // console.log(result);

  const newlisting = new Listing(req.body);

  let response = await geocoder.geocode(req.body.location);

  if (response.length > 0) {
    newlisting.geometry = {
      type: 'Point',
      coordinates: [response[0].longitude, response[0].latitude]
    };
  } else {
    req.flash("error", "Invalid location! Could not find coordinates.");
    return res.redirect("/listings/new");
  }

  // when new listing created then we have to associate a owner to that listing and the currently logged in owner who has created a new listing will be the owner
  newlisting.owner = req.user._id;

  newlisting.image = { url, filename };
  await newlisting.save();

  req.flash("success", "New Listing Created!")
  res.redirect("/listings");


};

module.exports.renderEditForm = async (req, res, next) => {

  let { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you requested for does not exists!")
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;

  originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_250"); //for changing the pixels of image as  when we show it in edit page we we can reduce the quality and then show 

  res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {

  // if(!req.body)
  // {
  //        throw new ExpressError(400,"Send Valid Data for Listing");
  // }
  let { id } = req.params;


  //we cant directly findbyidandupdate as someone can send post req from postman an can update but  we must check first that currUser must be same as owner
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body });

  if (typeof req.file != "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;

    listing.image = { url, filename };


  }

  let response = await geocoder.geocode(req.body.location);
  if (response.length > 0) {
    listing.geometry = {
      type: 'Point',
      coordinates: [response[0].longitude, response[0].latitude]
    };
    await listing.save();
  } else {
    req.flash("error", "Invalid location! Could not find coordinates.");
    return res.redirect(`/listings/${id}/edit`);
  }



  req.flash("success", "Listing Updated!");

  res.redirect(`/listings/${id}`);

};

module.exports.destroyListing = async (req, res) => {


  const { id } = req.params;
  const deletedlisting = await Listing.findByIdAndDelete(id);
  console.log(deletedlisting);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};




