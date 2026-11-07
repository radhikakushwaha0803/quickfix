const Booking = require('../models/Booking');
const Service = require('../models/Service');

// Which status changes each role may make
// provider: pending -> confirmed | rejected,  confirmed -> completed
// customer: pending | confirmed -> cancelled
const ALLOWED = {
  provider: {
    pending: ['confirmed', 'rejected'],
    confirmed: ['completed'],
  },
  customer: {
    pending: ['cancelled'],
    confirmed: ['cancelled'],
  },
};

// POST /api/bookings  (customer)
exports.createBooking = async (req, res, next) => {
  try {
    const { serviceId, date, address, note } = req.body;

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      res.status(404);
      throw new Error('Service not available');
    }
    if (new Date(date) < new Date()) {
      res.status(400);
      throw new Error('Booking date must be in the future');
    }

    const booking = await Booking.create({
      customer: req.user._id,
      provider: service.provider,
      service: service._id,
      date,
      address,
      note,
      price: service.price,
    });
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/mine
// Customer sees own bookings, provider sees bookings received
exports.getMyBookings = async (req, res, next) => {
  try {
    const filter = req.user.role === 'provider' ? { provider: req.user._id } : { customer: req.user._id };
    if (req.query.status) filter.status = req.query.status;

    const bookings = await Booking.find(filter)
      .populate('service', 'title category')
      .populate('customer', 'name phone')
      .populate('provider', 'name phone')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/:id/status
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const role = req.user.role;
    const ownerField = role === 'provider' ? 'provider' : 'customer';
    if (String(booking[ownerField]) !== String(req.user._id)) {
      res.status(403);
      throw new Error('This is not your booking');
    }

    const allowedNext = (ALLOWED[role] && ALLOWED[role][booking.status]) || [];
    if (!allowedNext.includes(status)) {
      res.status(400);
      throw new Error(`Cannot change status from '${booking.status}' to '${status}'`);
    }

    booking.status = status;
    await booking.save();
    res.json(booking);
  } catch (err) {
    next(err);
  }
};
