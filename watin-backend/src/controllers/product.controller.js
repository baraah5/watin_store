const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const storage = require('../services/storage');
const { escapeRegex, parseBody, toInt } = require('../utils/helpers');

const { SIZES } = Product;
const EDITABLE = ['title', 'caption', 'description', 'fabric', 'price', 'category', 'colors', 'sizes', 'isPublished', 'inStock'];

const populateCat = { path: 'category', select: 'name slug' };

// Build a Mongo filter from query params (shared by public + admin lists)
const buildFilter = async (q, { admin }) => {
  const filter = {};
  if (!admin) filter.isPublished = true;
  else if (q.published === 'true') filter.isPublished = true;
  else if (q.published === 'false') filter.isPublished = false;

  if (q.category) {
    if (mongoose.isValidObjectId(q.category)) filter.category = q.category;
    else {
      const cat = await Category.findOne({ slug: String(q.category).toLowerCase() });
      filter.category = cat ? cat._id : null; // unknown slug => no results
    }
  }
  if (q.size) filter.sizes = String(q.size).toUpperCase();
  if (q.color) filter['colors.hex'] = new RegExp(`^${escapeRegex(q.color.startsWith('#') ? q.color : '#' + q.color)}$`, 'i');
  if (q.inStock === 'true') filter.inStock = true;

  if (q.minPrice || q.maxPrice) {
    filter.price = {};
    if (q.minPrice) filter.price.$gte = Number(q.minPrice);
    if (q.maxPrice) filter.price.$lte = Number(q.maxPrice);
  }
  if (q.search) {
    // regex (not $text) so Arabic partial words work
    const rx = new RegExp(escapeRegex(q.search.trim()), 'i');
    filter.$or = [{ 'title.ar': rx }, { 'title.en': rx }, { 'caption.ar': rx }, { 'caption.en': rx }];
  }
  return filter;
};

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
};

const list = (admin) =>
  catchAsync(async (req, res) => {
    const page = toInt(req.query.page, 1, 1, 100000);
    const limit = toInt(req.query.limit, 12, 1, 60);
    const filter = await buildFilter(req.query, { admin });
    const sort = SORTS[req.query.sort] || SORTS.newest;

    const [products, total] = await Promise.all([
      Product.find(filter).populate(populateCat).sort(sort).skip((page - 1) * limit).limit(limit),
      Product.countDocuments(filter),
    ]);
    res.json({ success: true, total, page, pages: Math.ceil(total / limit), results: products.length, products });
  });

exports.listPublic = list(false);
exports.listAdmin = list(true);

exports.getPublic = catchAsync(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isPublished: true }).populate(populateCat);
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, product });
});

exports.getAdmin = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(populateCat);
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, product });
});

// PUBLIC: values available for the filter UI (only from published products)
exports.facets = catchAsync(async (req, res) => {
  const match = { isPublished: true };
  const [colors, sizes, price] = await Promise.all([
    Product.aggregate([
      { $match: match },
      { $unwind: '$colors' },
      { $group: { _id: { $toLower: '$colors.hex' }, name: { $first: '$colors.name' } } },
      { $sort: { _id: 1 } },
    ]),
    Product.aggregate([{ $match: match }, { $unwind: '$sizes' }, { $group: { _id: '$sizes' } }]),
    Product.aggregate([{ $match: match }, { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }]),
  ]);
  res.json({
    success: true,
    colors: colors.map((c) => ({ hex: c._id, name: c.name })),
    sizes: sizes.map((s) => s._id).sort((a, b) => SIZES.indexOf(a) - SIZES.indexOf(b)),
    price: price[0] ? { min: price[0].min, max: price[0].max } : { min: 0, max: 0 },
  });
});

// ---- validation helpers ----
const validateFields = async (data, { partial }) => {
  if (!partial || data.title !== undefined) {
    if (!data.title?.ar) throw new AppError('title.ar is required', 422);
  }
  if (!partial || data.price !== undefined) {
    if (data.price === undefined || Number.isNaN(Number(data.price)) || Number(data.price) < 0)
      throw new AppError('price must be a number >= 0', 422);
  }
  if (!partial || data.category !== undefined) {
    if (!mongoose.isValidObjectId(data.category) || !(await Category.exists({ _id: data.category })))
      throw new AppError('Valid category is required', 422);
  }
  if (data.sizes !== undefined) {
    if (!Array.isArray(data.sizes) || data.sizes.some((s) => !SIZES.includes(s)))
      throw new AppError(`sizes must be an array of: ${SIZES.join(', ')}`, 422);
  }
  if (data.colors !== undefined) {
    const ok = Array.isArray(data.colors) && data.colors.every((c) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c?.hex || ''));
    if (!ok) throw new AppError('colors must be an array of { name:{ar,en}, hex:"#RRGGBB" }', 422);
  }
};

const uploadAll = async (files = []) => {
  const out = [];
  try {
    for (const f of files) {
      const up = await storage.upload(f, 'public');
      out.push({ url: up.url, key: up.key });
    }
  } catch (e) {
    await Promise.all(out.map((i) => storage.delete(i.key))); // roll back partial uploads
    throw new AppError('Image upload failed, please try again', 500);
  }
  return out;
};

exports.create = catchAsync(async (req, res) => {
  const data = parseBody(req);
  await validateFields(data, { partial: false });

  const images = await uploadAll(req.files);
  if (data.isPublished && images.length === 0) {
    throw new AppError('Add at least one image before publishing', 422);
  }

  const doc = {};
  EDITABLE.forEach((k) => data[k] !== undefined && (doc[k] = data[k]));
  doc.images = images;

  try {
    const product = await Product.create(doc);
    await product.populate(populateCat);
    res.status(201).json({ success: true, product });
  } catch (e) {
    await Promise.all(images.map((i) => storage.delete(i.key)));
    throw e;
  }
});

exports.update = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  const data = parseBody(req);
  await validateFields(data, { partial: true });

  EDITABLE.forEach((k) => data[k] !== undefined && (product[k] = data[k]));

  // remove selected images (by storage key)
  const toRemove = Array.isArray(data.removeImages) ? data.removeImages : [];
  const removed = product.images.filter((i) => toRemove.includes(i.key));
  product.images = product.images.filter((i) => !toRemove.includes(i.key));

  // add newly uploaded images
  const added = await uploadAll(req.files);
  product.images.push(...added);

  if (product.isPublished && product.images.length === 0) {
    await Promise.all(added.map((i) => storage.delete(i.key)));
    throw new AppError('A published product needs at least one image', 422);
  }

  try {
    await product.save();
  } catch (e) {
    await Promise.all(added.map((i) => storage.delete(i.key)));
    throw e;
  }
  await Promise.all(removed.map((i) => storage.delete(i.key)));
  await product.populate(populateCat);
  res.json({ success: true, product });
});

exports.setPublish = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  const next = req.body.isPublished !== undefined ? Boolean(req.body.isPublished) : !product.isPublished;
  if (next && product.images.length === 0) throw new AppError('Add at least one image before publishing', 422);

  product.isPublished = next;
  await product.save();
  res.json({ success: true, product });
});

exports.remove = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  await Promise.all(product.images.map((i) => storage.delete(i.key)));
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});
