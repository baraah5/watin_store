'use client';
import Link from 'next/link';
import { useApp } from './Providers';
import { assetUrl } from '@/lib/api';
import { GlobeIcon } from './Icons';

export default function Header() {
  const { lang, setLang, t, pick, settings } = useApp();
  const name = pick(settings.storeName);
  const logo = settings.logo?.url ? assetUrl(settings.logo.url) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" aria-label={`${name} - ${t('nav.home')}`}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="h-9 w-auto" />
          ) : null}
          <span className="font-display text-2xl font-semibold text-brand-900">{name}</span>
        </Link>

        <button
          type="button"
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          aria-label={t('lang.switchLabel')}
          className="btn btn-outline btn-sm"
        >
          <GlobeIcon width={16} height={16} />
          <span>{t('lang.switch')}</span>
        </button>
      </div>
    </header>
  );
}
