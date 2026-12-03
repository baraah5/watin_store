const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const storage = require('../services/storage');
const { slugify, parseBody } = require('../utils/helpers');

// Generate a unique slug (appends -2, -3... if taken)
const uniqueSlug = async (text, ignoreId) => {
  const base = slugify(text);
  let slug = base;
  let i = 2;
  while (await Category.exists({ slug, ...(ignoreId && { _id: { $ne: ignoreId } }) })) {
    slug = `${base}-${i++}`;
  }
  return slug;
};

// PUBLIC: active categories only
exports.listPublic = catchAsync(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, results: categories.length, categories });
});

// ADMIN: all categories with product counts
exports.listAdmin = catchAsync(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, createdAt: 1 }).lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  categories.forEach((c) => (c.productsCount = map[String(c._id)] || 0));
  res.json({ success: true, results: categories.length, categories });
});

exports.create = catchAsync(async (req, res) => {
  const body = parseBody(req);
  if (!body.name?.ar || !body.name?.en) throw new AppError('name.ar and name.en are required', 422);

  const doc = {
    name: body.name,
    slug: await uniqueSlug(body.slug || body.name.en),
    order: body.order ?? 0,
    isActive: body.isActive ?? true,
  };
  if (req.file) {
    const up = await storage.upload(req.file, 'public');
    doc.image = { url: up.url, key: up.key };
  }
  const category = await Category.create(doc);
  res.status(201).json({ success: true, category });
});

exports.update = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  const body = parseBody(req);

  if (body.name) {
    category.name.ar = body.name.ar ?? category.name.ar;
    category.name.en = body.name.en ?? category.name.en;
  }
  if (body.slug) category.slug = await uniqueSlug(body.slug, category._id);
  if (body.order !== undefined) category.order = body.order;
  if (body.isActive !== undefined) category.isActive = body.isActive;

  if (req.file) {
    if (category.image?.key) await storage.delete(category.image.key);
    const up = await storage.upload(req.file, 'public');
    category.image = { url: up.url, key: up.key };
  }
  await category.save();
  res.json({ success: true, category });
});

exports.remove = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);

  const count = await Product.countDocuments({ category: category._id });
  if (count > 0) {
    throw new AppError(`Cannot delete: ${count} product(s) use this category. Move or delete them first.`, 409);
  }
  if (category.image?.key) await storage.delete(category.image.key);
  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});