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
    // بيانات الدفع
    jawwalPayEnabled: true, jawwalPayAccount: '',
    palpayEnabled: true, palpayAccount: '',
    bankEnabled: true, bankAccount: '',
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
        // قراءة حالة التشغيل (لو مش موجودة بنخليها true)
        jawwalPayEnabled: s.paymentMethods?.jawwal_pay?.enabled ?? true,
        jawwalPayAccount: s.paymentMethods?.jawwal_pay?.account || '',
        palpayEnabled: s.paymentMethods?.palpay?.enabled ?? true,
        palpayAccount: s.paymentMethods?.palpay?.account || '',
        bankEnabled: s.paymentMethods?.bank_of_palestine?.enabled ?? true,
        bankAccount: s.paymentMethods?.bank_of_palestine?.account || '',
      });
      setCurrentLogo(s.logo?.url ? assetUrl(s.logo.url) : null);
    }).catch(err => {
      console.error(err);
      addToast('تعذر تحميل الإعدادات');
    }).finally(() => {
      setLoading(false);
    });
  }, [addToast]);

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
          jawwal_pay: { enabled: form.jawwalPayEnabled, account: form.jawwalPayAccount },
          palpay: { enabled: form.palpayEnabled, account: form.palpayAccount },
          bank_of_palestine: { enabled: form.bankEnabled, account: form.bankAccount },
        }
      };

      formData.append('data', JSON.stringify(payload));
      if (logoFile) formData.append('logo', logoFile);

      await apiPatch('/admin/settings', formData);
      addToast('تم حفظ الإعدادات بنجاح!');
      if (logoFile) setCurrentLogo(URL.createObjectURL(logoFile));
    } catch (err) {
      addToast(err.message || 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container-page py-12">جاري التحميل...</div>;

  return (
    <div className="container-page py-12 max-w-4xl">
      <div className="flex gap-6 mb-8 border-b border-line pb-4 overflow-x-auto whitespace-nowrap">
        <Link href="/admin/dashboard" className="font-medium text-muted hover:text-brand-700 transition">لوحة التحكم</Link>
        <Link href="/admin/products" className="font-medium text-muted hover:text-brand-700 transition">المنتجات</Link>
        <Link href="/admin/categories" className="font-medium text-muted hover:text-brand-700 transition">التصنيفات</Link>
        <Link href="/admin/orders" className="font-medium text-muted hover:text-brand-700 transition">الطلبات</Link>
        <Link href="/admin/settings" className="font-medium text-brand-700 border-b-2 border-brand-700 pb-4 -mb-4">الإعدادات</Link>
      </div>

      <h1 className="text-3xl font-semibold text-brand-900 mb-8">إعدادات المتجر</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* معلومات المتجر */}
        <section className="rounded-2xl border border-line p-6 bg-white space-y-4">
          <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2">معلومات المتجر</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">اسم المتجر (عربي)</label>
              <input required value={form.storeNameAr} onChange={e => setForm({...form, storeNameAr: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">اسم المتجر (إنجليزي)</label>
              <input required value={form.storeNameEn} onChange={e => setForm({...form, storeNameEn: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">العملة</label>
              <select value={form.currency} onChange={e => setForm({...form, currency: e.target.value})} className="field">
                <option value="ILS">شيكل (₪)</option>
                <option value="USD">دولار ($)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">شعار المتجر (Logo)</label>
              <div className="flex items-center gap-4">
                {currentLogo && <img src={currentLogo} alt="Logo" className="h-10 w-auto rounded border border-line" />}
                <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-brand-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700" />
              </div>
            </div>
          </div>
        </section>

        {/* بيانات التواصل */}
        <section className="rounded-2xl border border-line p-6 bg-white space-y-4">
          <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2">بيانات التواصل</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">رقم الهاتف</label>
              <input dir="ltr" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">رقم الواتساب</label>
              <input dir="ltr" value={form.whatsapp} onChange={e => setForm({...form, whatsapp: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">البريد الإلكتروني</label>
              <input dir="ltr" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="field" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">العنوان</label>
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="field" />
            </div>
          </div>
        </section>

        {/* بيانات الدفع */}
        <section className="rounded-2xl border border-line p-6 bg-white space-y-6">
          <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2">طرق الدفع (تظهر للزوار عند الشراء)</h2>
          
          {/* جوال باي */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-line bg-brand-50/50">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="jawwalPay" checked={form.jawwalPayEnabled} onChange={e => setForm({...form, jawwalPayEnabled: e.target.checked})} className="w-5 h-5 accent-brand-500" />
              <label htmlFor="jawwalPay" className="font-medium cursor-pointer">تفعيل جوال باي (Jawwal Pay)</label>
            </div>
            <input dir="ltr" placeholder="رقم المحفظة" disabled={!form.jawwalPayEnabled} value={form.jawwalPayAccount} onChange={e => setForm({...form, jawwalPayAccount: e.target.value})} className={`field sm:max-w-xs ${!form.jawwalPayEnabled && 'opacity-50'}`} />
          </div>

          {/* بال باي */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-line bg-brand-50/50">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="palpay" checked={form.palpayEnabled} onChange={e => setForm({...form, palpayEnabled: e.target.checked})} className="w-5 h-5 accent-brand-500" />
              <label htmlFor="palpay" className="font-medium cursor-pointer">تفعيل بال باي (PalPay)</label>
            </div>
            <input dir="ltr" placeholder="رقم الجوال" disabled={!form.palpayEnabled} value={form.palpayAccount} onChange={e => setForm({...form, palpayAccount: e.target.value})} className={`field sm:max-w-xs ${!form.palpayEnabled && 'opacity-50'}`} />
          </div>

          {/* بنك فلسطين */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-line bg-brand-50/50">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="bank" checked={form.bankEnabled} onChange={e => setForm({...form, bankEnabled: e.target.checked})} className="w-5 h-5 accent-brand-500" />
              <label htmlFor="bank" className="font-medium cursor-pointer">تفعيل بنك فلسطين</label>
            </div>
            <input dir="ltr" placeholder="رقم الآيبان (IBAN)" disabled={!form.bankEnabled} value={form.bankAccount} onChange={e => setForm({...form, bankAccount: e.target.value})} className={`field sm:max-w-xs ${!form.bankEnabled && 'opacity-50'}`} />
          </div>

        </section>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={saving} className="btn btn-primary px-12 py-3 text-lg">
            {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
          </button>
        </div>

      </form>
    </div>
  );
}