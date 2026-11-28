import { useEffect, useState } from 'react';
import { img } from '../utils/format';

const COLORS = [
  'bg-brand-100 text-brand-800', 'bg-accent-100 text-accent-700', 'bg-sky-100 text-sky-800',
  'bg-rose-100 text-rose-700', 'bg-violet-100 text-violet-700'
];

// إذا في صورة بتنعرض، وإذا ما في (أو فشل تحميلها) بيظهر الحرف الأول ملوّن
export default function Avatar({ name = '', src, size = 'h-10 w-10', text = 'text-base', className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);

  if (src && !failed) {
    return (
      <img
        src={img(src, 200)} alt={name} loading="lazy" onError={() => setFailed(true)}
        className={`shrink-0 rounded-full bg-ink-100 object-cover ${size} ${className}`}
      />
    );
  }

  const i = (name.charCodeAt(0) || 0) % COLORS.length;
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full font-extrabold ${COLORS[i]} ${size} ${text} ${className}`}>
      {name.charAt(0) || '؟'}
    </span>
  );
}