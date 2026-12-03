const { nodeEnv } = require('../config/env');

module.exports = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message;

  if (err.name === 'ValidationError') { status = 422; message = Object.values(err.errors).map((e) => e.message).join(', '); }
  if (err.code === 11000) { status = 409; message = `Duplicate value: ${Object.keys(err.keyValue).join(', ')}`; }
  if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}`; }
  if (err.code === 'LIMIT_FILE_SIZE') { status = 422; message = 'File too large (max 5MB)'; }

  if (status === 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status === 500 && nodeEnv === 'production' ? 'Internal server error' : message,
  });
};
