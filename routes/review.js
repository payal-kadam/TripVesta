const express =require("express");
const router =express.Router({mergeParams:true});
const wrapAsync =require("../utils/wrapAsync");

const Listing =require("../models/listing.js");
const Review =require("../models/review.js");

const {validateReview,isLoggedIn,isReviewAuthor}=require("../middleware.js");
const { createReview, deleteReview } = require("../controllers/review.js");
//reviews Post route
router.post("/",isLoggedIn, wrapAsync(createReview));

//Delete review route
router.delete("/:reviewId" ,isLoggedIn,isReviewAuthor,wrapAsync(deleteReview));

module.exports =router;