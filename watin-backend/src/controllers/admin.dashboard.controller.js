const Order = require('../models/Order');
const Product = require('../models/Product');
const catchAsync = require('../utils/catchAsync');

exports.getStats = catchAsync(async (req, res) => {
  const [
    totalProducts,
    totalOrders,
    pendingOrders,
    completedOrders,
    revenueData,
  ] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ status: 'pending_payment_verification' }),
    Order.countDocuments({ status: 'completed' }),
    Order.aggregate([
      { $match: { status: { $in: ['completed', 'shipped', 'processing', 'payment_verified'] } } }, // الطلبات المؤكدة
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ])
  ]);

  res.json({
    success: true,
    stats: {
      totalProducts,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: revenueData[0]?.total || 0,
    },
  });
});