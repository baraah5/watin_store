import { HangerIcon } from './Icons';

const TINTS = ['bg-brand-50', 'bg-brand-100', 'bg-[#F1EBFA]'];

// Shown when a product has no image yet. Flat tint (varies per product) + hanger glyph.
export default function ImagePlaceholder({ seed = '', label }) {
  const n = [...String(seed)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <div className={`flex h-full w-full items-center justify-center ${TINTS[n % TINTS.length]} text-brand-300`} role="img" aria-label={label}>
      <HangerIcon width={56} height={56} />
    </div>
  );
}
