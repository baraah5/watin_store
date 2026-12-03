const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    file: {
      key: { type: String, required: true }, // storage key (private)
      originalName: String,
      mimeType: String,
      size: Number,
    },
    status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    rejectReason: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('PaymentReceipt', receiptSchema);
