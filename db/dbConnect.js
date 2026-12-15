const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
  if (!process.env.DB_URL) throw new Error("Set DB_URL in .env before connecting to MongoDB.");
  await mongoose.connect(process.env.DB_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB.");
}

module.exports = dbConnect;
