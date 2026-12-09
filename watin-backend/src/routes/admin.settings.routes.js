const router = require('express').Router();
const c = require('../controllers/admin.settings.controller');
const { productImages } = require('../middleware/upload');
const { protect, restrictTo } = require('../middleware/auth'); // <--- ضيفنا الاستيراد

router.use(protect, restrictTo('admin')); // <--- فعلنا الحماية

router.get('/', c.getSettings);
router.patch('/', productImages.single('logo'), c.updateSettings);

module.exports = router;