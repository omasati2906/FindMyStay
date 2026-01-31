// const { ref } = require("joi");
const mongoose=require("mongoose");
const Schema=mongoose.Schema;

const Review=require("./review.js");
const User=require("./user.js");


const listingSchema=new Schema({
      title:
      {
        type:String,
        required:true,
      },

      description:String,

      image:
      {
        type:String,
        default:"https://images.pexels.com/photos/248159/pexels-photo-248159.jpeg",  //when image is undefined
        set:(v)=> v==="" ?"https://images.pexels.com/photos/248159/pexels-photo-248159.jpeg":v ,  //when iamge is set to empty string
      },

      price:Number,
      location:String,
      country:String,

      reviews:[
        {
          type:Schema.Types.ObjectId,
          ref:"Review",
        }
      ],

      //single owner will be ther for a particular listing
      owner:{  
         type:Schema.Types.ObjectId,
         ref:"User",
      }

});

//when any particular listing is deleted app.delete then we perform query findByIdAndDelete  dut to this query this is the post middleware which runs after the deleting a particular listing and this middleware has access to that listing which is deleted so we use this middleware to delte all the reviews from Review model whcih was part of this particular listing
listingSchema.post("findOneAndDelete",async(listing)=>{
  if(listing)
  {
   await Review.deleteMany({_id:{$in:listing.reviews}});
  }
});


const Listing=mongoose.model("Listing",listingSchema);

module.exports=Listing; 