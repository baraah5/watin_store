const { storageDriver } = require('../../config/env');

const drivers = {
  local: () => require('./local.driver'),
  cloudinary: () => require('./cloudinary.driver'),
};

if (!drivers[storageDriver]) throw new Error(`Unknown STORAGE_DRIVER: ${storageDriver}`);
module.exports = drivers[storageDriver]();