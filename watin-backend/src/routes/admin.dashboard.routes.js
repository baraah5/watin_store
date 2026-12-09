const router = require('express').Router();
const c = require('../controllers/admin.dashboard.controller');
const { protect, restrictTo } = require('../middleware/auth'); // <--- ضيفنا الاستيراد

router.use(protect, restrictTo('admin')); // <--- فعلنا الحماية

router.get('/stats', c.getStats);

module.exports = router;