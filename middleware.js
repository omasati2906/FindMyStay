const Listing=require("./models/listing.js");
const Review=require("./models/review.js");
const ExpressError=require("./utils/ExpressError.js");
const {ListingSchema}=require("./schema.js");

    module.exports.isLoggedIn=(req,res,next)=>{

     // console.log(req.originalUrl);
         // we also have methods like req.user to get the user informatio..  
         //this all methds are present in passport 
    
    //req.isAuthenticate()  is a passport method whihc returns true when user is loggedin else return false
    if(!req.isAuthenticated())
    {
      // if user is not logged in we must redirect to req.originalUrl
        req.session.redirectUrl=req.originalUrl;
        //but we cannot use this url directly after the loggin as when the login hapeens passport clears old  req.session and new req.session is started  
        //so we have to use res.locals middleware which will be run before the login and after the isLoggedIn middleware

   //  We don’t use res.locals.redirectUrl here because:
//  res.locals lives only for the current request-response cycle
//  req.session persists across redirects


            req.flash("error","You must be logged in to create new listing!");
          return res.redirect("/login");
    }

    next();  //if user is logged in then call next

    }

    //this middleware will after the isLoggedIn middleware  and we will have to pass this beore is passport.authenticate() middleware as after this req.session is reset
    module.exports.saveRedirectUrl=(req,res,next)=>{
        if(req.session.redirectUrl)
        {
            res.locals.redirectUrl=req.session.redirectUrl;
        }
        next();
    }


    module.exports.isOwner=async(req,res,next)=>{
     const {id}=req.params;
      let listing=await Listing.findById(id);

    if(!listing.owner.equals(res.locals.currUser._id))
    {
        req.flash("error","You are not the Owner of this Lisiting!");
       return res.redirect(`/listings/${id}`);
    }
      next();
    }


     module.exports.isReviewAuthor=async(req,res,next)=>{
     const {id,reviewId}=req.params;
      let review=await Review.findById(reviewId);

    if(!review.author.equals(res.locals.currUser._id))
    {
       req.flash("error","You are not the Author of this review!");
       return res.redirect(`/listings/${id}`);
    }
      next();
    }




    module.exports.validateListing=(req,res,next)=>{
    
    const { error } = ListingSchema.validate(req.body);

    if (error)
        {
        const msg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, msg);
    }
    else
    {
         next();
    }
}
