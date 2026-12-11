'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { useCart } from '@/context/CartContext';
import { apiGet } from '@/lib/api';
import { BagIcon, CheckIcon, ChevronIcon } from '@/components/Icons';

export default function CheckoutPage() {
  const { t, pick, price } = useApp();
  const { items, totalPrice, clearCart } = useCart();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successOrder, setSuccessOrder] = useState(null);
  
  const [buyer, setBuyer] = useState({ fullName: '', phone: '', address: '' });
  
  const [paymentMethods, setPaymentMethods] = useState({});
  const [selectedMethod, setSelectedMethod] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (items.length === 0 && !successOrder) {
      router.push('/cart');
      return;
    }
    
    apiGet('/settings/payment-methods')
      .then((data) => {
        const methods = data.paymentMethods || {};
        const availableMethods = {};
        Object.keys(methods).forEach(key => {
          if (methods[key]?.enabled) availableMethods[key] = methods[key];
        });
        
        setPaymentMethods(availableMethods);
        const keys = Object.keys(availableMethods);
        if (keys.length > 0) setSelectedMethod(keys[0]);
      })
      .catch((err) => {
        console.error(err);
        setError('تعذر تحميل طرق الدفع. تأكد من تشغيل الخادم.');
      });
  }, [items.length, router, successOrder]);

  // التحقق من صحة البيانات في الخطوة الأولى
  const isStep1Valid = 
    buyer.fullName.trim().length > 0 && 
    buyer.phone.trim().length === 10 && 
    buyer.address.trim().length > 0;

  // التحقق من رقم الجوال (أرقام فقط)
  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, ''); // مسح أي حروف أو رموز
    setBuyer({ ...buyer, phone: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!receipt) {
      setError('الرجاء رفع صورة الإيصال أولاً');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('buyer', JSON.stringify(buyer));
    formData.append('paymentMethod', selectedMethod);
    formData.append('items', JSON.stringify(items));
    formData.append('receipt', receipt);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'حدث خطأ');

      setSuccessOrder(data.order);
      clearCart();
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء إرسال الطلب');
    } finally {
      setLoading(false);
    }
  };

  if (successOrder) {
    return (
      <div className="container-page py-24 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckIcon width={40} height={40} />
        </div>
        <h1 className="mt-6 text-3xl font-semibold text-brand-900">{t('checkout.success')}</h1>
        <p className="mt-4 text-lg text-muted">
          {t('checkout.orderNum')}: <span className="font-bold text-brand-700">{successOrder.orderNumber}</span>
        </p>
        <Link href="/" className="btn btn-primary mt-8 px-8 py-3">{t('checkout.backToHome')}</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12 max-w-3xl">
      <h1 className="mb-8 text-3xl font-semibold text-brand-900 text-center">{t('checkout.title')}</h1>

      <div className="mb-10 flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -z-10 h-0.5 w-full -translate-y-1/2 bg-line" />
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex flex-col items-center gap-2 bg-white px-4">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-colors ${
              step >= num ? 'bg-brand-500 text-white' : 'bg-brand-50 text-muted border border-line'
            }`}>
              {step > num ? <CheckIcon width={18} height={18} /> : num}
            </div>
            <span className="text-xs font-medium text-ink hidden sm:block">
              {t(`checkout.step${num}`)}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* الخطوة 1: بيانات التوصيل */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div>
              <label className="mb-1 block text-sm font-medium">{t('checkout.name')} <span className="text-red-500">*</span></label>
              <input required type="text" value={buyer.fullName} onChange={(e) => setBuyer({ ...buyer, fullName: e.target.value })} className="field" placeholder="الاسم الثلاثي" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('checkout.phone')} <span className="text-red-500">*</span></label>
              <input required type="tel" dir="ltr" maxLength={10} value={buyer.phone} onChange={handlePhoneChange} className="field" placeholder="05XXXXXXXX" />
              {buyer.phone.length > 0 && buyer.phone.length < 10 && (
                <p className="mt-1 text-xs text-red-500">رقم الجوال يجب أن يكون 10 أرقام</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('checkout.address')} <span className="text-red-500">*</span></label>
              <textarea required rows={3} value={buyer.address} onChange={(e) => setBuyer({ ...buyer, address: e.target.value })} className="field rounded-2xl resize-none" placeholder="المدينة، الشارع، رقم المنزل أو أي علامة مميزة" />
            </div>
            <div className="pt-4 flex justify-end">
              <button 
                type="button" 
                onClick={() => setStep(2)} 
                disabled={!isStep1Valid} 
                className="btn btn-primary px-8 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('checkout.next')}
                <ChevronIcon width={16} height={16} className="rtl:rotate-180" />
              </button>
            </div>
          </div>
        )}

        {/* الخطوة 2: طريقة الدفع */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <h2 className="text-lg font-medium">{t('checkout.selectPayment')}</h2>
            
            {Object.keys(paymentMethods).length === 0 ? (
              <p className="text-red-500">لا توجد طرق دفع متاحة حالياً.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                {Object.keys(paymentMethods).map((key) => {
                  const methodNames = {
                    jawwal_pay: 'Jawwal Pay (جوال باي)',
                    palpay: 'PalPay (بال باي)',
                    bank_of_palestine: 'Bank of Palestine (بنك فلسطين)',
                  };
                  const displayName = methodNames[key] || key.replace(/_/g, ' ');

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedMethod(key)}
                      className={`flex flex-col items-center justify-center rounded-xl border p-4 text-center transition-all ${
                        selectedMethod === key ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-line hover:border-brand-300'
                      }`}
                    >
                      <span className="font-medium text-sm">{displayName}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedMethod && paymentMethods[selectedMethod] && (
              <div className="mt-4 rounded-xl bg-brand-50 p-4 text-sm">
                <p className="font-semibold text-brand-900 mb-2">{t('checkout.payInstructions')}:</p>
                <p className="text-ink mb-2">{pick(paymentMethods[selectedMethod].instructions)}</p>
                {paymentMethods[selectedMethod].account && (
                  <p className="font-mono bg-white p-2 rounded border border-line inline-block" dir="ltr">
                    {paymentMethods[selectedMethod].account}
                  </p>
                )}
              </div>
            )}

            <div className="pt-4 flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="btn btn-outline">{t('checkout.back')}</button>
              <button type="button" onClick={() => setStep(3)} disabled={!selectedMethod} className="btn btn-primary px-8">
                {t('checkout.next')}
                <ChevronIcon width={16} height={16} className="rtl:rotate-180" />
              </button>
            </div>
          </div>
        )}

        {/* الخطوة 3: رفع الإيصال */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="rounded-xl border-2 border-dashed border-line p-8 text-center hover:bg-brand-50/50 transition-colors">
              <BagIcon width={48} height={48} className="mx-auto text-brand-300 mb-4" />
              <h3 className="text-lg font-medium mb-2">{t('checkout.uploadReceipt')} <span className="text-red-500">*</span></h3>
              <p className="text-sm text-muted mb-4">{t('checkout.uploadNote')}</p>
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                onChange={(e) => setReceipt(e.target.files[0])}
                className="block w-full max-w-xs mx-auto text-sm file:mr-4 file:rounded-full file:border-0 file:bg-brand-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-200"
              />
              {receipt && <p className="mt-4 text-sm font-medium text-green-600">✓ {receipt.name}</p>}
            </div>

            <div className="rounded-xl bg-brand-50 p-4 flex justify-between items-center font-bold text-lg">
              <span>{t('cart.total')}</span>
              <span>{price(totalPrice)}</span>
            </div>

            {error && <p className="text-sm text-red-500 font-medium text-center">{error}</p>}

            <div className="pt-4 flex justify-between">
              <button type="button" onClick={() => setStep(2)} className="btn btn-outline">{t('checkout.back')}</button>
              <button type="submit" disabled={!receipt || loading} className="btn btn-primary px-8">
                {loading ? '...' : t('checkout.submit')}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}