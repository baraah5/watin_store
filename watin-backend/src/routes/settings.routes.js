const router = require('express').Router();
const c = require('../controllers/settings.controller');

router.get('/', c.getPublic);

module.exports = router;
