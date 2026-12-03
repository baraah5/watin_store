const multer = require('multer');
const AppError = require('../utils/AppError');

const storage = multer.memoryStorage(); // goes through the storage service afterwards

const make = (allowed, maxMB) =>
  multer({
    storage,
    limits: { fileSize: maxMB * 1024 * 1024 },
    fileFilter: (req, file, cb) =>
      allowed.includes(file.mimetype)
        ? cb(null, true)
        : cb(new AppError('Invalid file type', 422)),
  });

exports.productImages = make(['image/jpeg', 'image/png', 'image/webp'], 5);
exports.receipt = make(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'], 5);
