import { Suspense } from 'react';
import Hero from '@/components/Hero';
import Catalog from '@/components/Catalog';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={null}>
        <Catalog />
      </Suspense>
    </>
  );
}
