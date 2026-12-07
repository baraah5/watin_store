export const currencySymbol = (c) => (c === 'USD' ? '$' : '₪');

// Latin digits in Arabic too (common in Palestine); symbol placement per language
export function formatPrice(amount, currency, lang) {
  const n = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en-US', { maximumFractionDigits: 2 }).format(amount ?? 0);
  const sym = currencySymbol(currency);
  return lang === 'ar' ? `${n} ${sym}` : `${sym}${n}`;
}

// Pick the right language from { ar, en }, falling back to whatever exists
export const pick = (obj, lang) => (obj && (obj[lang] || obj.ar || obj.en)) || '';

// دالة لتحويل كود اللون (Hex) إلى اسم تقريبي
export function getColorName(hex) {
  if (!hex) return '';
  const c = hex.toLowerCase();
  const colors = {
    '#000000': { ar: 'أسود', en: 'Black' },
    '#ffffff': { ar: 'أبيض', en: 'White' },
    '#ff0000': { ar: 'أحمر', en: 'Red' },
    '#00ff00': { ar: 'اخضر فاتح', en: 'Light green' },
    '#0000ff': { ar: 'أزرق', en: 'Blue' },
    '#ffff00': { ar: 'أصفر', en: 'Yellow' },
    '#f5f5dc': { ar: 'بيج', en: 'Beige' },
    '#800080': { ar: 'بنفسجي', en: 'Purple' },
    '#ffc0cb': { ar: 'وردي', en: 'Pink' },
    '#a52a2a': { ar: 'بني', en: 'Brown' },
    '#808080': { ar: 'رمادي', en: 'Gray' },
    '#808000': { ar: 'زيتي', en: 'Olive' },
    '#ffa500': { ar: 'برتقالي', en: 'Orange' },
    '#008000': { ar: 'أخضر', en: 'Green' },
    '#000080': { ar: 'كحلي', en: 'Navy' },
  };
  return colors[c] || { ar: 'لون مخصص', en: 'Custom Color' };
  // return colors[c] ;
}