const Listing=require("../models/listing.js")

module.exports.index=async(req,res)=>{
     
    const alllistings=await Listing.find();
    res.render("listings/index.ejs",{alllistings});

};

module.exports.renderNewForm=(req,res)=>{

    res.render("listings/new.ejs");
};

module.exports.showListing=async(req,res,next)=>{
      let {id}=req.params;

    const listing = await Listing.findById(id)
  .populate({
    path: "reviews",
    populate: {
      path: "author"
    }
  })
  .populate("owner");  //for each lisintg populating review and for each review populating author and for each listing populaing owner 


        if(!listing) 
        {
             req.flash("error","Listing you requested for does not exists!")
           return  res.redirect("/listings");
        }

        // console.log(listing);

     res.render("listings/show.ejs",{listing});

};

module.exports.createListing=async(req,res,next)=>{
     
    // let result=ListingSchema.validate(req.body);
    // console.log(result);
    const newlisting=new Listing(req.body);

    // when new listing created then we have to associate a owner to that listing and the currently logged in owner who has created a new listing will be the owner
    newlisting.owner=req.user._id;
    await newlisting.save();
    req.flash("success","New Listing Created!")
    res.redirect("/listings");
  
    
};

module.exports.renderEditForm=async(req,res,next)=>{

       let {id}=req.params;
       const listing=await Listing.findById(id);

       if(!listing) 
        {
             req.flash("error","Listing you requested for does not exists!")
           return  res.redirect("/listings");
        }
        
       res.render("listings/edit.ejs",{listing});
};

module.exports.updateListing=async(req,res)=>{

    // if(!req.body)
    // {
    //        throw new ExpressError(400,"Send Valid Data for Listing");
    // }
    let {id}=req.params;

  
    //we cant directly findbyidandupdate as someone can send post req from postman an can update but  we must check first that currUser must be same as owner
    await Listing.findByIdAndUpdate(id,{...req.body});

    req.flash("success","Listing Updated!");

    res.redirect(`/listings/${id}`);   

};

module.exports.destroyListing=async(req,res)=>{
      

    const {id}=req.params;
    const deletedlisting=await Listing.findByIdAndDelete(id);
    console.log(deletedlisting);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
};

