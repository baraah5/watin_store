'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet } from '@/lib/api';
import ProductForm from '@/components/admin/ProductForm';

export default function EditProductPage() {
  const { t } = useApp();
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    apiGet(`/admin/products/${id}`).then(res => setProduct(res.product)).catch(console.error);
  }, [id]);

  if (!product) return <div className="container-page py-12 text-center">جاري التحميل...</div>;

  return (
    <div className="container-page py-12 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/products" className="btn btn-outline btn-sm">{t('product.back')}</Link>
        <h1 className="text-3xl font-semibold text-brand-900">{t('admin.edit')}: {product.title?.ar}</h1>
      </div>
      <ProductForm initialData={product} isEditing={true} />
    </div>
  );
}