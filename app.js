    const express=require("express");
    const app=express();
    const mongoose=require("mongoose");
    const ejsMate=require("ejs-mate");

    const session=require("express-session");
    const flash =require("connect-flash");

    const methodOverride=require("method-override");

    const path=require("path");

    const passport=require("passport");
    const LocalStrategy = require("passport-local");
   

    

    //requiring models
    const Listing=require("./models/listing.js");
    const Review=require("./models/review.js");
    const User=require("./models/user.js");



       const sessionOptions={
          secret:"mysupersecretcode",
          resave:false,
         saveUninitialized: true,
         cookie:
         {
              expires:Date.now()+(7*24*60*60*1000), //session id (cookie) in browser will expires after 7 days of login means visiting our site
              maxAge:(7*24*60*60*1000),
              httpOnly:true,   //security purposes likse cross scripting attacks

         }
    };

    // Used to sign the session ID cookie  that s why we use secret
// Prevents cookie tampering
// If someone changes the cookie → signature fails → session invalid

    app.use(session(sessionOptions));
//  👉 This line adds session middleware to Express.
// After this:
// Every request has access to req.session


   app.use(flash()); //use after the session middleware only 
   //use this before requiring the routes...

   app.use(passport.initialize());
   app.use(passport.session());
   
   
// use static authenticate method of model in LocalStrategy
   passport.use(new LocalStrategy(User.authenticate()));

   // use static serialize and deserialize of model for passport session support
   passport.serializeUser(User.serializeUser());  //store the user realeted information for a paritcualr session
   passport.deserializeUser(User.deserializeUser());   //unstore the user realeted information for a paritcualr session


    app.use((req,res,next)=>{
       res.locals.success=req.flash("success");
       res.locals.error=req.flash("error");
       res.locals.currUser=req.user;
       next();
   });





    //requiring routes
    const listingRouter=require("./routes/listing.js");
    const reviewRouter=require("./routes/review.js");
    const userRouter=require("./routes/user.js");

    

   //custom error middleware
    const wrapAsync=require("./utils/wrapAsync.js");
    const ExpressError=require("./utils/ExpressError.js");

    const MONGO_URL="mongodb://127.0.0.1:27017/airbnb";



    const {ListingSchema}=require("./schema.js");

    main().then(()=>{
        console.log("connected to database successfully!!");
    }).catch((err)=>{
    console.log(err);
    })
    async function main()
    {
        await mongoose.connect(MONGO_URL);
    }

    app.set("view engine",'ejs');
    app.set("views",path.join(__dirname,"views"));
    app.use(express.urlencoded({extended:true}));
    app.use(methodOverride("_method"));
    app.use(express.static(path.join(__dirname,"/public")));
    app.engine("ejs",ejsMate);
    
    app.get("/",(req,res)=>{
        res.send("hi am root");
    })


    const validateListing=(req,res,next)=>{
        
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

    app.get("/demouser",async(req,res)=>{
           let fakeUser = new User({
              email:"student@gmail.com",
              username:"om asati"
           });

           const registedUser=await User.register(fakeUser,"helloworld");  //passing user and password  and it will be stored in database in User model with hashed password

           res.send(registedUser);
    })




    app.use("/listings",listingRouter);
    app.use("/listings/:id/reviews",reviewRouter)
    app.use("/",userRouter);


 
// 404 handler (No route matched)
    app.use((req, res) => {
    res.status(404).render("error.ejs", {
        message: "No Result Found!"
    });
   });



    //Custom error middleware
    app.use((err,req,res,next)=>{
            
        let{statusCode=500,message="Something Went Wrong!"}=err;
        // res.status(statusCode).send(message);
        res.status(statusCode).render("error.ejs",{message});
        
    });

   



    app.listen(8080,()=>{
        console.log("lisetning on port 8080...");
    })