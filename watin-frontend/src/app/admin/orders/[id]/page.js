'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { apiGet, apiPatch, assetUrl, fetchProtectedImage } from '@/lib/api';
import { useToast } from '@/context/ToastContext';

const STATUS_LABELS = {
  pending_payment_verification: 'admin.statusPending',
  payment_verified: 'admin.statusVerified',
  processing: 'admin.statusProcessing',
  shipped: 'admin.statusShipped',
  completed: 'admin.statusCompleted',
  cancelled: 'admin.statusCancelled',
};

export default function AdminOrderDetailsPage() {
  const { t, price, pick, colorName } = useApp();
  const { addToast } = useToast();
  const params = useParams();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState(null);

  const fetchOrder = () => {
    apiGet(`/admin/orders/${params.id}`)
      .then(res => setOrder(res.order))
      .catch(() => addToast(t('error.generic')))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrder(); }, [params.id]);

  // جلب الإيصال المحمي
  useEffect(() => {
    if (order?.receipt) {
      fetchProtectedImage(`/admin/orders/${order._id}/receipt`)
        .then(setReceiptUrl)
        .catch(console.error);
    }
  }, [order]);

  const handleVerifyPayment = async (action) => {
    if (action === 'reject' && !rejectReason) {
      addToast('الرجاء كتابة سبب الرفض');
      return;
    }

    setActionLoading(true);
    try {
      await apiPatch(`/admin/orders/${params.id}/verify-payment`, { action, reason: rejectReason });
      addToast(action === 'verify' ? 'تم تأكيد الدفع بنجاح!' : 'تم رفض الدفع');
      setShowRejectInput(false);
      fetchOrder();
    } catch (err) {
      addToast(err.message || 'حدث خطأ');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (status) => {
    if (status === 'cancelled' && !confirm(t('admin.confirmDelete'))) return;

    setActionLoading(true);
    try {
      await apiPatch(`/admin/orders/${params.id}/status`, { status });
      addToast('تم تحديث حالة الطلب');
      fetchOrder();
    } catch (err) {
      addToast(err.message || 'حدث خطأ');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="container-page py-12 text-center">{t('admin.loading')}</div>;
  if (!order) return <div className="container-page py-12 text-center text-red-500">{t('admin.notFound')}</div>;

  const isPendingPayment = order.status === 'pending_payment_verification';

  return (
    <div className="container-page py-12 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/admin/orders" className="btn btn-outline btn-sm">{t('product.back')}</Link>
          <h1 className="text-2xl font-semibold text-brand-900">{t('admin.orderNum')}: <span className="font-mono text-brand-500">{order.orderNumber}</span></h1>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-brand-100 text-brand-700">
          {t(STATUS_LABELS[order.status]) || order.status}
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-line p-6 bg-white">
            <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2 mb-4">{t('admin.buyerInfo')}</h2>
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-muted mb-1">{t('checkout.name')}</p>
                <p className="font-medium">{order.buyer.fullName}</p>
              </div>
              <div>
                <p className="text-muted mb-1">{t('checkout.phone')}</p>
                <p className="font-medium" dir="ltr">{order.buyer.phone}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-muted mb-1">{t('checkout.address')}</p>
                <p className="font-medium">{order.buyer.address}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line p-6 bg-white">
            <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2 mb-4">{t('admin.orderItems')}</h2>
            <ul className="divide-y divide-line">
              {order.items.map((item, i) => (
                <li key={i} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="h-16 w-14 flex-shrink-0 rounded-lg overflow-hidden bg-brand-50">
                    {/* استخدام assetUrl عشان صورة المنتج */}
                    {item.image ? <img src={assetUrl(item.image)} alt="" className="h-full w-full object-cover" /> : null}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{pick(item.title)}</p>
                    <div className="text-sm text-muted mt-1 flex flex-wrap gap-3">
                      {item.color && (
                        <span className="flex items-center gap-1.5">
                          {t('product.color')}: 
                          <span className="font-medium text-ink">{pick(item.color.name) || colorName(item.color.hex)}</span>
                          {item.color.hex && <span className="h-3 w-3 rounded-full border border-black/10 inline-block" style={{ backgroundColor: item.color.hex }} />}
                        </span>
                      )}
                      {item.size && <span>{t('product.size')}: <span className="font-medium text-ink">{item.size}</span></span>}
                    </div>
                  </div>
                  <div className="text-end">
                    <p className="font-medium text-brand-700">{price(item.unitPrice)}</p>
                    <p className="text-xs text-muted mt-1">{t('product.quantity')}: {item.quantity}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line mt-4 pt-4 flex justify-between items-center font-bold text-lg">
              <span>{t('admin.total')}</span>
              <span className="text-brand-700">{price(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-line p-6 bg-white">
            <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2 mb-4">{t('admin.receipt')}</h2>
            <p className="text-sm text-muted mb-2">{t('admin.paymentMethod')}: <span className="font-medium text-ink">{order.paymentMethod}</span></p>
            
            {order.receipt ? (
              <div className="mt-4">
                {receiptUrl ? (
                  <a href={receiptUrl} target="_blank" rel="noreferrer" className="block relative aspect-[3/4] rounded-xl overflow-hidden border border-line hover:opacity-90 transition-opacity">
                    <img src={receiptUrl} alt="Receipt" className="h-full w-full object-contain bg-gray-50" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/20 transition-colors">
                      <span className="bg-white/90 text-brand-900 text-xs font-medium px-3 py-1 rounded-full opacity-0 hover:opacity-100">{t('admin.clickToZoom')}</span>
                    </div>
                  </a>
                ) : (
                  <div className="h-40 flex items-center justify-center bg-gray-100 rounded-xl text-muted text-sm">جاري تحميل الإيصال...</div>
                )}
              </div>
            ) : (
              <p className="text-sm text-red-500 mt-4">{t('admin.noReceipt')}</p>
            )}
          </div>

          <div className="rounded-2xl border border-line p-6 bg-brand-50 space-y-3">
            <h2 className="text-lg font-medium text-brand-900 border-b border-line pb-2 mb-4">{t('admin.actions')}</h2>
            
            {isPendingPayment && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-muted">{t('admin.verifyPayment')}:</p>
                <div className="flex gap-2">
                  <button onClick={() => handleVerifyPayment('verify')} disabled={actionLoading} className="btn btn-primary flex-1 bg-green-600 hover:bg-green-700">{t('admin.verifyPayment')}</button>
                  <button onClick={() => setShowRejectInput(!showRejectInput)} className="btn btn-outline flex-1 border-red-200 text-red-600 hover:bg-red-50">{t('admin.rejectPayment')}</button>
                </div>
                {showRejectInput && (
                  <div className="mt-2 space-y-2">
                    <input placeholder={t('admin.rejectReason')} value={rejectReason} onChange={e => setRejectReason(e.target.value)} className="field bg-white" />
                    <button onClick={() => handleVerifyPayment('reject')} disabled={actionLoading || !rejectReason} className="btn btn-primary w-full bg-red-600 hover:bg-red-700">{t('admin.confirmReject')}</button>
                  </div>
                )}
              </div>
            )}

            {order.status === 'payment_verified' && (
              <button onClick={() => handleUpdateStatus('processing')} disabled={actionLoading} className="btn btn-primary w-full">{t('admin.startProcessing')}</button>
            )}

            {order.status === 'processing' && (
              <button onClick={() => handleUpdateStatus('shipped')} disabled={actionLoading} className="btn btn-primary w-full">{t('admin.confirmShipping')}</button>
            )}

            {order.status === 'shipped' && (
              <button onClick={() => handleUpdateStatus('completed')} disabled={actionLoading} className="btn btn-primary w-full bg-green-600 hover:bg-green-700">{t('admin.completeOrder')}</button>
            )}

            {['pending_payment_verification', 'payment_verified', 'processing'].includes(order.status) && (
              <button onClick={() => handleUpdateStatus('cancelled')} disabled={actionLoading} className="btn btn-outline w-full border-red-200 text-red-600 hover:bg-red-50 mt-2">{t('admin.cancelOrder')}</button>
            )}

            {['completed', 'cancelled'].includes(order.status) && (
              <p className="text-sm text-muted text-center py-2">{t('admin.orderClosed')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}