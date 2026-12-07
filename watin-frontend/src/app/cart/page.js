'use client';
import Link from 'next/link';
import { useApp } from '@/components/Providers';
import { useCart } from '@/context/CartContext';
import { assetUrl } from '@/lib/api';
import ImagePlaceholder from '@/components/ImagePlaceholder';
import { TrashIcon, MinusIcon, PlusIcon, BagIcon, ChevronIcon } from '@/components/Icons';

export default function CartPage() {
  const { t, pick, price, colorName } = useApp();
  const { items, updateQuantity, removeItem, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <BagIcon width={64} height={64} className="mx-auto text-brand-200" />
        <h1 className="mt-6 text-2xl font-semibold text-brand-900">{t('cart.empty')}</h1>
        <p className="mt-2 text-muted">{t('cart.emptyNote')}</p>
        <Link href="/" className="btn btn-primary mt-8 px-8 py-3">{t('cart.browse')}</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <h1 className="mb-8 text-3xl font-semibold text-brand-900">{t('cart.title')}</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, index) => {
            const img = assetUrl(item.image);
            return (
              <div key={`${item._id}-${item.color?.hex}-${item.size}-${index}`} className="flex gap-4 rounded-2xl border border-line p-4 bg-white">
                <div className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-brand-50">
                  {img ? (
                    <img src={img} alt={pick(item.title)} className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlaceholder seed={item._id} />
                  )}
                </div>
                
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-medium text-brand-900">{pick(item.title)}</h3>
                      <button onClick={() => removeItem(item._id, item.color?.hex, item.size)} className="text-muted hover:text-red-500">
                        <TrashIcon width={18} height={18} />
                      </button>
                    </div>
                    <div className="mt-1 flex gap-3 text-sm text-muted flex-wrap">
                      {item.color && (
                        <span className="flex items-center gap-1.5">
                          {t('product.color')}: 
                          <span className="font-medium text-ink">
                            {pick(item.color.name) || colorName(item.color.hex)}
                          </span>
                          {item.color.hex && <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: item.color.hex }} />}
                        </span>
                      )}
                      {item.size && <span>{t('product.size')}: <span className="font-medium text-ink">{item.size}</span></span>}
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-line">
                      <button onClick={() => updateQuantity(item._id, item.color?.hex, item.size, item.quantity - 1)} disabled={item.quantity <= 1} className="flex h-8 w-8 items-center justify-center text-brand-700 hover:bg-brand-50 disabled:text-brand-200">
                        <MinusIcon width={14} height={14} />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, item.color?.hex, item.size, item.quantity + 1)} className="flex h-8 w-8 items-center justify-center text-brand-700 hover:bg-brand-50">
                        <PlusIcon width={14} height={14} />
                      </button>
                    </div>
                    <p className="font-medium text-brand-700">{price(item.price * item.quantity)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-line bg-brand-50 p-6 h-fit">
          <h2 className="text-xl font-semibold text-brand-900 mb-4">{t('cart.summary')}</h2>
          <div className="space-y-3 text-sm border-b border-line pb-4 mb-4">
            <div className="flex justify-between text-muted">
              <span>{t('cart.subtotal')}</span>
              <span>{price(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>{t('cart.shipping')}</span>
              <span>{t('cart.shippingLater')}</span>
            </div>
          </div>
          <div className="flex justify-between text-lg font-bold text-brand-900 mb-6">
            <span>{t('cart.total')}</span>
            <span>{price(totalPrice)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary w-full py-3 text-base">
            {t('cart.checkout')}
            <ChevronIcon width={18} height={18} className="rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}