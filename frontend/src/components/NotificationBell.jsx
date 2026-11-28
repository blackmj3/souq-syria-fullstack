import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiBell } from 'react-icons/fi';
import { NOTIF_ICON, useNotifications } from '../context/NotificationContext';
import { timeAgo } from '../utils/format';

export default function NotificationBell() {
  const { items, unread, markAllRead, markRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const go = (n) => { markRead(n._id); setOpen(false); navigate(n.link || '/requests'); };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-label="الإشعارات"
        className="relative rounded-xl p-2.5 text-ink-600 transition hover:bg-ink-100">
        <FiBell size={22} />
        {unread > 0 && (
          <span className="absolute -top-0.5 end-0 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent-500 px-1 text-[11px] font-extrabold text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-[4.25rem] z-50 animate-fade-in overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-lift sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-96">
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
            <h3 className="font-extrabold text-ink-900">الإشعارات</h3>
            {unread > 0 && <button onClick={markAllRead} className="text-sm font-bold text-brand-700 hover:underline">تحديد الكل كمقروء</button>}
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-6 py-10 text-center text-ink-500">
                <div className="mb-2 text-4xl">🔔</div>
                <p className="font-bold text-ink-700">لا يوجد إشعارات بعد</p>
                <p className="text-sm">لما حدا يطلب التواصل معك رح يظهر هون</p>
              </div>
            ) : items.map((n) => (
              <button key={n._id} onClick={() => go(n)}
                className={`flex w-full items-start gap-3 border-b border-ink-50 px-4 py-3 text-start transition hover:bg-ink-50 ${n.read ? '' : 'bg-brand-50/60'}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-soft">{NOTIF_ICON[n.type] || '🔔'}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink-900">{n.title}</span>
                  <span className="block text-sm text-ink-600">{n.body}</span>
                  <span className="mt-0.5 block text-xs text-ink-400">{timeAgo(n.createdAt)}</span>
                </span>
                {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-accent-500" />}
              </button>
            ))}
          </div>
          <Link to="/requests" onClick={() => setOpen(false)} className="block border-t border-ink-100 bg-ink-50 py-3 text-center text-sm font-extrabold text-brand-700 hover:bg-brand-50">
            عرض كل طلبات التواصل
          </Link>
        </div>
      )}
    </div>
  );
}