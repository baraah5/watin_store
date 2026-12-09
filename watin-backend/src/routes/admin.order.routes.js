const router = require('express').Router();
const c = require('../controllers/admin.order.controller');
const { protect, restrictTo } = require('../middleware/auth'); // <--- ضيفنا الاستيراد

router.use(protect, restrictTo('admin')); // <--- فعلنا الحماية

router.get('/', c.listOrders);
router.get('/export/csv', c.exportOrders);
router.get('/:id', c.getOrder);
router.get('/:id/receipt', c.getReceipt);
router.patch('/:id/verify-payment', c.verifyPayment);
router.patch('/:id/status', c.updateStatus);

module.exports = router;