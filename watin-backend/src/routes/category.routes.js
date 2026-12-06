const router = require('express').Router();
const c = require('../controllers/category.controller');
const { protect, restrictTo } = require('../middleware/auth');
const { productImages } = require('../middleware/upload');

// Public
router.get('/', c.listPublic);

module.exports = router;

// Admin router (mounted at /api/admin/categories)
const admin = require('express').Router();
// admin.use(protect, restrictTo('admin')); // معطل مؤقتاً للتطوير
admin.get('/', c.listAdmin);
admin.post('/', productImages.single('image'), c.create);
admin.patch('/:id', productImages.single('image'), c.update);
admin.delete('/:id', c.remove);
module.exports.admin = admin;