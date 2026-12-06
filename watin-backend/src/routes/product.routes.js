const router = require('express').Router();
const c = require('../controllers/product.controller');
const { protect, restrictTo } = require('../middleware/auth');
const { productImages } = require('../middleware/upload');

// Public
router.get('/', c.listPublic);
router.get('/facets', c.facets); // must stay above '/:id'
router.get('/:id', c.getPublic);

module.exports = router;

// Admin router (mounted at /api/admin/products)
const admin = require('express').Router();
// admin.use(protect, restrictTo('admin')); // معطل مؤقتاً للتطوير
admin.get('/', c.listAdmin);
admin.post('/', productImages.array('images', 8), c.create);
admin.get('/:id', c.getAdmin);
admin.patch('/:id', productImages.array('images', 8), c.update);
admin.patch('/:id/publish', c.setPublish);
admin.delete('/:id', c.remove);
module.exports.admin = admin;