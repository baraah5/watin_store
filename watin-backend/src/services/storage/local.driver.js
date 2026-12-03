const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '../../../uploads');
// visibility: 'public' => uploads/products | 'private' => uploads/receipts
const FOLDERS = { public: 'products', private: 'receipts' };

exports.upload = async (file, visibility = 'public') => {
  const folder = FOLDERS[visibility];
  const ext = path.extname(file.originalname).toLowerCase();
  const name = crypto.randomBytes(16).toString('hex') + ext;
  const key = `${folder}/${name}`;
  await fs.mkdir(path.join(ROOT, folder), { recursive: true });
  await fs.writeFile(path.join(ROOT, key), file.buffer);
  return { key, url: visibility === 'public' ? `/uploads/${key}` : null };
};

exports.delete = async (key) => {
  try {
    await fs.unlink(path.join(ROOT, key));
  } catch (_) {}
};

// Absolute path (used to stream private files via protected endpoint)
exports.getPath = (key) => path.join(ROOT, key);
exports.getPublicUrl = (key) => `/uploads/${key}`;
