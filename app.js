const dotenv = require("dotenv");
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");
dotenv.config();

const { checkUser } = require("./server/middleware/authMiddleware");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "public/images")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// -------------------------------------------------------------------------------------------

app.use(checkUser);

const movieRoutes = require("./server/routes/movieRoutes");
const authRoutes = require("./server/routes/authRoutes");

app.use("/", movieRoutes);
app.use("/", authRoutes);

// -------------------------------------------------------------------------------------------

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("mongodb connected.");

    app.listen(3000, function () {
      console.log("listening on port 3000");
    });
  } catch (err) {
    console.log(err);
  }
})();
