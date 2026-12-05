'use client';
import { Suspense } from 'react';
import Catalog from '@/components/Catalog';

export default function ProductsPage() {
  return (
    <div className="py-8">
      <Suspense fallback={null}>
        <Catalog />
      </Suspense>
    </div>
  );
}