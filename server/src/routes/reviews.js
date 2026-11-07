const router = require('express').Router();
const c = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.get('/service/:serviceId', c.getServiceReviews);
router.post('/', protect, authorize('customer'), c.createReview);

module.exports = router;
