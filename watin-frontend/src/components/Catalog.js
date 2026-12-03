'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useApp } from './Providers';
import { useApi } from '@/hooks/useApi';
import { PAGE_SIZE } from '@/lib/config';
import CategoryBar from './CategoryBar';
import FilterPanel from './FilterPanel';
import ProductCard from './ProductCard';
import { EmptyState, ErrorState, ProductGridSkeleton } from './States';
import { ChevronIcon, SearchIcon, SlidersIcon } from './Icons';

export default function Catalog() {
  const { t } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  // All filter state lives in the URL, so the back button and shared links work
  const values = {
    category: sp.get('category') || '',
    size: sp.get('size') || '',
    color: (sp.get('color') || '').toLowerCase(),
    search: sp.get('search') || '',
    sort: sp.get('sort') || 'newest',
    page: Math.max(1, parseInt(sp.get('page'), 10) || 1),
  };
  const hasFilters = !!(values.category || values.size || values.color || values.search || values.sort !== 'newest');

  const update = (patch, { keepPage = false } = {}) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!keepPage) next.delete('page');
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const clearAll = () => router.replace(pathname, { scroll: false });

  // Search box: local state + debounce (the URL is updated 350ms after typing stops)
  const [q, setQ] = useState(values.search);
  useEffect(() => setQ(values.search), [values.search]);
  useEffect(() => {
    if (q === values.search) return;
    const id = setTimeout(() => update({ search: q.trim() }), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const categories = useApi('/categories');
  const facets = useApi('/products/facets');
  const products = useApi('/products', {
    category: values.category,
    size: values.size,
    color: values.color,
    search: values.search,
    sort: values.sort === 'newest' ? '' : values.sort,
    page: values.page,
    limit: PAGE_SIZE,
  });

  const list = products.data?.products || [];
  const total = products.data?.total ?? 0;
  const pages = products.data?.pages ?? 1;

  const goPage = (p) => {
    update({ page: p > 1 ? String(p) : '' }, { keepPage: true });
    document.getElementById('catalog')?.scrollIntoView();
  };

  return (
    <section id="catalog" className="container-page scroll-mt-16 pt-8">
      <CategoryBar categories={categories.data?.categories} value={values.category} onChange={(slug) => update({ category: slug })} />

      <div className="mt-5 flex gap-3">
        <div className="relative flex-1">
          <label htmlFor="search" className="sr-only">{t('search.label')}</label>
          <SearchIcon className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" width={18} height={18} />
          <input
            id="search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search.placeholder')}
            className="field ps-11"
          />
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="filters"
          className="btn btn-outline lg:hidden"
        >
          <SlidersIcon width={18} height={18} />
          {t('filters.show')}
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside id="filters" aria-label={t('filters.title')} className={`${filtersOpen ? 'block' : 'hidden'} rounded-2xl border border-line p-5 lg:block lg:self-start`}>
          <FilterPanel
            facets={facets.data}
            values={values}
            hasFilters={hasFilters}
            onChange={(patch) => update(patch)}
            onClear={clearAll}
          />
        </aside>

        <div>
          {products.error ? (
            <ErrorState error={products.error} onRetry={products.reload} />
          ) : !products.data ? (
            <ProductGridSkeleton />
          ) : list.length === 0 ? (
            <EmptyState onClear={hasFilters ? clearAll : undefined} />
          ) : (
            <>
              <p className="mb-4 text-sm text-muted" aria-live="polite">{t('results.count', { n: total })}</p>
              <div className={`grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 2xl:grid-cols-4 ${products.loading ? 'opacity-60 transition-opacity' : ''}`}>
                {list.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>

              {pages > 1 && (
                <nav className="mt-12 flex items-center justify-center gap-4" aria-label="Pagination">
                  <button type="button" disabled={values.page <= 1} onClick={() => goPage(values.page - 1)} className="btn btn-outline btn-sm">
                    <ChevronIcon width={16} height={16} className="rtl:rotate-180" />
                    {t('pagination.prev')}
                  </button>
                  <span className="text-sm text-muted">{t('pagination.page', { p: values.page, n: pages })}</span>
                  <button type="button" disabled={values.page >= pages} onClick={() => goPage(values.page + 1)} className="btn btn-outline btn-sm">
                    {t('pagination.next')}
                    <ChevronIcon width={16} height={16} className="rotate-180 rtl:rotate-0" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
