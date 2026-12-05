const router = require('express').Router();
const c = require('../controllers/order.controller');
const { receipt } = require('../middleware/upload');

// Public route (guest checkout)
router.post('/', receipt.single('receipt'), c.createOrder);

module.exports = router;