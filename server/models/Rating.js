const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ratingSchema = new Schema({
  score: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  movie: {
    type: Schema.Types.ObjectId,
    ref: "Movie",
    required: true,
  },
});

ratingSchema.index({ movie: 1, user: 1 }, { unique: true });

ratingSchema.statics.calculateAverageRating = async function (movieId) {
  try {
    const ratings = await this.find({ movie: movieId });

    if (ratings.length > 0) {
      const sumOfScores = ratings.reduce((acc, item) => acc + item.score, 0);
      const averageRating = sumOfScores / ratings.length;
      const ratingCount = ratings.length;

      await mongoose.model("Movie").findByIdAndUpdate(movieId, {
        averageRating: averageRating.toFixed(1),
        ratingCount: ratingCount,
      });
    } else {
      await mongoose.model("Movie").findByIdAndUpdate(movieId, {
        averageRating: 0,
        ratingCount: 0,
      });
    }
  } catch (err) {
    console.error(err);
  }
};

ratingSchema.post("save", function () {
  this.constructor.calculateAverageRating(this.movie);
});

ratingSchema.post("remove", function () {
  this.constructor.calculateAverageRating(this.movie);
});

module.exports = mongoose.model("Rating", ratingSchema);
