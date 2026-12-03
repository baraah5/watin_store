const mongoose = require('mongoose');

const paymentMethodSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    instructions: { ar: String, en: String },
    account: String, // wallet number / email / IBAN
  },
  { _id: false }
);

// Singleton document
const storeSettingsSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: 'main', unique: true },
    storeName: { ar: { type: String, default: 'وتين ستور' }, en: { type: String, default: 'Watin Store' } },
    logo: { url: String, key: String },
    currency: { type: String, enum: ['ILS', 'USD'], default: 'ILS' },
    contact: { phone: String, email: String, whatsapp: String, address: String },
    paymentMethods: {
      jawwal_pay: paymentMethodSchema,
      paypal: paymentMethodSchema,
      bank_of_palestine: paymentMethodSchema,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
