
if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");

const port =process.env.PORT || 3000;

const path =require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const Joi =require("joi");
const session = require("express-session");
const {MongoStore}= require('connect-mongo');
const  ExpressError=require("./utils/ExpressError");
const flash =require("connect-flash");
app.use(express.json()); 
app.set("views" ,path.join(__dirname ,"views"));
app.set("view engine" ,"ejs");
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs" ,ejsMate);
app.use(express.static(path.join(__dirname ,"public")));

const Review =require("./models/review.js");
const passport = require("passport");
const LocalStrategy =require("passport-local");
const User = require("./models/user.js");
const Listing = require("./models/listing");
const listingRouter =require("./routes/listing.js");
const reviewRouter =require("./routes/review.js");
const userRouter =require("./routes/user.js");

const dbUrl =process.env.ATLASDB_URL;
main()
.then(() =>{
    console.log("connection successful");
})
.catch((err)=>{
    console.log(err);
});

async function main(){
    // console.log("db url" ,dbUrl);
    await mongoose.connect(dbUrl);
}
const store =MongoStore.create({
    mongoUrl :dbUrl,
    collectionName: "sessions",
    // crypto:{
    //     secret :"mysupersecretcode"
    // },
    touchAfter:24 *3600,
      
});

store.on("error" ,(err)=>{
    console.log("ERROR IN MONGO SESSION STORE",err);
});
const sessionOptions ={
    store,
    secret :"mysupersecret",
    resave:false,
    saveUninitialized:false,
    cookie :{
        // expires :Date.now() + 7 *24 *60 *60 *1000,
        maxAge :7 *24 *60 *60 *1000,
        httpOnly :true,
    },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));


passport.serializeUser(User.serializeUser()); //store
passport.deserializeUser(User.deserializeUser()); //remove

app.use((req,res ,next)=>{
    res.locals.success =req.flash("success");
    res.locals.error =req.flash("error");
    res.locals.search = "";
    res.locals.currUser =req.user;
     res.locals.MAP_TOKEN = process.env.MAP_TOKEN;
    // console.log(res.locals.success);
    next();
});
// app.get("/demouser" ,async(req,res) =>{
//     let fakeuser =new User({
//         email:"abc@gmai.com",
//         username:"abc",
//     });
//     let newUser =await User.register(fakeuser ,"pass123"); //register is a method
//     res.send(newUser);
// });

app.use("/listings" ,listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/" ,userRouter);

app.get("/", (req, res) => {
  res.render("listings/home");
});

app.use((req, res, next) => {
  console.log("→", req.method, req.originalUrl);
  next();
});
// catch all

app.use((req,res,next)=>{
    next(new ExpressError(404 ,"Page Not Found"));
});


// app.use((err ,req, res ,next)=>{
//     let {statusCode=500 ,message="Something went wrong"} =err;
//     return res.status(statusCode).render("listings/error.ejs",{err});
// });

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong" } = err;

  if (res.headersSent) {
    return next(err);
  }

  return res.status(statusCode).render("listings/error", { err });
});
app.listen(port ,(req, res) =>{
    console.log(`listening to port ${port}`);
});

//Not allowed in Express 5
// app.all("*" ,(req ,res ,next)=>{
//     next(new ExpressError(404 ,"Page not found"));
// });
