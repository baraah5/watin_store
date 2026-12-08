'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet } from '@/lib/api';
import { BagIcon, HangerIcon, CheckIcon, PhoneIcon, GlobeIcon } from '@/components/Icons';

export default function AdminDashboardPage() {
  const { t, price } = useApp();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiGet('/admin/dashboard/stats').then(res => setStats(res.stats)).catch(console.error);
  }, []);

  return (
    <div className="container-page py-12">
      {/* شريط التنقل */}
      <div className="flex gap-6 mb-8 border-b border-line pb-4">
        <Link href="/admin/dashboard" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">لوحة التحكم</Link>
        <Link href="/admin/products" className="font-medium text-muted hover:text-brand-700 transition">المنتجات</Link>
        <Link href="/admin/categories" className="font-medium text-muted hover:text-brand-700 transition">التصنيفات</Link>
        <Link href="/admin/orders" className="font-medium text-muted hover:text-brand-700 transition">الطلبات</Link>
      </div>

      <h1 className="text-3xl font-semibold text-brand-900 mb-8">{t('admin.title')}</h1>

      {!stats ? <p>جاري التحميل...</p> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-line p-6 bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted mb-1">إجمالي المنتجات</p>
                <p className="text-3xl font-bold text-brand-900">{stats.totalProducts}</p>
              </div>
              <div className="p-3 bg-brand-50 rounded-full text-brand-500"><HangerIcon width={24} height={24} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-line p-6 bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted mb-1">إجمالي الطلبات</p>
                <p className="text-3xl font-bold text-brand-900">{stats.totalOrders}</p>
              </div>
              <div className="p-3 bg-brand-50 rounded-full text-brand-500"><BagIcon width={24} height={24} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-line p-6 bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted mb-1">طلبات معلقة</p>
                <p className="text-3xl font-bold text-orange-600">{stats.pendingOrders}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-full text-orange-500"><PhoneIcon width={24} height={24} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-line p-6 bg-brand-900 text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-brand-200 mb-1">إجمالي الإيرادات</p>
                <p className="text-3xl font-bold">{price(stats.totalRevenue)}</p>
              </div>
              <div className="p-3 bg-brand-700 rounded-full text-white"><GlobeIcon width={24} height={24} /></div>
            </div>
          </div>
        </div>
      )}

      {/* روابط سريعة */}
      <h2 className="text-xl font-semibold text-brand-900 mt-12 mb-6">روابط سريعة</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/orders" className="flex items-center justify-between rounded-xl border border-line p-6 hover:border-brand-300 hover:shadow-sm transition-all bg-white">
          <span className="font-medium text-brand-900">إدارة الطلبات</span>
          <span className="text-brand-500">&larr;</span>
        </Link>
        <Link href="/admin/products/new" className="flex items-center justify-between rounded-xl border border-line p-6 hover:border-brand-300 hover:shadow-sm transition-all bg-white">
          <span className="font-medium text-brand-900">إضافة منتج جديد</span>
          <span className="text-brand-500">&larr;</span>
        </Link>
        <Link href="/admin/categories" className="flex items-center justify-between rounded-xl border border-line p-6 hover:border-brand-300 hover:shadow-sm transition-all bg-white">
          <span className="font-medium text-brand-900">إدارة التصنيفات</span>
          <span className="text-brand-500">&larr;</span>
        </Link>
      </div>
    </div>
  );
}