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
      <div className="flex gap-6 mb-8 border-b border-line pb-4 overflow-x-auto whitespace-nowrap">
        <Link href="/admin/dashboard" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">{t('admin.dashboard')}</Link>
        <Link href="/admin/products" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.products')}</Link>
        <Link href="/admin/categories" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.categories')}</Link>
        <Link href="/admin/orders" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.orders')}</Link>
        <Link href="/admin/settings" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.settings')}</Link>
      </div>

      <h1 className="text-3xl font-semibold text-brand-900 mb-8">{t('admin.title')}</h1>

      {!stats ? <p>{t('admin.loading')}</p> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-line p-6 bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted mb-1">{t('admin.products')}</p>
                <p className="text-3xl font-bold text-brand-900">{stats.totalProducts}</p>
              </div>
              <div className="p-3 bg-brand-50 rounded-full text-brand-500"><HangerIcon width={24} height={24} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-line p-6 bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted mb-1">{t('admin.orders')}</p>
                <p className="text-3xl font-bold text-brand-900">{stats.totalOrders}</p>
              </div>
              <div className="p-3 bg-brand-50 rounded-full text-brand-500"><BagIcon width={24} height={24} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-line p-6 bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted mb-1">{t('admin.statusPending')}</p>
                <p className="text-3xl font-bold text-orange-600">{stats.pendingOrders}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-full text-orange-500"><PhoneIcon width={24} height={24} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-line p-6 bg-brand-900 text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-brand-200 mb-1">{t('admin.total')}</p>
                <p className="text-3xl font-bold">{price(stats.totalRevenue)}</p>
              </div>
              <div className="p-3 bg-brand-700 rounded-full text-white"><GlobeIcon width={24} height={24} /></div>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xl font-semibold text-brand-900 mt-12 mb-6">{t('admin.dashboard')}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/orders" className="flex items-center justify-between rounded-xl border border-line p-6 hover:border-brand-300 hover:shadow-sm transition-all bg-white">
          <span className="font-medium text-brand-900">{t('admin.orders')}</span>
          <span className="text-brand-500">&larr;</span>
        </Link>
        <Link href="/admin/products/new" className="flex items-center justify-between rounded-xl border border-line p-6 hover:border-brand-300 hover:shadow-sm transition-all bg-white">
          <span className="font-medium text-brand-900">{t('admin.addProduct')}</span>
          <span className="text-brand-500">&larr;</span>
        </Link>
        <Link href="/admin/categories" className="flex items-center justify-between rounded-xl border border-line p-6 hover:border-brand-300 hover:shadow-sm transition-all bg-white">
          <span className="font-medium text-brand-900">{t('admin.categories')}</span>
          <span className="text-brand-500">&larr;</span>
        </Link>
      </div>
    </div>
  );
}