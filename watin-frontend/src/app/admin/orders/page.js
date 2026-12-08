'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet, getApiUrl } from '@/lib/api';

const STATUS_LABELS = {
  pending_payment_verification: 'بانتظار التحقق',
  payment_verified: 'تم التحقق',
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  completed: 'مكتمل',
  cancelled: 'ملغي',
};

export default function AdminOrdersPage() {
  const { price } = useApp();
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

  return (
    <div className="container-page py-12">
      {/* شريط التنقل */}
      <div className="flex gap-6 mb-8 border-b border-line pb-4">
        <Link href="/admin/products" className="font-medium text-muted hover:text-brand-700 transition">المنتجات</Link>
        <Link href="/admin/categories" className="font-medium text-muted hover:text-brand-700 transition">التصنيفات</Link>
        <Link href="/admin/orders" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">الطلبات</Link>
      </div>

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold text-brand-900">إدارة الطلبات</h1>
        <div className="flex items-center gap-4">
          <a href={getApiUrl('/admin/orders/export/csv')} className="btn btn-outline btn-sm" download>
            تصدير CSV
          </a>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="field w-auto bg-white">
            <option value="">كل الطلبات</option>
            <option value="pending_payment_verification">بانتظار التحقق</option>
            <option value="payment_verified">تم التحقق</option>
            <option value="processing">قيد التجهيز</option>
            <option value="shipped">تم الشحن</option>
            <option value="completed">مكتمل</option>
            <option value="cancelled">ملغي</option>
          </select>
        </div>
      </div>

      {loading ? <p>Loading...</p> : (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-sm text-start">
            <thead className="bg-brand-50 text-brand-900 border-b border-line">
              <tr>
                <th className="p-4 text-start">Order #</th>
                <th className="p-4 text-start">Buyer</th>
                <th className="p-4 text-start">Total</th>
                <th className="p-4 text-start">Status</th>
                <th className="p-4 text-start">Actions</th>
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
                      {STATUS_LABELS[o.status] || o.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <Link href={`/admin/orders/${o._id}`} className="text-brand-500 hover:text-brand-700 font-medium text-xs">
                      عرض التفاصيل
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