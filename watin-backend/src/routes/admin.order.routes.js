const router = require('express').Router();
const c = require('../controllers/admin.order.controller');

// router.use(protect, restrictTo('admin')); // معطل مؤقتاً للتطوير

router.get('/', c.listOrders);
router.get('/export/csv', c.exportOrders); // مسار التصدير (لازم يكون فوق /:id)
router.get('/:id', c.getOrder);
router.get('/:id/receipt', c.getReceipt);
router.patch('/:id/verify-payment', c.verifyPayment);
router.patch('/:id/status', c.updateStatus);

module.exports = router;