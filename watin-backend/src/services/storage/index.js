const { storageDriver } = require('../../config/env');

// Later: add cloudinary.driver.js with the same interface
// (upload, delete, getPath/getSignedUrl) and switch via STORAGE_DRIVER.
const drivers = {
  local: () => require('./local.driver'),
};

if (!drivers[storageDriver]) throw new Error(`Unknown STORAGE_DRIVER: ${storageDriver}`);
module.exports = drivers[storageDriver]();
