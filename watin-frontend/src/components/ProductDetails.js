'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { useApi } from '@/hooks/useApi';
import ProductView from './ProductView';
import { ErrorState } from './States';
import { HangerIcon } from './Icons';

export default function ProductDetails({ id }) {
  const { t } = useApp();
  const { data, error, reload } = useApi(`/products/${id}`);

  if (error?.status === 404 || error?.status === 400) {
    return (
      <div className="container-page py-24 text-center">
        <HangerIcon width={48} height={48} className="mx-auto text-brand-300" />
        <h1 className="mt-4 text-2xl text-brand-900">{t('notfound.title')}</h1>
        <p className="mt-2 text-muted">{t('notfound.text')}</p>
        <Link href="/" className="btn btn-primary mt-6">{t('notfound.cta')}</Link>
      </div>
    );
  }
  if (error) return <div className="container-page py-16"><ErrorState error={error} onRetry={reload} /></div>;
  if (!data) {
    return (
      <div className="container-page pt-14" aria-busy="true">
        <div className="grid gap-8 md:grid-cols-2 motion-safe:animate-pulse">
          <div className="aspect-[4/5] rounded-2xl bg-brand-50" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 rounded bg-brand-50" />
            <div className="h-6 w-1/4 rounded bg-brand-50" />
            <div className="h-24 rounded bg-brand-50" />
          </div>
        </div>
      </div>
    );
  }
  return <ProductView product={data.product} />;
}
