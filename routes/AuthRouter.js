const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../db/userModel");
const router = express.Router();

router.post("/admin/login", async (request, response) => {
  const { login_name, password } = request.body;
  const user = login_name && await User.findOne({ login_name }).lean();
  if (!user || !user.password || !bcrypt.compareSync(password || "", user.password)) {
    return response.status(400).json({ message: "Đăng nhập thất bại: sai tên đăng nhập hoặc mật khẩu." });
  }
  request.session.user_id = user._id.toString();
  response.json({ _id: user._id, login_name: user.login_name, first_name: user.first_name });
});

router.post("/admin/logout", ({ session }, response) => {
  if (!session.user_id) return response.status(400).json({ message: "Chưa đăng nhập." });
  session.destroy(() => response.json({ message: "Đã đăng xuất." }));
});

router.post("/user", async ({ body }, response) => {
  const { login_name, password, first_name, last_name, location, description, occupation } = body;
  if (!login_name || !String(login_name).trim() || !first_name || !last_name || !password) {
    return response.status(400).json({ message: "Vui lòng điền đủ tên đăng nhập, mật khẩu, họ và tên." });
  }
  if (await User.exists({ login_name })) {
    return response.status(400).json({ message: "Tên đăng nhập đã tồn tại." });
  }
  const user = await User.create({
    login_name, first_name, last_name, location, description, occupation,
    password: bcrypt.hashSync(password, 10),
  });
  response.json({ _id: user._id, login_name: user.login_name });
});

module.exports = router;
