export const currencySymbol = (c) => (c === 'USD' ? '$' : '₪');

// Latin digits in Arabic too (common in Palestine); symbol placement per language
export function formatPrice(amount, currency, lang) {
  const n = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en-US', { maximumFractionDigits: 2 }).format(amount ?? 0);
  const sym = currencySymbol(currency);
  return lang === 'ar' ? `${n} ${sym}` : `${sym}${n}`;
}

// Pick the right language from { ar, en }, falling back to whatever exists
export const pick = (obj, lang) => (obj && (obj[lang] || obj.ar || obj.en)) || '';
