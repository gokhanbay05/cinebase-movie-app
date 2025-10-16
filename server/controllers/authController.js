const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.getRegisterPage = (req, res) => {
  try {
    res.render("auth/register", {
      title: "Register - CineBase",
      errorMessage: null,
    });
  } catch (err) {
    console.log(err);
  }
};

exports.postRegister = async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.render("auth/register", {
        title: "Register - CineBase",
        errorMessage: "Passwords do not match!",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: email }, { username: username }],
    });
    if (existingUser) {
      let message = "User already exists.";
      if (existingUser.email === email) {
        message = "An account with this email already exists.";
      } else if (existingUser.username === username) {
        message = "This username is already taken.";
      }
      return res.render("auth/register", {
        title: "Register - CineBase",
        errorMessage: message,
      });
    }

    const user = new User({
      username,
      email,
      password,
    });
    await user.save();

    res.redirect("/login");
  } catch (err) {
    console.log(err);
    res.render("auth/register", {
      title: "Register - CineBase",
      errorMessage: "Something went wrong. Please try again.",
    });
  }
};

exports.getLoginPage = (req, res) => {
  try {
    res.render("auth/login", {
      title: "Login - CineBase",
      errorMessage: null,
    });
  } catch (err) {
    console.log(err);
  }
};

exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.render("auth/login", {
        title: "Login - CineBase",
        errorMessage: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.render("auth/login", {
        title: "Login - CineBase",
        errorMessage: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 3600000,
    });

    res.redirect("/");
  } catch (err) {
    console.log(err);
    res.render("auth/login", {
      title: "Login - CineBase",
      errorMessage: "Something went wrong. Please try again.",
    });
  }
};

exports.getLogout = (req, res) => {
  try {
    res.clearCookie("token");
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
};
