'use client';
import { useApp } from '@/components/Providers';
import { PhoneIcon } from '@/components/Icons';

export default function ContactPage() {
  const { t, pick, settings } = useApp();
  const c = settings.contact || {};

  return (
    <div className="container-page py-24 max-w-xl text-center">
      <h1 className="text-3xl font-bold text-brand-900 mb-6">{t('contact.title')}</h1>
      <p className="text-muted mb-8">{t('contact.desc')}</p>
      
      <div className="space-y-4 rounded-2xl border border-line p-8 bg-brand-50">
        {c.phone && (
          <p className="flex items-center justify-center gap-2 text-lg">
            <PhoneIcon width={20} height={20} className="text-brand-500" />
            <a href={`tel:${c.phone}`} dir="ltr" className="font-medium hover:text-brand-700">{c.phone}</a>
          </p>
        )}
        {c.email && (
          <p className="text-lg">
            <a href={`mailto:${c.email}`} className="font-medium hover:text-brand-700">{c.email}</a>
          </p>
        )}
        {c.address && (
          <p className="text-muted">{c.address}</p>
        )}
      </div>
    </div>
  );
}