import './globals.css';
import { cookies } from 'next/headers';
import { Providers } from '@/components/Providers';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { API_URL, DEFAULT_SETTINGS } from '@/lib/config';

export const metadata = {
  title: 'وتين ستور | Watin Store',
  description: 'متجر وتين لبيع الملابس - Watin clothing store',
};

// Public store settings (name, logo, currency, contact). Falls back to defaults if the API is down.
async function getSettings() {
  try {
    const res = await fetch(`${API_URL}/api/settings`, { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error('bad status');
    const data = await res.json();
    return { ...DEFAULT_SETTINGS, ...data.settings };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default async function RootLayout({ children }) {
  const lang = cookies().get('lang')?.value === 'en' ? 'en' : 'ar';
  const settings = await getSettings();

  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          // href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500;600;700&family=Tajawal:wght@400;500;700&display=swap"
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap"
        />
      </head>
      
      <body className="flex min-h-screen flex-col">
        <Providers initialLang={lang} initialSettings={settings}>
          <SkipLink lang={lang} />
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}

function SkipLink({ lang }) {
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-brand-900 focus:shadow">
      {lang === 'ar' ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
    </a>
  );
}
