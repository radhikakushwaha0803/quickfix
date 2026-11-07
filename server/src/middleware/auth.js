const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Checks the JWT and attaches the user to req.user
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      res.status(401);
      throw new Error('Not logged in');
    }
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401);
      throw new Error('User no longer exists');
    }
    if (user.isBlocked) {
      res.status(403);
      throw new Error('Your account has been blocked');
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      res.status(401);
      err.message = 'Invalid or expired token';
    }
    next(err);
  }
};

// Role-based access: authorize('admin'), authorize('provider', 'admin')
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error(`Role '${req.user.role}' is not allowed to do this`));
    }
    next();
  };

module.exports = { protect, authorize };
