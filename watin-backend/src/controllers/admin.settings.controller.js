const StoreSettings = require('../models/StoreSettings');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const storage = require('../services/storage');

// جلب الإعدادات الخاصة بالأدمن
exports.getSettings = catchAsync(async (req, res) => {
  let s = await StoreSettings.findOne({ singleton: 'main' });
  if (!s) {
    s = await StoreSettings.create({ singleton: 'main' });
  }
  res.json({ success: true, settings: s });
});

// تحديث الإعدادات
exports.updateSettings = catchAsync(async (req, res) => {
  const s = await StoreSettings.findOne({ singleton: 'main' });
  if (!s) throw new AppError('Settings not found', 404);

  // استقبال البيانات من الـ FormData (لأننا بنبعت صورة)
  let data = req.body;
  if (req.body.data) {
    try {
      data = JSON.parse(req.body.data);
    } catch (e) {
      throw new AppError('Invalid data format', 400);
    }
  }

  // تحديث اسم المتجر والعملة
  if (data.storeName) s.storeName = data.storeName;
  if (data.currency) s.currency = data.currency;
  
  // تحديث بيانات التواصل
  if (data.contact) s.contact = { ...s.contact, ...data.contact };
  
  // تحديث طرق الدفع (المحافظ والحسابات)
  if (data.paymentMethods) {
    Object.keys(data.paymentMethods).forEach(key => {
      // تأكد إن المفتاح موجود في الموديل
      if (s.paymentMethods[key] || key === 'jawwal_pay' || key === 'palpay' || key === 'bank_of_palestine') {
        // دمج البيانات الجديدة مع القديمة (عشان نحافظ على التعليمات والاسم)
        s.paymentMethods[key] = { 
          ...(s.paymentMethods[key] || {}), 
          ...data.paymentMethods[key] 
        };
      }
    });
  }

  // تحديث الشعار (Logo) لو تم رفع صورة جديدة
  if (req.file) {
    try {
      if (s.logo?.key) await storage.delete(s.logo.key);
      const up = await storage.upload(req.file, 'public');
      s.logo = { url: up.url, key: up.key };
    } catch (uploadErr) {
      console.error('Logo upload failed:', uploadErr);
    }
  }

  await s.save();
  res.json({ success: true, settings: s });
});