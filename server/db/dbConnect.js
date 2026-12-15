
const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
  await mongoose.connect(process.env.DB_URL);
  console.log("Successfully connected to MongoDB Atlas!");
}

module.exports = dbConnect;
