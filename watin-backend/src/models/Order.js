const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'pending_payment_verification',
  'payment_verified',
  'processing',
  'shipped',
  'completed',
  'cancelled',
];
// التعديل هنا: ضفنا palpay
const PAYMENT_METHODS = ['jawwal_pay', 'palpay', 'bank_of_palestine'];

// Snapshot of product at purchase time (prices/titles may change later)
const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  title: { ar: String, en: String },
  image: String,
  color: { name: { ar: String, en: String }, hex: String },
  size: String,
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true }, // null = guest
    buyer: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      email: String,
    },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    currency: { type: String, enum: ['ILS', 'USD'], default: 'ILS' },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    receipt: { type: mongoose.Schema.Types.ObjectId, ref: 'PaymentReceipt' },
    paymentStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    paymentRejectReason: String,
    status: { type: String, enum: ORDER_STATUSES, default: 'pending_payment_verification', index: true },
    cancelReason: String,
    statusHistory: [
      {
        status: String,
        note: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
      },
    ],
    guestToken: { type: String, select: false },
  },
  { timestamps: true }
);

orderSchema.pre('validate', function (next) {
  if (!this.orderNumber) {
    this.orderNumber = 'WT-' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;