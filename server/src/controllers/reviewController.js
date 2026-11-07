const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// POST /api/reviews  (customer, only for completed bookings, once per booking)
exports.createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment } = req.body;

    const booking = await Booking.findOne({ _id: bookingId, customer: req.user._id });
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }
    if (booking.status !== 'completed') {
      res.status(400);
      throw new Error('You can review only completed bookings');
    }
    if (booking.reviewed) {
      res.status(400);
      throw new Error('You already reviewed this booking');
    }

    const review = await Review.create({
      booking: booking._id,
      service: booking.service,
      customer: req.user._id,
      provider: booking.provider,
      rating,
      comment,
    });

    booking.reviewed = true;
    await booking.save();

    // Recalculate the service's average rating
    const stats = await Review.aggregate([
      { $match: { service: booking.service } },
      { $group: { _id: '$service', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats.length) {
      await Service.findByIdAndUpdate(booking.service, {
        avgRating: Math.round(stats[0].avg * 10) / 10,
        reviewCount: stats[0].count,
      });
    }

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

// GET /api/reviews/service/:serviceId  (public)
exports.getServiceReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ service: req.params.serviceId })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
};
