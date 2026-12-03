require('dns').setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const StoreSettings = require('../src/models/StoreSettings');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  // Admin
  const email = process.env.ADMIN_EMAIL;
  if (!(await User.findOne({ email }))) {
    await User.create({
      fullName: 'مدير وتين ستور', email, password: process.env.ADMIN_PASSWORD,
      role: 'admin', isEmailVerified: true, acceptedTermsAt: new Date(),
    });
    console.log(`Admin created: ${email}`);
  } else console.log('Admin already exists');

  // Store settings (test payment values - change later from admin settings)
  await StoreSettings.findOneAndUpdate(
    { singleton: 'main' },
    {
      singleton: 'main',
      currency: 'ILS',
      contact: { phone: '0599000000', email: 'info@watin.store', whatsapp: '0599000000', address: 'غزة، فلسطين' },
      paymentMethods: {
        jawwal_pay: { enabled: true, account: '0599123456',
          instructions: { ar: 'حوّل المبلغ إلى محفظة جوال باي على الرقم 0599123456 ثم ارفع صورة الإيصال.', en: 'Transfer to Jawwal Pay wallet 0599123456 then upload the receipt.' } },
        paypal: { enabled: true, account: 'pay@watin.store',
          instructions: { ar: 'أرسل المبلغ عبر PayPal إلى pay@watin.store ثم ارفع صورة الإيصال.', en: 'Send via PayPal to pay@watin.store then upload the receipt.' } },
        bank_of_palestine: { enabled: true, account: 'PS00 PALS 0000 0000 0000 0000 0000 0',
          instructions: { ar: 'حوّل إلى حساب بنك فلسطين: PS00 PALS 0000 0000 0000 0000 0000 0 ثم ارفع الإيصال.', en: 'Transfer to Bank of Palestine: PS00 PALS 0000 0000 0000 0000 0000 0 then upload the receipt.' } },
      },
    },
    { upsert: true, new: true }
  );

  // Categories
  const cats = [
    { slug: 'dresses', name: { ar: 'فساتين', en: 'Dresses' }, order: 1 },
    { slug: 'blouses', name: { ar: 'بلوزات', en: 'Blouses' }, order: 2 },
    { slug: 'trousers', name: { ar: 'بناطيل', en: 'Trousers' }, order: 3 },
  ];
  const catDocs = {};
  for (const c of cats) {
    catDocs[c.slug] = await Category.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, new: true });
  }

  // Sample products (no images yet - upload from admin panel)
  if ((await Product.countDocuments()) === 0) {
    const black = { name: { ar: 'أسود', en: 'Black' }, hex: '#111111' };
    const beige = { name: { ar: 'بيج', en: 'Beige' }, hex: '#D9C5A0' };
    const navy = { name: { ar: 'كحلي', en: 'Navy' }, hex: '#1F2A44' };
    await Product.insertMany([
      { title: { ar: 'فستان سهرة أنيق', en: 'Elegant Evening Dress' }, caption: { ar: 'إطلالة راقية لكل مناسبة' },
        description: { ar: 'فستان طويل بقصة أنيقة.' }, fabric: { ar: 'ساتان' }, price: 220,
        category: catDocs.dresses._id, colors: [black, navy], sizes: ['S', 'M', 'L', 'XL'], isPublished: true },
      { title: { ar: 'بلوزة قطن ناعمة', en: 'Soft Cotton Blouse' }, caption: { ar: 'خفيفة ومريحة' },
        description: { ar: 'بلوزة قطنية للاستخدام اليومي.' }, fabric: { ar: 'قطن 100%' }, price: 85,
        category: catDocs.blouses._id, colors: [beige, black], sizes: ['XS', 'S', 'M', 'L'], isPublished: true },
      { title: { ar: 'بنطلون قماش واسع', en: 'Wide-Leg Trousers' }, caption: { ar: 'قصة عصرية' },
        description: { ar: 'بنطلون واسع مريح.' }, fabric: { ar: 'كريب' }, price: 120,
        category: catDocs.trousers._id, colors: [black, beige], sizes: ['M', 'L', 'XL', '2XL'], isPublished: true },
    ]);
    console.log('Sample products created');
  }

  console.log('Seed done');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
