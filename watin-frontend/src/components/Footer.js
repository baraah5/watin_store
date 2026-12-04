'use client';
import { useApp } from './Providers';
import { PhoneIcon } from './Icons';

export default function Footer() {
  const { t, pick, settings } = useApp();
  const c = settings.contact || {};

  return (
    <footer className="mt-20 border-t border-line bg-brand-50">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-display text-xl font-semibold text-brand-900">{pick(settings.storeName)}</p>
          <p className="mt-1 max-w-xs text-sm text-muted">{t('hero.tagline')}</p>
        </div>

        <div>
          <h2 className="text-base text-brand-900">{t('footer.contact')}</h2>
          <ul className="mt-2 space-y-2 text-sm text-ink">
            {/* عرض الموقع (غزة، فلسطين) */}
            <li className="flex items-center gap-2 text-muted">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              {t('nav.location')}
            </li>

            {c.phone && (
              <li className="flex items-center gap-2">
                <PhoneIcon width={16} height={16} className="text-brand-500" />
                <a href={`tel:${c.phone}`} dir="ltr" className="hover:text-brand-700">{c.phone}</a>
              </li>
            )}
            {c.email && <li><a href={`mailto:${c.email}`} className="hover:text-brand-700">{c.email}</a></li>}
            {/* {c.address && <li>{c.address}</li>} */}
          </ul>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {pick(settings.storeName)}. {t('footer.rights')}.
      </p>
    </footer>
  );
}