const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const passRule = (f) =>
  body(f).isLength({ min: 8 }).withMessage('min 8 chars')
    .matches(/[A-Za-z]/).withMessage('must contain a letter')
    .matches(/\d/).withMessage('must contain a number');

router.post('/register',
  [body('fullName').notEmpty(), body('email').isEmail(), passRule('password')], validate, c.register);
router.get('/verify-email/:token', c.verifyEmail);
router.post('/login', [body('email').isEmail(), body('password').notEmpty()], validate, c.login);
router.post('/logout', protect, c.logout);
router.post('/forgot-password', [body('email').isEmail()], validate, c.forgotPassword);
router.patch('/reset-password/:token', [passRule('password')], validate, c.resetPassword);

router.get('/me', protect, c.me);
router.patch('/me', protect, c.updateProfile);
router.patch('/change-password', protect,
  [body('currentPassword').notEmpty(), passRule('newPassword')], validate, c.changePassword);

module.exports = router;
