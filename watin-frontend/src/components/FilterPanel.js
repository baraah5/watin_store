'use client';
import { useApp } from './Providers';
import ColorDot from './ColorDot';

const norm = (hex) => String(hex || '').replace('#', '').toLowerCase();

export default function FilterPanel({ facets, values, onChange, onClear, hasFilters }) {
  const { t, pick } = useApp();
  const sizes = facets?.sizes || [];
  const colors = facets?.colors || [];

  return (
    <div className="space-y-7">
      <div>
        <label htmlFor="sort" className="mb-2 block text-sm font-medium text-brand-900">{t('filters.sort')}</label>
        <select id="sort" value={values.sort} onChange={(e) => onChange({ sort: e.target.value === 'newest' ? '' : e.target.value })} className="field">
          <option value="newest">{t('sort.newest')}</option>
          <option value="price_asc">{t('sort.price_asc')}</option>
          <option value="price_desc">{t('sort.price_desc')}</option>
        </select>
      </div>

      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-brand-900">{t('filters.size')}</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const active = values.size === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ size: active ? '' : s })}
                  className={`min-w-[2.75rem] rounded-md border px-3 py-1.5 text-sm transition-colors ${
                    active ? 'border-brand-900 bg-brand-900 text-white' : 'border-line bg-white text-ink hover:border-brand-300'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {colors.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-brand-900">{t('filters.color')}</legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const active = values.color === norm(c.hex);
              return (
                <ColorDot
                  key={c.hex}
                  hex={c.hex}
                  size="md"
                  label={pick(c.name) || c.hex}
                  selected={active}
                  onClick={() => onChange({ color: active ? '' : norm(c.hex) })}
                />
              );
            })}
          </div>
        </fieldset>
      )}

      {hasFilters && (
        <button type="button" onClick={onClear} className="btn btn-outline btn-sm w-full">
          {t('filters.clear')}
        </button>
      )}
    </div>
  );
}
