'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { assetUrl } from '@/lib/api';
import { GlobeIcon, SearchIcon, HeartIcon, BagIcon, HangerIcon } from './Icons';

export default function Header() {
  const { lang, setLang, t, pick, settings } = useApp();
  const { totalItems } = useCart();
  const { favorites } = useFavorites();
  
  const name = pick(settings.storeName) || 'وتين ستور';
  const logo = settings.logo?.url ? assetUrl(settings.logo.url) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        
        {/* Logo and Store Name */}
        <Link href="/" className="flex items-center gap-2" aria-label={`${name} - ${t('nav.home')}`}>
          {logo ? (
            <img 
              src={logo} 
              alt="" 
              className="h-9 w-auto object-contain" 
              onError={(e) => { 
                e.target.style.display = 'none'; 
                e.target.nextSibling.style.display = 'flex'; 
              }} 
            />
          ) : null}
          
          {/* أيقونة افتراضية تظهر لو مفيش لوجو أو اللوجو مش شغال */}
          <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 ${logo ? 'hidden' : 'flex'}`}>
            <HangerIcon width={24} height={24} />
          </div>
          
          <span className="font-display text-2xl font-bold text-brand-900">{name}</span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-ink">
          <Link href="/" className="text-brand-700 border-b-2 border-brand-700 pb-1">{t('nav.home')}</Link>
          <Link href="/products" className="hover:text-brand-700 transition">{t('nav.fabrics')}</Link>
          <Link href="/contact" className="hover:text-brand-700 transition">{t('nav.contact')}</Link>
          {/* <span className="text-muted text-xs font-normal border-s border-line ps-4">{t('nav.location')}</span> */}
        </nav>

        {/* Search Bar */}
        {/* <div className="hidden md:flex flex-1 max-w-md relative mx-4">
          <input
            type="search"
            placeholder={t('search.placeholder')}
            className="w-full rounded-full bg-brand-50 px-5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-300"
          />
          <SearchIcon className="absolute end-4 top-1/2 -translate-y-1/2 text-muted" width={18} height={18} />
        </div> */}

        {/* Icons & Actions */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            aria-label={t('lang.switchLabel')}
            className="hidden sm:flex text-muted hover:text-brand-700 transition"
          >
            <GlobeIcon width={22} height={22} />
          </button>

          <Link href="/favorites" className="relative text-muted hover:text-brand-700 transition">
            <HeartIcon width={24} height={24} />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-500 text-[10px] font-bold text-white">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link href="/cart" className="relative text-muted hover:text-brand-700 transition">
            <BagIcon width={24} height={24} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-700 text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>
        </div>

      </div>
    </header>
  );
}