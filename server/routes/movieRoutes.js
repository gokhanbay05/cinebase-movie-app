const express = require("express");
const router = express.Router();
const movieController = require("../controllers/movieController");
const { isAuthenticated, isAdmin } = require("../middleware/authMiddleware");

//--------------------------------------------------------------------------------------
router.get("/", movieController.getHomepage);
router.get("/movie/:id", movieController.getMoviePage);
router.get("/api/search", movieController.searchMoviesApi);

//--------------------------------------------------------------------------------------
router.get("/add", isAuthenticated, isAdmin, movieController.addMovieGet);
router.post("/add", isAuthenticated, isAdmin, movieController.addMoviePost);

router.get("/edit/:id", isAuthenticated, isAdmin, movieController.getEditPage);
router.post(
  "/edit/:id",
  isAuthenticated,
  isAdmin,
  movieController.postEditPage
);

router.post(
  "/delete/:id",
  isAuthenticated,
  isAdmin,
  movieController.deleteMovie
);

router.post("/movie/:id/comment", isAuthenticated, movieController.postComment);
router.post("/movie/:id/rate", isAuthenticated, movieController.postRating);

module.exports = router;
