'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet, apiPost, apiDelete } from '@/lib/api';
import { TrashIcon } from '@/components/Icons';

export default function AdminCategoriesPage() {
  const { t, pick } = useApp();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({ nameAr: '', nameEn: '' });

  const fetchCategories = () => {
    setLoading(true);
    apiGet('/admin/categories').then(res => setCategories(res.categories)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiPost('/admin/categories', {
        name: { ar: form.nameAr, en: form.nameEn },
        isActive: true
      });
      setIsAdding(false);
      setForm({ nameAr: '', nameEn: '' });
      fetchCategories();
    } catch (err) { alert(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('admin.confirmDelete'))) return;
    try {
      await apiDelete(`/admin/categories/${id}`);
      fetchCategories();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="container-page py-12">
      {/* شريط التنقل */}
      <div className="flex gap-6 mb-8 border-b border-line pb-4 overflow-x-auto whitespace-nowrap">
        <Link href="/admin/dashboard" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.dashboard')}</Link>
        <Link href="/admin/products" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.products')}</Link>
        <Link href="/admin/categories" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">{t('admin.categories')}</Link>
        <Link href="/admin/orders" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.orders')}</Link>
        <Link href="/admin/settings" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.settings')}</Link>
      </div>

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold text-brand-900">{t('admin.categories')}</h1>
        <button onClick={() => setIsAdding(!isAdding)} className="btn btn-primary">{t('admin.addCategory')}</button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-line p-6 bg-brand-50 space-y-4 max-w-md">
          <input required placeholder={t('admin.nameAr')} value={form.nameAr} onChange={e => setForm({...form, nameAr: e.target.value})} className="field" />
          <input required placeholder={t('admin.nameEn')} value={form.nameEn} onChange={e => setForm({...form, nameEn: e.target.value})} className="field" />
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary">{t('admin.save')}</button>
            <button type="button" onClick={() => setIsAdding(false)} className="btn btn-outline">{t('admin.cancel')}</button>
          </div>
        </form>
      )}

      {loading ? <p>{t('admin.loading')}</p> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(c => (
            <div key={c._id} className="flex justify-between items-center rounded-xl border border-line p-4 bg-white">
              <div>
                <p className="font-medium">{pick(c.name)}</p>
                <p className="text-sm text-muted">{c.productsCount || 0} {t('admin.products')}</p>
              </div>
              <button onClick={() => handleDelete(c._id)} className="text-muted hover:text-red-500"><TrashIcon width={18} height={18} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}