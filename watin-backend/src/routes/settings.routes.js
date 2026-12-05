const router = require('express').Router();
const c = require('../controllers/settings.controller');

router.get('/', c.getPublic);
router.get('/payment-methods', c.getPaymentMethods);
router.get('/seed', c.seedDefaults);

module.exports = router;