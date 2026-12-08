const router = require('express').Router();
const c = require('../controllers/admin.dashboard.controller');

router.get('/stats', c.getStats);

module.exports = router;