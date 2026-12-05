const Order = require('../models/Order');
const Product = require('../models/Product');
const PaymentReceipt = require('../models/PaymentReceipt');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const storage = require('../services/storage');

exports.createOrder = catchAsync(async (req, res) => {
  // 1. قراءة البيانات (لأنها بتيجي كنصوص من الـ FormData)
  let buyer = req.body.buyer;
  let items = req.body.items;
  const { paymentMethod, currency = 'ILS' } = req.body;

  // تحويل النصوص إلى JSON
  try {
    if (typeof buyer === 'string') buyer = JSON.parse(buyer);
    if (typeof items === 'string') items = JSON.parse(items);
  } catch (e) {
    throw new AppError('Invalid data format', 400);
  }

  // 2. التحقق من البيانات الأساسية
  if (!buyer?.fullName || !buyer?.phone || !buyer?.address) {
    throw new AppError('Name, phone, and address are required', 422);
  }
  if (!items || items.length === 0) {
    throw new AppError('Cart is empty', 422);
  }
  if (!req.file) {
    throw new AppError('Payment receipt is required', 422);
  }

  // 3. التحقق من المنتجات وحساب الإجمالي (عشان نمنع التلاعب بالأسعار)
  let totalAmount = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item._id);
    if (!product || !product.isPublished) {
      throw new AppError(`Product not found or unavailable: ${item._id}`, 404);
    }
    if (item.quantity < 1) {
      throw new AppError('Quantity must be at least 1', 422);
    }

    const itemTotal = product.price * item.quantity;
    totalAmount += itemTotal;

    orderItems.push({
      product: product._id,
      title: product.title,
      image: product.images?.[0]?.url || null,
      color: item.color ? { name: item.color.name, hex: item.color.hex } : null,
      size: item.size,
      quantity: item.quantity,
      unitPrice: product.price,
    });
  }

  // 4. رفع الإيصال
  const uploaded = await storage.upload(req.file, 'private');

  // 5. إنشاء الإيصال في الداتا بيز
  const receipt = await PaymentReceipt.create({
    file: {
      key: uploaded.key,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
    status: 'pending',
  });

  // 6. إنشاء الطلب
  const order = await Order.create({
    buyer,
    items: orderItems,
    currency,
    totalAmount,
    paymentMethod,
    receipt: receipt._id,
    status: 'pending_payment_verification',
  });

  // ربط الإيصال بالطلب
  receipt.order = order._id;
  await receipt.save();

  res.status(201).json({
    success: true,
    message: 'Order submitted successfully',
    order: {
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      status: order.status,
    },
  });
});