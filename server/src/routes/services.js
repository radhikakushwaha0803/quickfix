const router = require('express').Router();
const c = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', c.getServices);
router.get('/categories', c.getCategories);
router.get('/mine', protect, authorize('provider'), c.getMyServices);
router.get('/:id', c.getService);

router.post('/', protect, authorize('provider'), c.createService);
router.put('/:id', protect, authorize('provider'), c.updateService);
router.delete('/:id', protect, authorize('provider'), c.deleteService);

module.exports = router;
