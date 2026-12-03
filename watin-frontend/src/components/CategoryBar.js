'use client';
import { useApp } from './Providers';

export default function CategoryBar({ categories = [], value, onChange }) {
  const { t, pick } = useApp();
  const chip = (active) =>
    `shrink-0 rounded-full px-5 py-2 text-sm font-medium transition-colors ${
      active ? 'bg-brand-900 text-white' : 'border border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50'
    }`;

  return (
    <nav aria-label={t('category.label')} className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <ul className="flex gap-2">
        <li>
          <button type="button" aria-pressed={!value} onClick={() => onChange('')} className={chip(!value)}>
            {t('category.all')}
          </button>
        </li>
        {categories.map((c) => (
          <li key={c._id}>
            <button type="button" aria-pressed={value === c.slug} onClick={() => onChange(c.slug)} className={chip(value === c.slug)}>
              {pick(c.name)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
