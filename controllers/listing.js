const Listing = require("../models/listing.js");
const axios = require("axios");

module.exports.index = async (req, res) => {
  const lists = await Listing.find({});
  res.render("listings/index", { lists });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};



module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const list = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");

    
  if (!list) {
    req.flash("error", "Listing you requested for doesnot exist!");
    return res.redirect("/listings");
  }
  // console.log("fetch data",list);
  console.log("controller hit");
  res.render("listings/show", { list,  mapToken: process.env.MAP_TOKEN  });
};


module.exports.createListing = async (req, res) => {

  // const newlisting = new Listing(req.body.listings);

  // // image
  //  if (!req.file) {
  //   req.flash("error", "Image is required!");
  //   return res.redirect("/listings/new");
  // }

  //  newlisting.image = {
  //   filename: req.file.filename,
  //   url: req.file.path
  // };
  //   newlisting.geometry = {
  //   type: "Point",
  //   coordinates: [77.5946, 12.9716] // [lng, lat]
  // };
  // // owner
  // newlisting.owner = req.user._id;

  // await newlisting.save();

  // req.flash("success", "New listing created");
  // res.redirect("/listings")
  // ;
   try {
    const newListing = new Listing(req.body.listings);

    const location = req.body.listings.location;

    // 🌍 Call OpenStreetMap API
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: location,
          format: "json",
          limit: 1
        },
        headers: {
          "User-Agent": "wanderlust-app"
        }
      }
    );

    // ❗ If location not found
    if (!response.data.length) {
      req.flash("error", "Invalid location");
      return res.redirect("/listings/new");
    }

    const lat = response.data[0].lat;
    const lon = response.data[0].lon;

    // ✅ Save in GeoJSON format
    newListing.geometry = {
      type: "Point",
      coordinates: [parseFloat(lon), parseFloat(lat)]
    };

    // 🖼️ image (your existing code)
    if (!req.file) {
      req.flash("error", "Image is required!");
      return res.redirect("/listings/new");
    }

    newListing.image = {
      url: req.file.path,
      filename: req.file.filename
    };

    newListing.owner = req.user._id;

    await newListing.save();

    req.flash("success", "Listing Created!");
    res.redirect(`/listings/${newListing._id}`);

  } catch (err) {
    console.log(err);
    req.flash("error", "Geocoding failed");
    res.redirect("/listings");
  }

};



module.exports.editListing = async (req, res) => {
  let { id } = req.params;
  let list = await Listing.findById(id);
  if (!list) {
    req.flash("error", "Listing you requested for doesnot exist!");
    return res.redirect("/listings");
  }

  let ogImage = list.image.url;
  ogImage = ogImage.replace("/uploads", "/upload/w_250");
  res.render("listings/edit", { list, ogImage });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  // let listings = Listing(req.body.listings); // creates new listing object that we dont want we want to just update
  let listing = await Listing.findByIdAndUpdate(id, req.body.listings);

  if (typeof req.file != "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { filename, url };
    await listing.save();
  }

  req.flash("success", "listing updated");
  res.redirect(`/listings/${id}`);
};
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  let deleteList = await Listing.findByIdAndDelete(id);
  // console.log(deleteList);
  req.flash("success", "Listing Deleted successfully");
  res.redirect("/listings");
};

module.exports.index = async (req, res) => {
  let { search } = req.query;

  let query = {};

  if (search) {
    query = {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
      ],
    };
  }

  const lists = await Listing.find(query);

  return res.render("listings/index", { lists, search });
};