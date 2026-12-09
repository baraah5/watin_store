'use client';
import { useApp } from '@/components/Providers';

export default function PrivacyPage() {
  const { t } = useApp();

  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-3xl font-bold text-brand-900 mb-8">{t('privacy.title')}</h1>
      
      <div className="space-y-8 text-ink leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-brand-700 mb-2">{t('privacy.dataCollection.title')}</h2>
          <p className="text-muted">{t('privacy.dataCollection.desc')}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-brand-700 mb-2">{t('privacy.payment.title')}</h2>
          <p className="text-muted">{t('privacy.payment.desc')}</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-brand-700 mb-2">{t('privacy.return.title')}</h2>
          <ul className="list-disc list-inside space-y-2 text-muted">
            <li><strong>{t('privacy.return.exchange').split(':')[0]}:</strong> {t('privacy.return.exchange').split(':')[1]}</li>
            <li><strong>{t('privacy.return.refund').split(':')[0]}:</strong> {t('privacy.return.refund').split(':')[1]}</li>
          </ul>
        </section>

        {/* قسم التوصيل الجديد */}
        <section>
          <h2 className="text-xl font-semibold text-brand-700 mb-2">{t('privacy.shipping.title')}</h2>
          <p className="text-muted mb-2">{t('privacy.shipping.desc')}</p>
          <ul className="list-disc list-inside space-y-1 text-muted">
            <li>{t('privacy.shipping.gaza')}</li>
            <li>{t('privacy.shipping.middle')}</li>
            <li>{t('privacy.shipping.south')}</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-brand-700 mb-2">{t('privacy.contact.title')}</h2>
          <p className="text-muted">{t('privacy.contact.desc')}</p>
        </section>
      </div>
    </div>
  );
}