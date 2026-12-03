const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const audit = require('../services/audit.service');
const { sendMail } = require('../services/email.service');
const { jwtSecret, jwtExpiresIn, clientUrl } = require('../config/env');

const sign = (id) => jwt.sign({ id }, jwtSecret, { expiresIn: jwtExpiresIn });
const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');

const sendToken = (user, status, res) => {
  const token = sign(user._id);
  const u = user.toObject();
  ['password', 'emailVerifyToken', 'passwordResetToken', 'passwordResetExpires', '__v'].forEach((k) => delete u[k]);
  res.status(status).json({ success: true, token, user: u });
};

exports.register = catchAsync(async (req, res) => {
  const { fullName, email, password, phone, address, acceptTerms } = req.body;
  if (!acceptTerms) throw new AppError('You must accept the Terms of Service', 422);

  const verifyToken = crypto.randomBytes(32).toString('hex');
  // role is ALWAYS buyer here; admin is created only via seed
  const user = await User.create({
    fullName, email, password, phone, address,
    role: 'buyer',
    acceptedTermsAt: new Date(),
    emailVerifyToken: hash(verifyToken),
  });

  await sendMail({
    to: user.email,
    subject: 'تفعيل حسابك في وتين ستور',
    html: `<p>أهلاً ${user.fullName}،</p><p>اضغط على الرابط لتفعيل حسابك:</p>
           <a href="${clientUrl}/verify-email/${verifyToken}">تفعيل الحساب</a>`,
  });

  sendToken(user, 201, res);
});

exports.verifyEmail = catchAsync(async (req, res) => {
  const user = await User.findOne({ emailVerifyToken: hash(req.params.token) }).select('+emailVerifyToken');
  if (!user) throw new AppError('Invalid verification link', 400);
  user.isEmailVerified = true;
  user.emailVerifyToken = undefined;
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Email verified' });
});

exports.login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    await audit.log('login_failed', req, user?._id, { email });
    throw new AppError('Incorrect email or password', 401);
  }
  if (!user.isActive) throw new AppError('Account disabled', 403);
  await audit.log('login_success', req, user._id);
  sendToken(user, 200, res);
});

exports.logout = (req, res) => {
  // JWT is stateless: the client deletes the token
  res.json({ success: true, message: 'Logged out' });
};

exports.me = (req, res) => res.json({ success: true, user: req.user });

exports.updateProfile = catchAsync(async (req, res) => {
  const allowed = ['fullName', 'phone', 'address', 'language', 'notificationPrefs'];
  allowed.forEach((k) => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
  await req.user.save({ validateBeforeSave: true });
  res.json({ success: true, user: req.user });
});

exports.changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password is incorrect', 401);
  user.password = newPassword;
  await user.save();
  await audit.log('password_changed', req, user._id);
  sendToken(user, 200, res);
});

exports.forgotPassword = catchAsync(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  // same response either way (don't reveal whether the email exists)
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = hash(token);
    user.passwordResetExpires = Date.now() + 30 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    await sendMail({
      to: user.email,
      subject: 'إعادة تعيين كلمة المرور',
      html: `<p>اضغط على الرابط لإعادة تعيين كلمة المرور (صالح 30 دقيقة):</p>
             <a href="${clientUrl}/reset-password/${token}">إعادة التعيين</a>`,
    });
  }
  res.json({ success: true, message: 'If the email exists, a reset link was sent' });
});

exports.resetPassword = catchAsync(async (req, res) => {
  const user = await User.findOne({
    passwordResetToken: hash(req.params.token),
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');
  if (!user) throw new AppError('Token invalid or expired', 400);
  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  await audit.log('password_reset', req, user._id);
  sendToken(user, 200, res);
});
