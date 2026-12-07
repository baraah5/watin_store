const Order = require('../models/Order');
const PaymentReceipt = require('../models/PaymentReceipt');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const storage = require('../services/storage');
const fs = require('fs/promises');

// عرض كل الطلبات
exports.listOrders = catchAsync(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate('receipt')
    .sort({ createdAt: -1 });

  res.json({ success: true, results: orders.length, orders });
});

// عرض تفاصيل طلب واحد
exports.getOrder = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('receipt');
  if (!order) throw new AppError('Order not found', 404);
  res.json({ success: true, order });
});

// تأكيد أو رفض الدفع
exports.verifyPayment = catchAsync(async (req, res) => {
  const { action, reason } = req.body; // action: 'verify' or 'reject'
  const order = await Order.findById(req.params.id).populate('receipt');
  if (!order) throw new AppError('Order not found', 404);
  if (!order.receipt) throw new AppError('No receipt attached to this order', 400);

  if (action === 'verify') {
    order.paymentStatus = 'verified';
    order.status = 'payment_verified';
    order.receipt.status = 'verified';
    order.receipt.reviewedAt = Date.now();
  } else if (action === 'reject') {
    if (!reason) throw new AppError('Rejection reason is required', 422);
    order.paymentStatus = 'rejected';
    order.paymentRejectReason = reason;
    order.receipt.status = 'rejected';
    order.receipt.rejectReason = reason;
    order.receipt.reviewedAt = Date.now();
  } else {
    throw new AppError('Invalid action', 400);
  }

  // إضافة الحالة للتاريخ
  order.statusHistory.push({
    status: order.status,
    note: action === 'verify' ? 'Payment verified by admin' : `Payment rejected: ${reason}`,
  });

  await order.receipt.save();
  await order.save();

  res.json({ success: true, message: `Payment ${action}d successfully`, order });
});

// تحديث حالة الطلب
exports.updateStatus = catchAsync(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['processing', 'shipped', 'completed', 'cancelled'];
  
  if (!validStatuses.includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);

  order.status = status;
  if (status === 'cancelled') order.cancelReason = note;
  
  order.statusHistory.push({ status, note });
  await order.save();

  res.json({ success: true, message: 'Status updated', order });
});

// تحميل صورة الإيصال (محمية)
exports.getReceipt = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('receipt');
  if (!order || !order.receipt) throw new AppError('Receipt not found', 404);

  const receipt = order.receipt;
  const filePath = storage.getPath(receipt.file.key); // المسار الفعلي للملف

  try {
    // نتحقق إن الملف موجود
    await fs.access(filePath);
    // نبعته للمتصفح كـ صورة أو PDF
    res.setHeader('Content-Type', receipt.file.mimeType);
    res.sendFile(filePath);
  } catch (err) {
    throw new AppError('Receipt file missing from storage', 404);
  }
});