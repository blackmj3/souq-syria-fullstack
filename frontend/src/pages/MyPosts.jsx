import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { PageLoader } from '../components/Skeletons';
import { formatPrice, img, timeAgo } from '../utils/format';

export default function MyPosts() {
  const [posts, setPosts] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const load = () => api.get('/posts/my-posts').then(({ data }) => setPosts(data.data)).catch(() => setPosts([]));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try { await api.put(`/posts/${id}`, { status }); toast.success('تم التحديث'); load(); } catch {}
  };
  const remove = async (id) => {
    try { await api.delete(`/posts/${id}`); toast.success('تم حذف الإعلان'); load(); } catch {}
  };

  if (!posts) return <PageLoader />;

  const stats = [
    ['إعلانات نشطة', posts.filter((p) => p.status === 'active').length, '🟢'],
    ['تم بيعها', posts.filter((p) => p.status === 'sold').length, '🏷️'],
    ['المشاهدات', posts.reduce((s, p) => s + (p.viewsCount || 0), 0), '👁️'],
    ['طلبات التواصل', posts.reduce((s, p) => s + (p.contactsCount || 0), 0), '📩']
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-extrabold">إعلاناتي</h1>
        <Link to="/create-post" className="btn-accent btn-sm">+ إعلان جديد</Link>
      </div>

      {posts.length === 0 ? (
        <EmptyState icon="📭" title="ما نشرت أي إعلان بعد" text="انشر أول إعلان لإلك مجاناً وخلّي المشترين يوصلولك.">
          <Link to="/create-post" className="btn-accent">انشر أول إعلان</Link>
        </EmptyState>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map(([label, v, icon]) => (
              <div key={label} className="card flex items-center gap-3 p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-xl">{icon}</span>
                <div><div className="text-2xl font-extrabold">{v.toLocaleString('en-US')}</div><div className="text-xs font-bold text-ink-500">{label}</div></div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {posts.map((p) => (
              <div key={p._id} className="card flex gap-4 p-3 sm:p-4">
                <Link to={`/posts/${p._id}`} className="h-28 w-32 shrink-0 overflow-hidden rounded-xl bg-ink-100">
                  {p.images?.[0] ? <img src={img(p.images[0].url, 300)} alt="" className="h-full w-full object-cover" />
                    : <div className="pattern-dark flex h-full items-center justify-center bg-brand-50 text-3xl">📦</div>}
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/posts/${p._id}`} className="truncate text-lg font-extrabold hover:text-brand-700">{p.title}</Link>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="mt-0.5 font-extrabold text-brand-700">{formatPrice(p.price, p.currency)}</p>
                  <p className="text-xs text-ink-500">{p.cityName} · {timeAgo(p.createdAt)} · {p.viewsCount} مشاهدة · {p.contactsCount} طلب</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {p.status === 'active' && <button onClick={() => setStatus(p._id, 'sold')} className="btn-primary btn-sm">تم البيع</button>}
                    {p.status === 'active' && <button onClick={() => setStatus(p._id, 'reserved')} className="btn-outline btn-sm">محجوز</button>}
                    {(p.status === 'sold' || p.status === 'reserved') && <button onClick={() => setStatus(p._id, 'active')} className="btn-outline btn-sm">إعادة تفعيل</button>}
                    <button onClick={() => setToDelete(p)} className="btn btn-sm text-red-600 hover:bg-red-50">حذف</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {toDelete && (
        <ConfirmDialog danger title="حذف الإعلان" confirmLabel="نعم، احذف"
          text={`رح يتم حذف «${toDelete.title}» نهائياً، وما بتقدر ترجعو.`}
          onConfirm={() => remove(toDelete._id)} onClose={() => setToDelete(null)} />
      )}
    </div>
  );
}