const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();
const nameFields = "_id first_name last_name";
const detailFields = `${nameFields} location description occupation`;

router.get("/list", async (request, response) => {
  response.json(await User.find().select(nameFields).lean());
});

router.get("/counts", async (request, response) => {
  const [photos, comments] = await Promise.all([
    Photo.aggregate([{ $group: { _id: "$user_id", count: { $sum: 1 } } }]),
    Photo.aggregate([
      { $unwind: "$comments" },
      { $group: { _id: "$comments.user_id", count: { $sum: 1 } } },
    ]),
  ]);
  response.json({
    photos: Object.fromEntries(photos.map(({ _id, count }) => [_id, count])),
    comments: Object.fromEntries(comments.map(({ _id, count }) => [_id, count])),
  });
});

router.get("/:id/comments", async ({ params: { id } }, response) => {
  const user = mongoose.isObjectIdOrHexString(id) &&
    await User.findById(id).select(nameFields).lean();
  if (!user) return response.status(400).json({ message: "Invalid user ID or user not found." });

  const photos = await Photo.find({ "comments.user_id": user._id })
    .select("_id user_id file_name comments").lean();
  const comments = photos.flatMap((photo) => photo.comments
    .filter((comment) => String(comment.user_id) === String(user._id))
    .map(({ _id, comment, date_time }) => ({
      _id, comment, date_time,
      photo: { _id: photo._id, user_id: photo.user_id, file_name: photo.file_name },
    })));
  comments.sort((a, b) => b.date_time - a.date_time);
  response.json({ user, comments });
});

router.get("/:id", async ({ params: { id } }, response) => {
  const user = mongoose.isObjectIdOrHexString(id) &&
    await User.findById(id).select(detailFields).lean();
  if (!user) return response.status(400).json({ message: "Invalid user ID or user not found." });
  response.json(user);
});

module.exports = router;
