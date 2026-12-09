# Raneen Store - E-Commerce Platform

منصة تجارة إلكترونية متكاملة (Frontend + Backend) مخصصة للمتاجر المحلية، مع دعم كامل للغة العربية (RTL) والإنجليزية، ونظام دفع يدوي يعتمد على رفع الإيصالات.

## 🛠️ التقنيات المستخدمة (Tech Stack)

### Frontend:
- Next.js 14 (App Router)
- Tailwind CSS
- React Context (لإدارة السلة والمفضلة)
- i18n (دعم اللغتين العربية والإنجليزية)

### Backend:
- Node.js & Express.js
- MongoDB & Mongoose
- JWT (لحماية لوحة التحكم)
- Multer (لرفع الصور والإيصالات)

---

## 🚀 طريقة التشغيل (Local Setup)

### 1. المتطلبات الأساسية:
- Node.js (v18 أو أحدث)
- MongoDB (محلي أو MongoDB Atlas)
- Git

### 2. تشغيل الـ Backend:
```bash
cd watin-backend
npm install
npm run update-admin
npm run dev