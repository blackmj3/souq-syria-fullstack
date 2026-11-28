import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const Ctx = createContext({ items: [], unread: 0, markAllRead() {}, markRead() {}, refresh() {} });
export const useNotifications = () => useContext(Ctx);

export const NOTIF_ICON = { request: '📩', accepted: '✅', rejected: '🚫', info: '🔔' };
const POLL_MS = 30000;
const FRESH_MS = 2 * 60 * 1000; // أول جلب: منعرض كمان الإشعارات غير المقروءة اللي انعملت قبل أقل من دقيقتين

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const seen = useRef(null); // أول جلب: ما نعرض الإشعارات القديمة كتوست

  const popToast = useCallback((n) => {
    toast.custom((t) => (
      <button
        onClick={() => { toast.dismiss(t.id); navigate(n.link || '/requests'); }}
        className={`flex w-[min(92vw,380px)] items-start gap-3 rounded-2xl border border-brand-200 bg-white p-4 text-start shadow-lift ${t.visible ? 'animate-slide-up' : 'opacity-0'}`}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl">{NOTIF_ICON[n.type] || '🔔'}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-extrabold text-ink-900">{n.title}</span>
          <span className="block text-sm text-ink-600">{n.body}</span>
          <span className="mt-1 block text-xs font-bold text-brand-700">اضغط للفتح ←</span>
        </span>
      </button>
    ), { duration: 8000, id: n._id }); // نفس الـ id: ما بيتكرر لو انطلب مرتين
  }, [navigate]);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications', { silent: true });
      const { items: list, unread: u } = data.data;

      if (seen.current === null) {
        seen.current = new Set(list.map((n) => n._id));
        // إشعار الترحيب/الربط اللي انعمل لحظة الدخول لازم يبين
        list
          .filter((n) => !n.read && Date.now() - new Date(n.createdAt).getTime() < FRESH_MS)
          .reverse()
          .forEach(popToast);
      } else {
        list.filter((n) => !n.read && !seen.current.has(n._id)).reverse().forEach((n) => {
          seen.current.add(n._id);
          popToast(n);
        });
      }
      setItems(list);
      setUnread(u);
    } catch { /* صامت */ }
  }, [popToast]);

  useEffect(() => {
    seen.current = null;
    if (!user) { setItems([]); setUnread(0); return undefined; }
    refresh();
    const id = setInterval(refresh, POLL_MS);
    const onFocus = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onFocus);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onFocus); };
  }, [user?._id]); // eslint-disable-line

  useEffect(() => {
    document.title = unread > 0 ? `(${unread}) سوق سوريا` : 'سوق سوريا';
  }, [unread]);

  const markAllRead = useCallback(async () => {
    setItems((l) => l.map((n) => ({ ...n, read: true })));
    setUnread(0);
    api.put('/notifications/read-all', {}, { silent: true }).catch(() => {});
  }, []);

  const markRead = useCallback((id) => {
    setItems((l) => l.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
    api.put(`/notifications/${id}/read`, {}, { silent: true }).catch(() => {});
  }, []);

  return <Ctx.Provider value={{ items, unread, markAllRead, markRead, refresh }}>{children}</Ctx.Provider>;
}