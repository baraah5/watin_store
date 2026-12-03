'use client';
import { useApp } from './Providers';
import { PhoneIcon } from './Icons';

export default function Footer() {
  const { t, pick, settings } = useApp();
  const c = settings.contact || {};
  const hasContact = c.phone || c.email || c.whatsapp || c.address;

  return (
    <footer className="mt-20 border-t border-line bg-brand-50">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-display text-xl font-semibold text-brand-900">{pick(settings.storeName)}</p>
          <p className="mt-1 max-w-xs text-sm text-muted">{t('hero.tagline')}</p>
        </div>

        {hasContact && (
          <div>
            <h2 className="text-base text-brand-900">{t('footer.contact')}</h2>
            <ul className="mt-2 space-y-1 text-sm text-ink">
              {c.phone && (
                <li className="flex items-center gap-2">
                  <PhoneIcon width={16} height={16} className="text-brand-500" />
                  <a href={`tel:${c.phone}`} dir="ltr" className="hover:text-brand-700">{c.phone}</a>
                </li>
              )}
              {c.email && <li><a href={`mailto:${c.email}`} className="hover:text-brand-700">{c.email}</a></li>}
              {c.address && <li>{c.address}</li>}
            </ul>
          </div>
        )}
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {pick(settings.storeName)}. {t('footer.rights')}.
      </p>
    </footer>
  );
}
