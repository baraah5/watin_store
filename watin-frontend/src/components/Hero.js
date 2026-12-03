'use client';
import { useApp } from './Providers';
import { BagIcon, HangerIcon } from './Icons';

const g = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

const DressIcon = (p) => (
  <svg {...g} {...p}>
    <path d="M9 3l1.5 6L8 12 4 21h16l-4-9-2.5-3L15 3" />
    <path d="M10.5 9c.9.9 2.1.9 3 0" />
    <path d="M8 12h8" />
  </svg>
);
const BlouseIcon = (p) => (
  <svg {...g} {...p}>
    <path d="M8 4L3 7l2 4 3-1.5V20h8V9.5l3 1.5 2-4-5-3c-.5 1.2-1.7 2-4 2S8.5 5.2 8 4z" />
  </svg>
);
const TrousersIcon = (p) => (
  <svg {...g} {...p}>
    <path d="M7 3h10l1 18h-4.5L12 11l-1.5 10H6L7 3z" />
    <path d="M7 6.5h10" />
  </svg>
);

// Clothing-store motifs shown in circles (decorative)
const ITEMS = [
  { Icon: DressIcon, box: 'bg-brand-50 text-brand-700' },
  { Icon: BlouseIcon, box: 'bg-brand-300 text-brand-900' },
  { Icon: HangerIcon, box: 'bg-brand-500 text-white' },
  { Icon: TrousersIcon, box: 'bg-brand-100 text-brand-700' },
  { Icon: BagIcon, box: 'bg-white text-brand-900' },
];

export default function Hero() {
  const { t, pick, settings } = useApp();
  return (
    <section className="bg-brand-900 text-white">
      <div className="container-page flex flex-col items-start justify-between gap-10 py-12 sm:py-16 md:flex-row md:items-center">
        <div className="max-w-xl">
          <h1 className="text-5xl font-semibold leading-tight sm:text-7xl">{pick(settings.storeName)}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-brand-100">{t('hero.tagline')}</p>
          <a href="#catalog" className="btn mt-7 bg-white px-6 py-3 text-brand-900 hover:bg-brand-100">
            {t('hero.cta')}
          </a>
        </div>

        <div className="flex items-center gap-2 pb-3 sm:gap-3" aria-hidden="true">
          {ITEMS.map(({ Icon, box }, i) => (
            <span
              key={i}
              className={`flex h-14 w-14 items-center justify-center rounded-full sm:h-24 sm:w-24 ${box} ${i % 2 === 1 ? '-translate-y-3 sm:-translate-y-5' : ''}`}
            >
              <Icon className="h-7 w-7 sm:h-12 sm:w-12" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}