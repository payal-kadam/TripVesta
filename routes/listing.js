const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");

const Listing = require("../models/listing.js");

const multer = require("multer"); // require multer
const {storage} =require("../cloudConfig.js");
const upload = multer({storage});  //save the files here


// router.get("/", listingController.index);

const {
  index,
  renderNewForm,
  showListing,
  createListing,
  editListing,
  updateListing,
  deleteListing,
} = require("../controllers/listing.js");
const {
  isLoggedIn,
  isOwner,
  validateListing,
  saveRedirectUrl,
} = require("../middleware.js");

router.route("/")
.get(wrapAsync(index))
.post(
  isLoggedIn,
  validateListing,
  saveRedirectUrl,
  upload.single("image"),
 
  wrapAsync(createListing)
);

router.get("/new", isLoggedIn, renderNewForm);

//edit route
router.get("/:id/edit", isLoggedIn, wrapAsync(editListing));

router.route("/:id")
.get(wrapAsync(showListing))
.delete(isLoggedIn, isOwner, wrapAsync(deleteListing))
.put(
  validateListing,
  isLoggedIn,
  isOwner,
  upload.single("image"),
  wrapAsync(updateListing)
);



module.exports = router;
//Index route
// router.get("/", wrapAsync(index));



//show route
// router.get("/:id", wrapAsync(showListing));

//create route
// router.post(
//   "/",
//   validateListing,
//   isLoggedIn,
//   saveRedirectUrl,
//   wrapAsync(createListing)
// );


// router.put(
//   "/:id",
//   validateListing,
//   isLoggedIn,
//   isOwner,
//   wrapAsync(updateListing)
// );
//DELETE route
// router.delete("/:id", isLoggedIn, isOwner, wrapAsync(deleteListing));


