// const { ref } = require("joi");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Review = require("./review.js");
const User = require("./user.js");


const listingSchema = new Schema({
  title:
  {
    type: String,
    required: true,
  },

  description: String,

  image:
  {
    url: String, //link of image which is present in claudinary
    filename: String, // when edit image or delete image then we required the filename where it was stored in claudinary so that there also we will ipdate the image
  },

  price: Number,
  location: String,
  country: String,

  geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },

  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    }
  ],

  //single owner will be ther for a particular listing
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  }

});

//when any particular listing is deleted app.delete then we perform query findByIdAndDelete  dut to this query this is the post middleware which runs after the deleting a particular listing and this middleware has access to that listing which is deleted so we use this middleware to delte all the reviews from Review model whcih was part of this particular listing
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});


const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing; 