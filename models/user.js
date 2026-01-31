const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default;


const userSchema=new Schema({
    email:{
          type:String,
          required:true
    }
   //we are not required to define username and password as passport-local-mongoose will automaticaaly define the username and passsword for us
    // You're free to define your User how you like. Passport-Local Mongoose will add a username, hash and salt field to store the username, the hashed password and the salt value.
 });

 userSchema.plugin(passportLocalMongoose);
 //it will automatically add username andd password withs hashed paasword

 module.exports=mongoose.model("User",userSchema);

 

