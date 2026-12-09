'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet } from '@/lib/api';

const STATUS_LABELS = {
  pending_payment_verification: 'admin.statusPending',
  payment_verified: 'admin.statusVerified',
  processing: 'admin.statusProcessing',
  shipped: 'admin.statusShipped',
  completed: 'admin.statusCompleted',
  cancelled: 'admin.statusCancelled',
};

export default function AdminOrdersPage() {
  const { t, price } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchOrders = () => {
    setLoading(true);
    const url = filter ? `/admin/orders?status=${filter}` : '/admin/orders';
    apiGet(url)
      .then(res => setOrders(res.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleExport = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/admin/orders/export/csv`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) throw new Error('تعذر تحميل الملف');
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'watin-orders.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('حدث خطأ أثناء تحميل الملف');
      console.error(err);
    }
  };

  return (
    <div className="container-page py-12">
      {/* شريط التنقل */}
      <div className="flex gap-6 mb-8 border-b border-line pb-4 overflow-x-auto whitespace-nowrap">
        <Link href="/admin/dashboard" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.dashboard')}</Link>
        <Link href="/admin/products" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.products')}</Link>
        <Link href="/admin/categories" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.categories')}</Link>
        <Link href="/admin/orders" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">{t('admin.orders')}</Link>
        <Link href="/admin/settings" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.settings')}</Link>
      </div>

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold text-brand-900">{t('admin.orders')}</h1>
        <div className="flex items-center gap-4">
          <button onClick={handleExport} className="btn btn-outline btn-sm">
            تصدير CSV
          </button>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="field w-auto bg-white">
            <option value="">{t('admin.filterAll')}</option>
            <option value="pending_payment_verification">{t('admin.statusPending')}</option>
            <option value="payment_verified">{t('admin.statusVerified')}</option>
            <option value="processing">{t('admin.statusProcessing')}</option>
            <option value="shipped">{t('admin.statusShipped')}</option>
            <option value="completed">{t('admin.statusCompleted')}</option>
            <option value="cancelled">{t('admin.statusCancelled')}</option>
          </select>
        </div>
      </div>

      {loading ? <p>{t('admin.loading')}</p> : (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-sm text-start">
            <thead className="bg-brand-50 text-brand-900 border-b border-line">
              <tr>
                <th className="p-4 text-start">{t('admin.orderNum')}</th>
                <th className="p-4 text-start">{t('admin.buyer')}</th>
                <th className="p-4 text-start">{t('admin.total')}</th>
                <th className="p-4 text-start">{t('admin.status')}</th>
                <th className="p-4 text-start">{t('admin.actionsCol')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} className="border-b border-line last:border-0 hover:bg-brand-50/50">
                  <td className="p-4 font-mono text-xs">{o.orderNumber}</td>
                  <td className="p-4">{o.buyer.fullName}</td>
                  <td className="p-4">{price(o.totalAmount)}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-700">
                      {/* هنا استخدمنا STATUS_LABELS عشان يترجم صح */}
                      {t(STATUS_LABELS[o.status]) || o.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <Link href={`/admin/orders/${o._id}`} className="text-brand-500 hover:text-brand-700 font-medium text-xs">
                      {t('admin.viewDetails')}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}