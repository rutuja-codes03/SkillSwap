const Review = require('../models/Review');
const User = require('../models/User');

const calcAvgRating = async (userId) => {
  const reviews = await Review.find({ reviewee: userId });
  if (reviews.length === 0) {
    await User.findByIdAndUpdate(userId, { avgRating: 0 });
    return;
  }
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await User.findByIdAndUpdate(userId, { avgRating: Math.round(avg * 10) / 10 });
};

module.exports = calcAvgRating;
