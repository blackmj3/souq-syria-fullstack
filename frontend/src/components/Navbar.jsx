import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiPlus, FiUser, FiLogOut, FiList, FiInbox, FiSearch, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import Avatar from './Avatar';
import LogoMark from './LogoMark';

const linkCls = ({ isActive }) =>
  `rounded-lg px-3 py-2 font-bold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drop, setDrop] = useState(false);
  const [q, setQ] = useState('');
  const dropRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDrop(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const doLogout = () => { logout(); setDrop(false); navigate('/'); };
  const onSearch = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/posts?search=${encodeURIComponent(q.trim())}` : '/posts');
  };

  const menuItems = [
    ['/my-posts', FiList, 'إعلاناتي'],
    ['/requests', FiInbox, 'طلبات التواصل'],
    ['/profile', FiUser, 'ملفي الشخصي'],
    ...(user?.role === 'admin' ? [['/admin/reports', FiShield, 'لوحة الإدارة']] : [])
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
        <LogoMark />
          <span className="text-xl font-extrabold text-ink-900">سوق سوريا</span>
        </Link>

        <nav className="ms-4 hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={linkCls}>الرئيسية</NavLink>
          <NavLink to="/posts" className={linkCls}>الإعلانات</NavLink>
        </nav>

        <form onSubmit={onSearch} className="relative mx-auto hidden max-w-md flex-1 md:block">
          <FiSearch className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث: ايفون، كنب، سيارة..."
            className="w-full rounded-full border border-ink-200 bg-ink-50 py-2.5 pe-4 ps-10 text-sm transition placeholder:text-ink-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100" />
        </form>

        <div className="ms-auto flex items-center gap-1.5 md:ms-0">
          <Link to="/posts" className="rounded-xl p-2.5 text-ink-600 hover:bg-ink-100 md:hidden" aria-label="بحث"><FiSearch size={22} /></Link>
          <Link to="/create-post" className="btn-accent btn-sm hidden md:inline-flex"><FiPlus /> أضف إعلانك</Link>
          {user && <NotificationBell />}

          {user ? (
            <div className="relative" ref={dropRef}>
              <button onClick={() => setDrop(!drop)} className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-ink-100">
                <Avatar name={user.name} src={user.avatar} size="h-9 w-9" />
                <span className="hidden max-w-[110px] truncate font-bold text-ink-800 xl:block">{user.name}</span>
              </button>
              {drop && (
                <div className="absolute end-0 mt-2 w-56 animate-fade-in overflow-hidden rounded-2xl border border-ink-100 bg-white py-1.5 shadow-lift">
                  <div className="border-b border-ink-100 px-4 pb-2.5 pt-1.5">
                    <p className="truncate font-extrabold text-ink-900">{user.name}</p>
                    <p className="truncate text-xs text-ink-500" dir="ltr">{user.email || user.phone}</p>
                  </div>
                  {menuItems.map(([to, Icon, label]) => (
                    <Link key={to} to={to} onClick={() => setDrop(false)} className="flex items-center gap-3 px-4 py-2.5 font-medium text-ink-700 hover:bg-ink-50"><Icon /> {label}</Link>
                  ))}
                  <button onClick={doLogout} className="flex w-full items-center gap-3 px-4 py-2.5 font-medium text-red-600 hover:bg-red-50"><FiLogOut /> تسجيل الخروج</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-outline btn-sm">دخول</Link>
              <Link to="/register" className="btn-primary btn-sm hidden sm:inline-flex">حساب جديد</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}