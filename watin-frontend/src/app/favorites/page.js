'use client';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { useFavorites } from '@/context/FavoritesContext';
import { assetUrl } from '@/lib/api';
import ImagePlaceholder from '@/components/ImagePlaceholder';
import { HeartIcon, BagIcon } from '@/components/Icons';

export default function FavoritesPage() {
  const { t, pick, price } = useApp();
  const { favorites, toggleFavorite } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <HeartIcon width={64} height={64} className="mx-auto text-brand-200" />
        <h1 className="mt-6 text-2xl font-semibold text-brand-900">{t('fav.empty')}</h1>
        <p className="mt-2 text-muted">{t('fav.emptyNote')}</p>
        <Link href="/" className="btn btn-primary mt-8 px-8 py-3">{t('fav.browse')}</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <h1 className="mb-8 text-3xl font-semibold text-brand-900">{t('fav.title')}</h1>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {favorites.map((item) => {
          const img = assetUrl(item.image);
          return (
            <article key={item._id} className="flex flex-col">
              <div className="relative">
                <Link href={`/products/${item._id}`} className="block aspect-[4/5] overflow-hidden rounded-2xl bg-brand-50">
                  {img ? (
                    <img src={img} alt={pick(item.title)} className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlaceholder seed={item._id} />
                  )}
                </Link>
                <button
                  onClick={() => toggleFavorite(item)}
                  className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-500 shadow-sm transition-colors hover:bg-brand-50"
                  aria-label={t('fav.remove')}
                >
                  <HeartIcon width={18} height={18} className="fill-current" />
                </button>
              </div>

              <div className="mt-3 flex flex-1 flex-col">
                <h3 className="text-base font-medium leading-snug text-ink">
                  <Link href={`/products/${item._id}`} className="hover:text-brand-700">{pick(item.title)}</Link>
                </h3>
                <p className="mt-1 font-medium text-brand-700"><span dir="ltr" className="whitespace-nowrap">{price(item.price)}</span></p>
                
                <div className="mt-auto pt-4">
                  <Link href={`/products/${item._id}#options`} className="btn btn-primary btn-sm w-full">
                    <BagIcon width={16} height={16} />
                    {t('fav.selectOptions')}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}