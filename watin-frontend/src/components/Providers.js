'use client';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { dictionaries } from '@/lib/i18n';
import { formatPrice, pick as pickLang, getColorName } from '@/lib/format';
import { CartProvider } from '@/context/CartContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { ToastProvider } from '@/context/ToastContext';

const AppContext = createContext(null);

export function Providers({ initialLang, initialSettings, children }) {
  const [lang, setLangState] = useState(initialLang);
  const [settings] = useState(initialSettings);

  const setLang = useCallback((l) => {
    setLangState(l);
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const value = useMemo(() => {
    const dict = dictionaries[lang];
    return {
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      setLang,
      settings,
      t: (key, vars) => {
        let s = dict[key] ?? key;
        if (vars) Object.entries(vars).forEach(([k, v]) => (s = s.replace(`{${k}}`, v)));
        return s;
      },
      pick: (obj) => pickLang(obj, lang),
      price: (amount) => formatPrice(amount, settings.currency, lang),
      colorName: (hex) => {
        const name = getColorName(hex);
        return lang === 'ar' ? name.ar : name.en;
      },
    };
  }, [lang, settings, setLang]);

  return (
    <AppContext.Provider value={value}>
      <CartProvider>
        <FavoritesProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </FavoritesProvider>
      </CartProvider>
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);