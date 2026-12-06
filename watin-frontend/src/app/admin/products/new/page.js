'use client';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
  const { t } = useApp();

  return (
    <div className="container-page py-12 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/products" className="btn btn-outline btn-sm">{t('product.back')}</Link>
        <h1 className="text-3xl font-semibold text-brand-900">{t('admin.addProduct')}</h1>
      </div>
      <ProductForm isEditing={false} />
    </div>
  );
}