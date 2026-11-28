import { Link, NavLink, useLocation } from 'react-router-dom';
import { FiHome, FiGrid, FiInbox, FiUser, FiPlus } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

const Item = ({ to, icon: Icon, label, badge, end }) => (
  <NavLink to={to} end={end}
    className={({ isActive }) => `relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold transition ${isActive ? 'text-brand-700' : 'text-ink-400'}`}>
    <span className="relative">
      <Icon size={22} />
      {badge > 0 && <span className="absolute -end-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-extrabold text-white">{badge > 9 ? '9+' : badge}</span>}
    </span>
    {label}
  </NavLink>
);

export default function BottomNav() {
  const { user } = useAuth();
  const { unread } = useNotifications();
  const { pathname } = useLocation();
  if (['/login', '/register'].includes(pathname)) return null;

  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 backdrop-blur-xl md:hidden">
      <div className="mx-auto flex max-w-md items-end">
        <Item to="/" end icon={FiHome} label="الرئيسية" />
        <Item to="/posts" icon={FiGrid} label="تصفح" />
        <div className="flex flex-1 justify-center">
          <Link to="/create-post" aria-label="أضف إعلان"
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-accent-500 text-white shadow-glow-warm transition active:scale-95">
            <FiPlus size={28} />
          </Link>
        </div>
        <Item to="/requests" icon={FiInbox} label="الطلبات" badge={unread} />
        <Item to={user ? '/profile' : '/login'} icon={FiUser} label={user ? 'حسابي' : 'دخول'} />
      </div>
    </nav>
  );
}