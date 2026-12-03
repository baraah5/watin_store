'use client';
import { useApp } from './Providers';
import { HangerIcon } from './Icons';

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 2xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="motion-safe:animate-pulse">
          <div className="aspect-[4/5] rounded-2xl bg-brand-50" />
          <div className="mt-3 h-4 w-3/4 rounded bg-brand-50" />
          <div className="mt-2 h-4 w-1/3 rounded bg-brand-50" />
          <div className="mt-3 h-8 rounded-full bg-brand-50" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const { t } = useApp();
  const msg = error?.message === 'NETWORK' ? t('error.network') : error?.message || t('error.generic');
  return (
    <div role="alert" className="mx-auto max-w-md rounded-2xl border border-line bg-brand-50 px-6 py-10 text-center">
      <p className="text-ink">{msg}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-primary mt-5">
          {t('error.retry')}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ onClear }) {
  const { t } = useApp();
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <HangerIcon width={48} height={48} className="mx-auto text-brand-300" />
      <h2 className="mt-4 text-xl text-brand-900">{t('empty.title')}</h2>
      <p className="mt-2 text-muted">{t('empty.text')}</p>
      {onClear && (
        <button type="button" onClick={onClear} className="btn btn-outline mt-6">
          {t('filters.clear')}
        </button>
      )}
    </div>
  );
}
