const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const initData = require("./data.js");
const Listing = require("../models/listing.js");
main()
.then(() =>{
    console.log("connection successful");
})
.catch((err)=>{
    console.log(err);
});

async function main(){
    await mongoose.connect(process.env.ATLASDB_URL);
}

const initDB = async() =>{
    await Listing.deleteMany({});
   initData.data= initData.data.map((obj)=>({...obj ,owner:"68dfcb0d68eeb04124c18452"}));
    await Listing.insertMany(initData.data);
    console.log("data was initialized");
}
initDB();