const express = require("express");
const mongoose = require("mongoose");
const path = require("node:path");
const crypto = require("node:crypto");
const multer = require("multer");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();
const upload = multer({ storage: multer.diskStorage({
  destination: path.join(__dirname, "..", "images"),
  filename: (request, file, callback) =>
    callback(null, `${crypto.randomUUID()}${path.extname(file.originalname)}`),
}) });

async function photosOfUser({ params: { id } }, response) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return response.status(400).json({ message: "Invalid user ID." });
  }
  const [user, photos] = await Promise.all([
    User.exists({ _id: id }),
    Photo.find({ user_id: id }).select("_id user_id comments file_name date_time")
      .sort({ date_time: -1, _id: 1 }).lean(),
  ]);
  if (!user) return response.status(400).json({ message: "User not found." });

  const authorIds = [...new Set(photos.flatMap(({ comments = [] }) =>
    comments.filter(({ user_id }) => user_id).map(({ user_id }) => String(user_id))))];
  const authors = authorIds.length ? await User.find({ _id: { $in: authorIds } })
    .select("_id first_name last_name").lean() : [];
  const authorById = new Map(authors.map((author) => [String(author._id), author]));

  response.json(photos.map(({ _id, user_id, file_name, date_time, comments = [] }) => ({
    _id, user_id, file_name, date_time,
    comments: comments.map(({ _id, comment, date_time, user_id }) => ({
      _id, comment, date_time, user: authorById.get(String(user_id)) ?? null,
    })),
  })));
}

router.post("/commentsOfPhoto/:photo_id", async (request, response) => {
  const comment = request.body.comment;
  if (!comment || !comment.trim()) {
    return response.status(400).json({ message: "Bình luận không được để trống." });
  }
  const photo = mongoose.isObjectIdOrHexString(request.params.photo_id) &&
    await Photo.findById(request.params.photo_id);
  if (!photo) return response.status(400).json({ message: "Không tìm thấy ảnh." });
  const now = new Date();
  const pushed = { comment: comment.trim(), date_time: now, user_id: request.session.user_id };
  photo.comments.push(pushed);
  await photo.save();
  const user = await User.findById(request.session.user_id)
    .select("_id first_name last_name").lean();
  response.json({ ...pushed, _id: photo.comments[photo.comments.length - 1]._id, user });
});

router.post("/photos/new", upload.single("file"), async (request, response) => {
  if (!request.file) return response.status(400).json({ message: "Không có tệp ảnh nào được tải lên." });
  const photo = await Photo.create({
    file_name: request.file.filename,
    date_time: new Date(),
    user_id: request.session.user_id,
    comments: [],
  });
  response.json({ _id: photo._id, file_name: photo.file_name, date_time: photo.date_time });
});

router.get("/photosOfUser/:id", photosOfUser);
module.exports = router;
