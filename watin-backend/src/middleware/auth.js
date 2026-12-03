const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const { jwtSecret } = require('../config/env');

const extractToken = (req) => {
  const h = req.headers.authorization;
  if (h && h.startsWith('Bearer ')) return h.split(' ')[1];
  return null;
};

// Requires a valid token
exports.protect = catchAsync(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw new AppError('Please log in', 401);

  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new AppError('User no longer exists', 401);
  if (user.passwordChangedAt && decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    throw new AppError('Password changed, please log in again', 401);
  }
  req.user = user;
  next();
});

// Token optional (guest checkout): sets req.user if present
exports.optionalAuth = catchAsync(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.id);
    if (user && user.isActive) req.user = user;
  } catch (_) {}
  next();
});

exports.restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return next(new AppError('Forbidden', 403));
  next();
};
