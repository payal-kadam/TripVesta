const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport =require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const { Signup, showSignUp, showLogin, login, logout } = require("../controllers/user.js");

router.route("/signup")
.get(showSignUp )
.post(
  wrapAsync(Signup)
);

router.route("/login")
.get(showLogin)
.post(
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  login
);
// router.get("/signup",showSignUp );

// router.post(
//   "/signup",
//   wrapAsync(Signup)
// );

// router.get("/login", showLogin);

// router.post(
//   "/login",
//   saveRedirectUrl,
//   passport.authenticate("local", {
//     failureRedirect: "/login",
//     failureFlash: true,
//   }),
//   login
// );
router.get("/logout" ,logout);
module.exports = router;
