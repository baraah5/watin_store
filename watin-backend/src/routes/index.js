const router = require('express').Router();

router.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));
router.use('/auth', require('./auth.routes'));

// Public storefront
router.use('/settings', require('./settings.routes'));
router.use('/categories', require('./category.routes'));
router.use('/products', require('./product.routes'));
router.use('/admin/orders', require('./admin.order.routes'));

router.use('/orders', require('./order.routes'));

router.use('/admin/dashboard', require('./admin.dashboard.routes'));

router.use('/admin/settings', require('./admin.settings.routes'));

// Admin
router.use('/admin/categories', require('./category.routes').admin);
router.use('/admin/products', require('./product.routes').admin);

// Next sprints: orders, receipts, dashboard, notifications

module.exports = router;
