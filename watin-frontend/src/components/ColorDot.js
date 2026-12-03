// Small color circle. Interactive when onClick is given.
export default function ColorDot({ hex, label, size = 'sm', selected = false, onClick }) {
  const dim = size === 'lg' ? 'h-9 w-9' : size === 'md' ? 'h-6 w-6' : 'h-4 w-4';
  const style = { backgroundColor: hex };
  const ring = 'ring-1 ring-inset ring-black/15';

  if (!onClick) return <span className={`inline-block shrink-0 rounded-full ${dim} ${ring}`} style={style} title={label} aria-hidden="true" />;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={selected}
      title={label}
      className={`relative shrink-0 rounded-full p-0.5 transition ${selected ? 'ring-2 ring-brand-500' : 'ring-1 ring-transparent hover:ring-brand-300'}`}
    >
      <span className={`block rounded-full ${dim} ${ring}`} style={style} />
    </button>
  );
}
