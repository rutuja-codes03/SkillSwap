const Review = require('../models/Review');
const SwapSession = require('../models/SwapSession');
const calcAvgRating = require('../utils/calcAvgRating');

// POST /api/reviews
const submitReview = async (req, res) => {
  try {
    const { sessionId, revieweeId, rating, comment } = req.body;
    if (!sessionId || !revieweeId || !rating)
      return res.status(400).json({ message: 'sessionId, revieweeId, rating required' });

    const session = await SwapSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.status !== 'completed')
      return res.status(400).json({ message: 'Session not completed yet' });

    const isParticipant =
      session.userA.toString() === req.user._id.toString() ||
      session.userB.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: 'Not a participant' });

    // Prevent double review
    const existing = await Review.findOne({ session: sessionId, reviewer: req.user._id });
    if (existing) return res.status(400).json({ message: 'Already reviewed this session' });

    const review = await Review.create({
      session: sessionId,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating,
      comment,
    });

    await calcAvgRating(revieweeId);
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reviews/:userId
const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name profilePic')
      .sort('-createdAt');
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { submitReview, getUserReviews };
