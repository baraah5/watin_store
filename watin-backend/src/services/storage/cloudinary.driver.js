const cloudinary = require('cloudinary').v2;
const { cloudinary: config } = require('../../config/env');

cloudinary.config({
  cloud_name: config.cloudName,
  api_key: config.apiKey,
  api_secret: config.apiSecret,
});

exports.upload = (file, visibility = 'public') => {
  return new Promise((resolve, reject) => {
    const folder = visibility === 'private' ? 'watin_receipts' : 'watin_products';
    
    cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          key: result.public_id,
          url: result.secure_url,
        });
      }
    ).end(file.buffer);
  });
};

exports.delete = async (key) => {
  try {
    await cloudinary.uploader.destroy(key);
  } catch (error) {
    console.error('Failed to delete from Cloudinary:', error.message);
  }
};

exports.getPublicUrl = (key) => key;
exports.getPath = (key) => key;