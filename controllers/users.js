const User=require("../models/user.js");


module.exports.renderSignUpForm=(req,res)=>{
      res.render("users/signup.ejs");
};

module.exports.signup=async(req,res)=>{

    //wrapasysnc will handle the error but we want after displaying the error we need to redirext to signup page again so we can ise try and catch and flash a message and then redirect to /signup
    try{
       let {username,email,password}=req.body;
      const newUser=await new User({email,username});
     const registeredUser= await  User.register(newUser,password);

//      console.log(registeredUser);

     // we can loggin the user now 
     //we have method like req.login(user,callback) which logins the user 
     //while login passport may throw error so we need handle that as well

       req.login(registeredUser,(err)=>{   
        if(err)
        {
             return next(err); // error will be handled by the custom error handler
        }
       //when user is not login then req.user is undefined
       //when login is complete user is assigned to req.user
       req.flash("success","Welcome to FindMyStay");
       res.redirect("/listings");
       });
    }
    catch(err)
    {
          req.flash("error",err.message);
          res.redirect("/signup");
    }
   
};

module.exports.renderLoginFrom=(req,res)=>{
        res.render("users/login.ejs")
};

module.exports.Login=async(req,res)=>{
      req.flash("success","Welcome back to AirBnb!");

      if(res.locals.redirectUrl)
      {
          res.redirect(res.locals.redirectUrl);
      }
      else
      {  
            //if user directly uses login button then isLoggedIn,saveRedirectUrl middleware are not hitted so res.locals.redirectUrl is empty so redirect to /listings
              res.redirect("/listings");
      }
      
};

module.exports.Logout=(req,res,next)=>{
     // we have methods like req.logout  in passport ..
   // req.logout terminates the loggin session and req.user becomes undefined
     req.logOut((err)=>{  //req.logout has a call back  and  if while logout some error comes then we must handle it
        if(err)
        {
             return next(err);
        }

        req.flash("success","You are logged out now!");
        res.redirect("/listings");
     })
};