// إجبار السكريبت على استخدام Google DNS عشان يتخطى مشاكل الشبكة
require('dns').setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const { mongoUri } = require('../src/config/env');

const adminEmail = process.env.ADMIN_EMAIL || 'admin@watin.store';
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456';

async function updateAdmin() {
  try {
    console.log('Connecting to DB...');
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected.');

    let admin = await User.findOne({ email: adminEmail }).select('+password');

    if (admin) {
      console.log('Admin found. Updating password...');
      admin.password = adminPassword;
      await admin.save();
      console.log(`✅ Password updated successfully for: ${adminEmail}`);
    } else {
      console.log('Admin not found. Creating new admin...');
      admin = await User.create({
        fullName: 'Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isEmailVerified: true,
        isActive: true,
      });
      console.log(`✅ Admin created successfully: ${adminEmail}`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

updateAdmin();