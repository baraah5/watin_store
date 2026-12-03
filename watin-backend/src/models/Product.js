const mongoose = require('mongoose');

const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

const productSchema = new mongoose.Schema(
  {
    title: {
      ar: { type: String, required: true, trim: true },
      en: { type: String, trim: true },
    },
    caption: { ar: String, en: String },
    description: { ar: String, en: String },
    fabric: { ar: String, en: String },
    price: { type: Number, required: true, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    colors: [{ name: { ar: String, en: String }, hex: { type: String, required: true } }],
    sizes: [{ type: String, enum: SIZES }],
    images: [{ url: { type: String, required: true }, key: String }],
    isPublished: { type: Boolean, default: false, index: true },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ 'title.ar': 'text', 'title.en': 'text', 'caption.ar': 'text', 'caption.en': 'text' });

module.exports = mongoose.model('Product', productSchema);
module.exports.SIZES = SIZES;
