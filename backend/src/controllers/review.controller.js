const Review = require('../models/review.model');
const Booking = require('../models/booking.model');

exports.addReview = async (req, res) => {
  const { garageId, rating, comment } = req.body;

  // Check if user has a completed booking with this garage
  const booking = await Booking.findOne({
    userId: req.user.id,
    garageId: garageId,
    status: 'DELIVERED',
  });

  if (!booking) {
    return res.status(400).json({ 
      success: false, 
      error: 'You must have a delivered service from this garage to leave a review' 
    });
  }

  const review = await Review.create({
    userId: req.user.id,
    garageId,
    rating,
    comment,
  });

  res.status(201).json({ success: true, data: review });
};

exports.getGarageReviews = async (req, res) => {
  const reviews = await Review.find({ garageId: req.params.garageId }).populate('userId');
  res.status(200).json({ success: true, count: reviews.length, data: reviews });
};
