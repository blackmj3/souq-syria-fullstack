import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink-900/60 backdrop-blur-sm sm:items-center sm:p-4 animate-fade-in" onMouseDown={onClose}>
      <div className="w-full max-w-md animate-slide-up rounded-t-3xl bg-white p-6 pb-8 shadow-lift sm:rounded-3xl sm:pb-6" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-extrabold text-ink-900">{title}</h3>
          <button onClick={onClose} className="rounded-full p-2 text-ink-500 hover:bg-ink-100" aria-label="إغلاق"><FiX /></button>
        </div>
        {children}
      </div>
    </div>
  );
}