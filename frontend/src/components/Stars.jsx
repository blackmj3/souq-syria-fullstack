export function Stars({ value = 0, size = 'text-base' }) {
  const v = Math.round(value);
  return (
    <span className={`${size} text-accent-400`} aria-label={`${value} من 5`}>
      {'★'.repeat(v)}<span className="text-ink-200">{'★'.repeat(5 - v)}</span>
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div className="flex justify-center gap-1 text-4xl" dir="ltr">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onClick={() => onChange(n)}
          className={`transition hover:scale-110 ${n <= value ? 'text-accent-400' : 'text-ink-200'}`} aria-label={`${n} نجوم`}>★</button>
      ))}
    </div>
  );
}