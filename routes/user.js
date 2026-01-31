const express = require("express");
const router = express.Router();

const User=require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { route } = require("./user");
const passport = require("passport");

const {saveRedirectUrl}=require("../middleware.js");

const userController=require("../controllers/users.js");


//get and post routes for signup
router
.route("/signup")
 .get(userController.renderSignUpForm)
 .post(wrapAsync(userController.signup));


 //get amnd post routes for login
 //passport.authenticate is a middleware fuction wehich we can use to authenticate a user..
 router
 .route("/login")
   .get(userController.renderLoginFrom)
   .post(saveRedirectUrl,passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),userController.Login);


//logout
router.get("/logout",userController.Logout);





module.exports=router;