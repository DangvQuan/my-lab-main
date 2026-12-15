const mongoose = require("mongoose");
const dbConnect = require("./dbConnect");
const models = require("../modelData/models");
const User = require("./userModel");
const Photo = require("./photoModel");
const SchemaInfo = require("./schemaInfo");

const bcrypt = require("bcryptjs");

async function dbLoad() {
  await dbConnect();

  const userModels = models.userListModel();
  const ids = new Map(userModels.map(({ _id }) => [_id, new mongoose.Types.ObjectId()]));
  const users = userModels.map(({ _id, first_name, ...fields }) => new User({
    ...fields, first_name,
    login_name: fields.login_name || first_name.toLowerCase(),
    password: bcrypt.hashSync("password123", 10),
    _id: ids.get(_id),
  }));
  const photos = userModels.flatMap(({ _id }) => models.photoOfUserModel(_id))
    .map(({ file_name, date_time, user_id, comments = [] }) => new Photo({
      file_name, date_time, user_id: ids.get(user_id),
      comments: comments.map(({ comment, date_time, user }) => ({
        comment, date_time, user_id: ids.get(user._id),
      })),
    }));
  await Promise.all([...users, ...photos].map((document) => document.validate()));

  await Promise.all([User.deleteMany({}), Photo.deleteMany({}), SchemaInfo.deleteMany({})]);
  await User.insertMany(users);
  await Photo.insertMany(photos);
  await SchemaInfo.create({ version: "1.0" });
  console.log(`Loaded ${users.length} users and ${photos.length} photos.`);
}

dbLoad().catch((error) => {
  console.error("Database seed failed:", error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
