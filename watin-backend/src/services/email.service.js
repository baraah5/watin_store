const nodemailer = require('nodemailer');
const { smtp } = require('../config/env');

let transporter;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: false,
      auth: { user: smtp.user, pass: smtp.pass },
    });
  }
  return transporter;
};

exports.sendMail = async ({ to, subject, html }) => {
  if (!smtp.user || smtp.user.includes('your_email')) {
    console.log(`[email skipped - SMTP not configured] to=${to} subject="${subject}"`);
    return;
  }
  try {
    await getTransporter().sendMail({ from: smtp.from, to, subject, html });
  } catch (e) {
    console.error('Email failed:', e.message); // never break the request because of email
  }
};
