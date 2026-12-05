'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from './Providers';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useToast } from '@/context/ToastContext';
import { assetUrl } from '@/lib/api';
import ColorDot from './ColorDot';
import ImagePlaceholder from './ImagePlaceholder';
import { BagIcon, ChevronIcon, HeartIcon, MinusIcon, PlusIcon } from './Icons';

const MAX_QTY = 10;

export default function ProductView({ product }) {
  const { t, pick, price } = useApp();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToast } = useToast();
  const router = useRouter();

  const images = (product.images || []).map((i) => assetUrl(i.url));
  const colors = product.colors || [];
  const sizes = product.sizes || [];
  const title = pick(product.title);

  const [active, setActive] = useState(0);
  const [colorHex, setColorHex] = useState(colors[0]?.hex || '');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedColor = colors.find((c) => c.hex === colorHex);
  const fabric = pick(product.fabric);
  const description = pick(product.description);
  const caption = pick(product.caption);
  const isFav = isFavorite(product._id);

  const back = () => (window.history.length > 1 ? router.back() : router.push('/'));

  const handleAddToCart = () => {
    // التحقق من اختيار المقاس لو المنتج ليه مقاسات
    if (sizes.length > 0 && !size) {
      setErrorMsg(t('product.selectSizeError'));
      return;
    }
    
    setErrorMsg('');
    addToCart(product, selectedColor, size, qty);
    
    // إظهار الإشعار الجديد
    addToast(t('product.addedToCart') || 'تمت الإضافة للسلة بنجاح!');
  };

  return (
    <div className="container-page pt-6">
      <button type="button" onClick={back} className="btn btn-outline btn-sm">
        <ChevronIcon width={16} height={16} className="rtl:rotate-180" />
        {t('product.back')}
      </button>

      <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-brand-50">
            {images[active] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[active]} alt={title} className="h-full w-full object-cover" />
            ) : (
              <ImagePlaceholder seed={product._id} label={t('product.noImage')} />
            )}
          </div>
          {images.length > 1 && (
            <ul className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((src, i) => (
                <li key={src + i}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={t('product.image', { n: i + 1 })}
                    aria-current={i === active}
                    className={`block h-20 w-16 overflow-hidden rounded-lg border-2 ${i === active ? 'border-brand-500' : 'border-transparent'}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Info */}
        <div>
          {product.category && (
            <Link href={`/?category=${product.category.slug}`} className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-900 hover:bg-brand-200">
              {pick(product.category.name)}
            </Link>
          )}
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-brand-900 sm:text-4xl">{title}</h1>
          {caption && <p className="mt-2 text-muted">{caption}</p>}
          <p className="mt-4 text-2xl font-medium text-brand-700"><span dir="ltr" className="whitespace-nowrap">{price(product.price)}</span></p>
          {!product.inStock && <p className="mt-2 inline-block rounded-full bg-brand-50 px-3 py-1 text-sm text-muted">{t('product.outOfStock')}</p>}

          {description && (
            <div className="mt-6">
              <h2 className="text-lg text-brand-900">{t('product.description')}</h2>
              <p className="mt-1 max-w-prose whitespace-pre-line leading-relaxed text-ink">{description}</p>
            </div>
          )}

          {fabric && (
            <dl className="mt-5 flex gap-2 text-sm">
              <dt className="font-medium text-brand-900">{t('product.fabric')}:</dt>
              <dd className="text-ink">{fabric}</dd>
            </dl>
          )}

          <div id="options" className="mt-7 scroll-mt-24 space-y-6 border-t border-line pt-6">
            {colors.length > 0 && (
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-brand-900">
                  {t('product.color')}
                  {selectedColor && <span className="ms-2 font-normal text-muted">{pick(selectedColor.name)}</span>}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <ColorDot key={c.hex} hex={c.hex} size="lg" label={pick(c.name) || c.hex} selected={colorHex === c.hex} onClick={() => setColorHex(c.hex)} />
                  ))}
                </div>
              </fieldset>
            )}

            {sizes.length > 0 && (
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-brand-900">{t('product.size')}</legend>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={size === s}
                      onClick={() => { setSize(size === s ? '' : s); setErrorMsg(''); }}
                      className={`min-w-[3rem] rounded-md border px-4 py-2 text-sm transition-colors ${
                        size === s ? 'border-brand-900 bg-brand-900 text-white' : 'border-line bg-white text-ink hover:border-brand-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div>
              <p id="qty-label" className="mb-2 text-sm font-medium text-brand-900">{t('product.quantity')}</p>
              <div className="inline-flex items-center rounded-full border border-line" role="group" aria-labelledby="qty-label">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label={t('product.quantity.down')} className="flex h-10 w-10 items-center justify-center rounded-full text-brand-700 hover:bg-brand-50 disabled:text-brand-200">
                  <MinusIcon width={16} height={16} />
                </button>
                <output className="w-10 text-center font-medium" aria-live="polite">{qty}</output>
                <button type="button" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY} aria-label={t('product.quantity.up')} className="flex h-10 w-10 items-center justify-center rounded-full text-brand-700 hover:bg-brand-50 disabled:text-brand-200">
                  <PlusIcon width={16} height={16} />
                </button>
              </div>
            </div>

            {errorMsg && <p className="text-sm text-red-500 font-medium">{errorMsg}</p>}

            {/* تفعيل الأزرار */}
            <div>
              <div className="flex flex-wrap gap-3">
                <button 
                  type="button" 
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  className="btn btn-primary px-6 py-3 disabled:opacity-50"
                >
                  <BagIcon width={18} height={18} />
                  {t('product.addToCart')}
                </button>
                
                <button 
                  type="button" 
                  onClick={() => toggleFavorite(product)}
                  className={`btn px-6 py-3 border ${isFav ? 'bg-brand-50 border-brand-500 text-brand-700' : 'btn-outline'}`}
                >
                  <HeartIcon width={18} height={18} className={isFav ? 'fill-brand-500' : ''} />
                  {isFav ? t('fav.inList') : t('product.favorite')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}