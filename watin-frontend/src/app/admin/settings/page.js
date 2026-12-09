'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet, apiPatch, assetUrl } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

export default function AdminSettingsPage() {
  const { t } = useApp();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    storeNameAr: '', storeNameEn: '', currency: 'ILS',
    phone: '', email: '', address: '', whatsapp: '',
    jawwalPayEnabled: true, jawwalPayAccount: '', jawwalPayInstructions: '',
    palpayEnabled: true, palpayAccount: '', palpayInstructions: '',
    bankEnabled: true, bankAccount: '', bankInstructions: '',
  });

  const [logoFile, setLogoFile] = useState(null);
  const [currentLogo, setCurrentLogo] = useState(null);

  useEffect(() => {
    apiGet('/admin/settings').then(res => {
      const s = res.settings;
      setForm({
        storeNameAr: s.storeName?.ar || '',
        storeNameEn: s.storeName?.en || '',
        currency: s.currency || 'ILS',
        phone: s.contact?.phone || '',
        email: s.contact?.email || '',
        address: s.contact?.address || '',
        whatsapp: s.contact?.whatsapp || '',
        
        jawwalPayEnabled: s.paymentMethods?.jawwal_pay?.enabled ?? true,
        jawwalPayAccount: s.paymentMethods?.jawwal_pay?.account || '',
        jawwalPayInstructions: s.paymentMethods?.jawwal_pay?.instructions?.ar || '',
        
        palpayEnabled: s.paymentMethods?.palpay?.enabled ?? true,
        palpayAccount: s.paymentMethods?.palpay?.account || '',
        palpayInstructions: s.paymentMethods?.palpay?.instructions?.ar || '',
        
        bankEnabled: s.paymentMethods?.bank_of_palestine?.enabled ?? true,
        bankAccount: s.paymentMethods?.bank_of_palestine?.account || '',
        bankInstructions: s.paymentMethods?.bank_of_palestine?.instructions?.ar || '',
      });
      setCurrentLogo(s.logo?.url ? assetUrl(s.logo.url) : null);
    }).catch(err => {
      console.error(err);
      addToast(t('error.generic'));
    }).finally(() => {
      setLoading(false);
    });
  }, [addToast, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      
      const payload = {
        storeName: { ar: form.storeNameAr, en: form.storeNameEn },
        currency: form.currency,
        contact: {
          phone: form.phone,
          email: form.email,
          address: form.address,
          whatsapp: form.whatsapp,
        },
        paymentMethods: {
          jawwal_pay: { 
            enabled: form.jawwalPayEnabled, 
            account: form.jawwalPayAccount,
            instructions: { ar: form.jawwalPayInstructions, en: form.jawwalPayInstructions }
          },
          palpay: { 
            enabled: form.palpayEnabled, 
            account: form.palpayAccount,
            instructions: { ar: form.palpayInstructions, en: form.palpayInstructions }
          },
          bank_of_palestine: { 
            enabled: form.bankEnabled, 
            account: form.bankAccount,
            instructions: { ar: form.bankInstructions, en: form.bankInstructions }
          },
        }
      };

      formData.append('data', JSON.stringify(payload));
      if (logoFile) formData.append('logo', logoFile);

      await apiPatch('/admin/settings', formData);
      addToast(t('admin.save') + ' ✓');
      if (logoFile) setCurrentLogo(URL.createObjectURL(logoFile));
    } catch (err) {
      addToast(err.message || t('error.generic'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container-page py-12">{t('admin.loading')}</div>;

  return (
    <div className="container-page py-12 max-w-4xl">
      <div className="flex gap-6 mb-8 border-b border-line pb-4 overflow-x-auto whitespace-nowrap">
        <Link href="/admin/dashboard" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.dashboard')}</Link>
        <Link href="/admin/products" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.products')}</Link>
        <Link href="/admin/categories" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.categories')}</Link>
        <Link href="/admin/orders" className="font-medium text-muted hover:text-brand-700 transition">{t('admin.orders')}</Link>
        <Link href="/admin/settings" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">{t('admin.settings')}</Link>
      </div>

      <h1 className="text-3xl font-semibold text-brand-900 mb-8">{t('admin.settings')}</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        <section className="rounded-2xl border border-line p-6 bg-white space-y-4">
          <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2">{t('admin.storeInfo')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.storeNameAr')}</label>
              <input required value={form.storeNameAr} onChange={e => setForm({...form, storeNameAr: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.storeNameEn')}</label>
              <input required value={form.storeNameEn} onChange={e => setForm({...form, storeNameEn: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.currency')}</label>
              <select value={form.currency} onChange={e => setForm({...form, currency: e.target.value})} className="field">
                <option value="ILS">شيكل (₪)</option>
                <option value="USD">دولار ($)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.logo')}</label>
              <div className="flex items-center gap-4">
                {currentLogo && <img src={currentLogo} alt="Logo" className="h-10 w-auto rounded border border-line" />}
                <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-brand-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700" />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line p-6 bg-white space-y-4">
          <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2">{t('admin.contactInfo')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.phone')}</label>
              <input dir="ltr" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.whatsapp')}</label>
              <input dir="ltr" value={form.whatsapp} onChange={e => setForm({...form, whatsapp: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.email')}</label>
              <input dir="ltr" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('admin.address')}</label>
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="field" />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line p-6 bg-white space-y-6">
          <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2">{t('admin.paymentMethods')}</h2>
          
          {/* Jawwal Pay */}
          <div className="flex flex-col gap-3 p-4 rounded-xl border border-line bg-brand-50/50">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="jawwalPay" checked={form.jawwalPayEnabled} onChange={e => setForm({...form, jawwalPayEnabled: e.target.checked})} className="w-5 h-5 accent-brand-500" />
              <label htmlFor="jawwalPay" className="font-medium cursor-pointer">{t('admin.jawwalPay')}</label>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input dir="ltr" placeholder={t('admin.walletNumber')} disabled={!form.jawwalPayEnabled} value={form.jawwalPayAccount} onChange={e => setForm({...form, jawwalPayAccount: e.target.value})} className={`field ${!form.jawwalPayEnabled && 'opacity-50'}`} />
              <input placeholder={t('admin.instructions')} disabled={!form.jawwalPayEnabled} value={form.jawwalPayInstructions} onChange={e => setForm({...form, jawwalPayInstructions: e.target.value})} className={`field ${!form.jawwalPayEnabled && 'opacity-50'}`} />
            </div>
          </div>

          {/* PalPay */}
          <div className="flex flex-col gap-3 p-4 rounded-xl border border-line bg-brand-50/50">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="palpay" checked={form.palpayEnabled} onChange={e => setForm({...form, palpayEnabled: e.target.checked})} className="w-5 h-5 accent-brand-500" />
              <label htmlFor="palpay" className="font-medium cursor-pointer">{t('admin.palpay')}</label>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input dir="ltr" placeholder={t('admin.mobileNumber')} disabled={!form.palpayEnabled} value={form.palpayAccount} onChange={e => setForm({...form, palpayAccount: e.target.value})} className={`field ${!form.palpayEnabled && 'opacity-50'}`} />
              <input placeholder={t('admin.instructions')} disabled={!form.palpayEnabled} value={form.palpayInstructions} onChange={e => setForm({...form, palpayInstructions: e.target.value})} className={`field ${!form.palpayEnabled && 'opacity-50'}`} />
            </div>
          </div>

          {/* Bank of Palestine */}
          <div className="flex flex-col gap-3 p-4 rounded-xl border border-line bg-brand-50/50">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="bank" checked={form.bankEnabled} onChange={e => setForm({...form, bankEnabled: e.target.checked})} className="w-5 h-5 accent-brand-500" />
              <label htmlFor="bank" className="font-medium cursor-pointer">{t('admin.bankOfPalestine')}</label>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input dir="ltr" placeholder={t('admin.iban')} disabled={!form.bankEnabled} value={form.bankAccount} onChange={e => setForm({...form, bankAccount: e.target.value})} className={`field ${!form.bankEnabled && 'opacity-50'}`} />
              <input placeholder={t('admin.instructions')} disabled={!form.bankEnabled} value={form.bankInstructions} onChange={e => setForm({...form, bankInstructions: e.target.value})} className={`field ${!form.bankEnabled && 'opacity-50'}`} />
            </div>
          </div>

        </section>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={saving} className="btn btn-primary px-12 py-3 text-lg">
            {saving ? t('admin.saving') : t('admin.saveSettings')}
          </button>
        </div>

      </form>
    </div>
  );
}