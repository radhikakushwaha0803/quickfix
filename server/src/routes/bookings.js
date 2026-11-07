const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('customer'), c.createBooking);
router.get('/mine', authorize('customer', 'provider'), c.getMyBookings);
router.patch('/:id/status', authorize('customer', 'provider'), c.updateStatus);

module.exports = router;
