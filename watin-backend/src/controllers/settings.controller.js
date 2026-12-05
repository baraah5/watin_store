const StoreSettings = require('../models/StoreSettings');
const catchAsync = require('../utils/catchAsync');

const DEFAULTS = {
  storeName: { ar: 'وتين ستور', en: 'Watin Store' },
  logo: null,
  currency: 'ILS',
  contact: {},
};

// PUBLIC: only fields that are safe to show to visitors.
exports.getPublic = catchAsync(async (req, res) => {
  const s = await StoreSettings.findOne({ singleton: 'main' }).lean();
  const settings = s
    ? {
        storeName: s.storeName || DEFAULTS.storeName,
        logo: s.logo?.url ? { url: s.logo.url } : null,
        currency: s.currency || DEFAULTS.currency,
        contact: s.contact || {},
      }
    : DEFAULTS;
  res.json({ success: true, settings });
});

// PUBLIC: Payment instructions for checkout
exports.getPaymentMethods = catchAsync(async (req, res) => {
  const s = await StoreSettings.findOne({ singleton: 'main' }).lean();
  if (!s) {
    return res.json({ success: true, paymentMethods: {} });
  }
  res.json({ success: true, paymentMethods: s.paymentMethods || {} });
});

// TEMPORARY: Seed default settings for development
// Note: This will DELETE existing settings and create fresh ones
exports.seedDefaults = catchAsync(async (req, res) => {
  // مسح أي إعدادات قديمة لضمان التحديث
  await StoreSettings.deleteMany({});
  
  // إنشاء إعدادات جديدة
  const s = await StoreSettings.create({
    singleton: 'main',
    storeName: { ar: 'وتين ستور', en: 'Watin Store' },
    currency: 'ILS',
    contact: { phone: '0599123456', email: 'info@watinstore.com' },
    paymentMethods: {
      jawwal_pay: {
        enabled: true,
        instructions: { 
          ar: 'حوّل المبلغ إلى محفظة جوال باي على الرقم 0599123456 ثم ارفع صورة الإيصال.', 
          en: 'Transfer to Jawwal Pay wallet 0599123456 then upload the receipt.' 
        },
        account: '0599123456',
      },
      palpay: { 
        enabled: true,
        instructions: { 
          ar: 'أرسل المبلغ عبر PalPay إلى رقم الجوال 0599123456 ثم ارفع صورة الإيصال.', 
          en: 'Send via PalPay to the mobile number 0599123456 then upload the receipt.' 
        },
        account: '0599123456',
      },
      bank_of_palestine: {
        enabled: true,
        instructions: { 
          ar: 'حوّل إلى حساب بنك فلسطين: PS00 PALS 0000 0000 0000 0000 0000 0 ثم ارفع الإيصال.', 
          en: 'Transfer to Bank of Palestine: PS00 PALS 0000 0000 0000 0000 0000 0 then upload the receipt.' 
        },
        account: 'PS00 PALS 0000 0000 0000 0000 0000 0',
      },
    },
  });
  
  res.json({ success: true, settings: s });
});