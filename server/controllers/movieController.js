const Movie = require("../models/Movie");
const Comment = require("../models/Comment");
const Rating = require("../models/Rating");

exports.getHomepage = async (req, res) => {
  try {
    const movies = await Movie.find();
    res.render("movies/index", {
      title: "Home - CineBase",
      movies: movies,
    });
  } catch (err) {
    console.log(err);
  }
};

exports.addMovieGet = async (req, res) => {
  try {
    res.render("movies/add-movie", {
      title: "Add New Movie - CineBase", // Değişti
    });
  } catch (err) {
    console.log(err);
  }
};

exports.addMoviePost = async (req, res) => {
  try {
    const movie = new Movie({
      title: req.body.title,
      description: req.body.description,
      posterUrl: req.body.posterUrl,
    });
    await movie.save();
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
};

exports.deleteMovie = async (req, res) => {
  try {
    const movieId = req.params.id;
    await Movie.findByIdAndDelete(movieId);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
};

exports.getEditPage = async (req, res) => {
  try {
    const movieId = req.params.id;
    const movie = await Movie.findById(movieId);

    if (!movie) {
      return res.redirect("/");
    }

    res.render("movies/edit-movie", {
      title: "Edit Movie",
      movie: movie,
    });
  } catch (err) {
    console.log(err);
  }
};

exports.postEditPage = async (req, res) => {
  try {
    const movieId = req.params.id;
    const { title, description, posterUrl } = req.body;

    await Movie.findByIdAndUpdate(movieId, { title, description, posterUrl });

    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
};

exports.searchMoviesApi = async (req, res) => {
  try {
    const searchQuery = req.query.q || "";

    const filter = {};
    if (searchQuery) {
      filter.title = { $regex: searchQuery, $options: "i" };
    }

    const movies = await Movie.find(filter);

    res.json(movies);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getMoviePage = async (req, res) => {
  try {
    const movieId = req.params.id;

    const movie = await Movie.findById(movieId);

    if (!movie) {
      return res.redirect("/");
    }

    const comments = await Comment.find({ movie: movieId })
      .populate("user", "username")
      .sort({ createdAt: -1 });

    let userRating = null;
    if (res.locals.user) {
      const rating = await Rating.findOne({
        movie: movieId,
        user: res.locals.user.userId,
      });
      if (rating) {
        userRating = rating.score;
      }
    }

    res.render("movies/movie-page", {
      title: movie.title,
      movie: movie,
      comments: comments,
      userRating: userRating,
    });
  } catch (err) {
    console.log(err);
  }
};

exports.postComment = async (req, res) => {
  try {
    const movieId = req.params.id;
    const userId = res.locals.user.userId;
    const { text } = req.body;

    const comment = new Comment({
      text: text,
      user: userId,
      movie: movieId,
    });

    await comment.save();

    res.redirect(`/movie/${movieId}`);
  } catch (err) {
    console.log(err);
    res.redirect("back");
  }
};

exports.postRating = async (req, res) => {
  try {
    const movieId = req.params.id;
    const userId = res.locals.user.userId;
    const { score } = req.body;

    await Rating.findOneAndUpdate(
      { movie: movieId, user: userId },
      { score: score },
      { upsert: true }
    );

    await Rating.calculateAverageRating(movieId);

    res.redirect(`/movie/${movieId}`);
  } catch (err) {
    console.log(err);
    res.redirect("back");
  }
};
