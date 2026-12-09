'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet, apiPatch, apiDelete, assetUrl } from '@/lib/api';
import { TrashIcon, PlusIcon } from '@/components/Icons';

export default function AdminProductsPage() {
  const { t, pick, price } = useApp();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    setLoading(true);
    apiGet('/admin/products').then(res => setProducts(res.products)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleTogglePublish = async (id, currentStatus) => {
    try {
      await apiPatch(`/admin/products/${id}/publish`, { isPublished: !currentStatus });
      fetchProducts();
    } catch (err) { alert(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('admin.confirmDelete'))) return;
    try {
      await apiDelete(`/admin/products/${id}`);
      fetchProducts();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="container-page py-12">
      {/* شريط التنقل */}
      <div className="flex gap-6 mb-8 border-b border-line pb-4 overflow-x-auto whitespace-nowrap">
        <Link href="/admin/dashboard" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.dashboard')}</Link>
        <Link href="/admin/products" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">{t('admin.products')}</Link>
        <Link href="/admin/categories" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.categories')}</Link>
        <Link href="/admin/orders" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.orders')}</Link>
        <Link href="/admin/settings" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.settings')}</Link>
      </div>

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold text-brand-900">{t('admin.products')}</h1>
        <Link href="/admin/products/new" className="btn btn-primary">
          <PlusIcon width={18} height={18} /> {t('admin.addProduct')}
        </Link>
      </div>

      {loading ? <p>{t('admin.loading')}</p> : (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-sm text-start">
            <thead className="bg-brand-50 text-brand-900 border-b border-line">
              <tr>
                <th className="p-4 text-start">{t('admin.productName')}</th>
                <th className="p-4 text-start">{t('admin.price')}</th>
                <th className="p-4 text-start">{t('admin.status')}</th>
                <th className="p-4 text-start">{t('admin.actionsCol')}</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id} className="border-b border-line last:border-0 hover:bg-brand-50/50">
                  <td className="p-4 flex items-center gap-3">
                    <div className="h-10 w-10 rounded overflow-hidden bg-brand-100 flex-shrink-0">
                      {p.images?.[0]?.url && <img src={assetUrl(p.images[0].url)} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <span className="font-medium">{pick(p.title)}</span>
                  </td>
                  <td className="p-4">{price(p.price)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {p.isPublished ? t('admin.publish') : t('admin.unpublish')}
                    </span>
                  </td>
                  <td className="p-4 flex gap-3 items-center">
                    <button onClick={() => handleTogglePublish(p._id, p.isPublished)} className="text-brand-500 hover:text-brand-700 font-medium text-xs">
                      {p.isPublished ? t('admin.unpublish') : t('admin.publish')}
                    </button>
                    <Link href={`/admin/products/${p._id}`} className="text-muted hover:text-brand-700 font-medium text-xs">{t('admin.edit')}</Link>
                    <button onClick={() => handleDelete(p._id)} className="text-muted hover:text-red-500"><TrashIcon width={16} height={16} /></button>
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