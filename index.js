const express = require("express");
const path = require("node:path");
const cors = require("cors");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AuthRouter = require("./routes/AuthRouter");
const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(session({
  secret: "photo-share-secret",
  resave: false,
  saveUninitialized: false,
  // Cross-site previews (e.g. StackBlitz) need SameSite=None over HTTPS;
  // local dev uses Lax, which browsers require alongside Secure=false.
  cookie: process.env.NODE_ENV === "production"
    ? { sameSite: "none", secure: true }
    : { sameSite: "lax" },
}));

// Reject with 401 any API request from a user who is not logged in.
// POST /user (registration) must stay accessible to anonymous users.
app.use((request, response, next) => {
  const path = request.path.replace(/^\/api/, "");
  const guarded = request.method === "GET"
    ? ["/user", "/photosOfUser", "/photo"]
    : ["/photosOfUser", "/photo", "/commentsOfPhoto"];
  if (guarded.some((prefix) => path.startsWith(prefix)) && !request.session.user_id) {
    return response.status(401).json({ message: "Chưa đăng nhập." });
  }
  next();
});

app.use(AuthRouter);
app.use(["/user", "/api/user"], UserRouter);
app.use(PhotoRouter);
app.use("/api/photo", PhotoRouter);
app.use("/images", express.static(path.join(__dirname, "images")));

app.use(express.static(path.join(__dirname, "frontend", "dist")));
app.use((request, response) => response.status(404).json({ message: "Not found." }));
app.use((error, request, response, next) => {
  console.error(error);
  if (response.headersSent) return next(error);
  response.status(error.status === 400 ? 400 : 500).json({
    message: error.status === 400 ? "Invalid request." : "Internal server error.",
  });
});

if (require.main === module) {
  dbConnect().then(() => {
    const port = Number(process.env.PORT || 8081);
    app.listen(port, () => console.log(`Photo Sharing: http://localhost:${port}`))
      .on("error", (error) => {
        console.error(error.message);
        process.exit(1);
      });
  }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
