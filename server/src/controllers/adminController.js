const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');

// GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [customers, providers, pendingProviders, services, bookings] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider', isApproved: true }),
      User.countDocuments({ role: 'provider', isApproved: false }),
      Service.countDocuments(),
      Booking.countDocuments(),
    ]);
    res.json({ customers, providers, pendingProviders, services, bookings });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users?role=provider
exports.getUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.approved) filter.isApproved = req.query.approved === 'true';
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/providers/:id/approve
exports.approveProvider = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'provider' });
    if (!user) {
      res.status(404);
      throw new Error('Provider not found');
    }
    user.isApproved = true;
    await user.save();
    res.json(user);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/users/:id/block   body: { blocked: true|false }
exports.toggleBlock = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role === 'admin') {
      res.status(404);
      throw new Error('User not found');
    }
    user.isBlocked = Boolean(req.body.blocked);
    await user.save();

    // A blocked provider's services should disappear from search
    if (user.role === 'provider') {
      await Service.updateMany({ provider: user._id }, { isActive: !user.isBlocked });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/bookings
exports.getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('service', 'title category')
      .populate('customer', 'name email')
      .populate('provider', 'name email')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};
