const router = require('express').Router();
const c = require('../controllers/admin.settings.controller');
const { productImages } = require('../middleware/upload'); 

router.get('/', c.getSettings);
router.patch('/', productImages.single('logo'), c.updateSettings);

module.exports = router;