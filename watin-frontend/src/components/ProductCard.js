'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { useFavorites } from '@/context/FavoritesContext';
import { assetUrl } from '@/lib/api';
import ColorDot from './ColorDot';
import ImagePlaceholder from './ImagePlaceholder';
import { HeartIcon } from './Icons';

const MAX_DOTS = 5;
const MAX_SIZES = 4;

export default function ProductCard({ product }) {
  const { t, pick, price } = useApp();
  const { toggleFavorite, isFavorite } = useFavorites();
  
  const title = pick(product.title);
  const img = assetUrl(product.images?.[0]?.url);
  const colors = product.colors || [];
  const sizes = product.sizes || [];
  const href = `/products/${product._id}`;
  const isFav = isFavorite(product._id);

  return (
    <article className="group flex flex-col transition-all duration-300 hover:-translate-y-2">
      <div className="relative">
        <Link href={href} className="block aspect-[4/5] overflow-hidden rounded-2xl bg-brand-50" tabIndex={-1} aria-hidden="true">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <ImagePlaceholder seed={product._id} />
          )}
        </Link>

        {!product.inStock && (
          <span className="absolute start-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-muted">
            {t('product.outOfStock')}
          </span>
        )}

        {/* زر المفضلة */}
        <button
          type="button"
          onClick={() => toggleFavorite(product)}
          aria-label={t('product.favorite')}
          className={`absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm transition-colors ${isFav ? 'text-brand-500' : 'text-brand-300 hover:text-brand-500'}`}
        >
          <HeartIcon width={18} height={18} className={isFav ? 'fill-current' : ''} />
        </button>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <h3 className="text-base font-medium leading-snug text-ink">
          <Link href={href} className="hover:text-brand-700">{title}</Link>
        </h3>
        <p className="mt-1 font-medium text-brand-700"><span dir="ltr" className="whitespace-nowrap">{price(product.price)}</span></p>

        {colors.length > 0 && (
          <ul className="mt-3 flex items-center gap-1.5" aria-label={t('product.color')}>
            {colors.slice(0, MAX_DOTS).map((c) => (
              <li key={c.hex}><ColorDot hex={c.hex} label={pick(c.name) || c.hex} /></li>
            ))}
            {colors.length > MAX_DOTS && <li className="text-xs text-muted">{t('product.more', { n: colors.length - MAX_DOTS })}</li>}
          </ul>
        )}

        {sizes.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1" aria-label={t('product.sizes')}>
            {sizes.slice(0, MAX_SIZES).map((s) => (
              <li key={s} className="rounded-md border border-line px-1.5 py-0.5 text-xs text-muted">{s}</li>
            ))}
            {sizes.length > MAX_SIZES && <li className="px-1 py-0.5 text-xs text-muted">{t('product.more', { n: sizes.length - MAX_SIZES })}</li>}
          </ul>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row">
          <Link href={href} className="btn btn-outline btn-sm flex-1">{t('product.viewDetails')}</Link>
          {product.inStock ? (
            <Link href={`${href}#options`} className="btn btn-primary btn-sm flex-1">{t('product.addToCart')}</Link>
          ) : (
            <span aria-disabled="true" className="btn btn-primary btn-sm flex-1 cursor-not-allowed bg-brand-200 text-brand-700 hover:bg-brand-200">
              {t('product.addToCart')}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}