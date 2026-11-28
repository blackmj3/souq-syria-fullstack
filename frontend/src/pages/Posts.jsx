import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiFilter, FiSearch, FiChevronRight, FiChevronLeft, FiX } from 'react-icons/fi';
import api from '../services/api';
import PostCard from '../components/PostCard';
import EmptyState from '../components/EmptyState';
import { GridSkeleton } from '../components/Skeletons';
import { CITIES, CATEGORIES } from '../config/constants';
import CategoryIcon from '../components/CategoryIcon';
const KEYS = ['search', 'city', 'category', 'minPrice', 'maxPrice', 'sort'];
const read = (sp) => Object.fromEntries(KEYS.map((k) => [k, sp.get(k) || (k === 'sort' ? '-createdAt' : '')]));

export default function Posts() {
  const [sp, setSp] = useSearchParams();
  const [form, setForm] = useState(read(sp));
  const [posts, setPosts] = useState([]);
  const [relaxed, setRelaxed] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const page = Number(sp.get('page')) || 1;

  useEffect(() => {
    setForm(read(sp));
    let cancelled = false;
    setLoading(true);
    const q = new URLSearchParams();
    KEYS.forEach((k) => sp.get(k) && q.set(k, sp.get(k)));
    q.set('page', page);
    q.set('limit', 12);
    api.get(`/posts?${q}`, { silent: true })
      .then(({ data }) => {
        if (cancelled) return;
        setPosts(data.data.posts); setPagination(data.data.pagination); setRelaxed(!!data.data.relaxed);
      })
      .catch(() => { if (!cancelled) setPosts([]); })
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [sp]); // eslint-disable-line

  const push = (obj) => {
    const p = new URLSearchParams();
    Object.entries(obj).forEach(([k, v]) => v && !(k === 'sort' && v === '-createdAt') && p.set(k, v));
    setSp(p);
  };
  const apply = (e) => { e?.preventDefault(); push(form); setShowFilters(false); };
  const clear = () => { setSp({}); setShowFilters(false); };
  const removeFilter = (k) => push({ ...read(sp), [k]: '' });
  const goPage = (n) => {
    const p = new URLSearchParams(sp);
    p.set('page', n);
    setSp(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const active = [
    sp.get('search') && ['search', `«${sp.get('search')}»`],
    sp.get('city') && ['city', CITIES[sp.get('city')]],
    sp.get('category') && ['category', CATEGORIES[sp.get('category')]],
    sp.get('minPrice') && ['minPrice', `من ${Number(sp.get('minPrice')).toLocaleString('en-US')}`],
    sp.get('maxPrice') && ['maxPrice', `إلى ${Number(sp.get('maxPrice')).toLocaleString('en-US')}`]
  ].filter(Boolean);

  return (
    <div>
      {/* شريط علوي */}
      <section className="pattern-light bg-gradient-to-br from-brand-900 to-brand-700 px-4 py-8 text-white">
        <div className="mx-auto max-w-7xl">
          <h1 className="mb-4 text-2xl font-extrabold md:text-3xl">تصفح الإعلانات</h1>
          <form onSubmit={apply} className="flex max-w-2xl gap-2">
            <div className="relative flex-1">
              <FiSearch className="absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input className="w-full rounded-xl bg-white py-3 pe-4 ps-10 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-4 focus:ring-brand-300/50"
                placeholder="ابحث عن منتج... (مثال: ايفون)" value={form.search} onChange={set('search')} />
            </div>
            <button className="btn-accent">بحث</button>
            <button type="button" onClick={() => setShowFilters(!showFilters)} className="btn bg-white/15 text-white hover:bg-white/25 md:hidden" aria-label="الفلاتر"><FiFilter /></button>
          </form>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:flex-row">
        <aside className={`md:w-64 md:shrink-0 ${showFilters ? 'block animate-fade-in' : 'hidden md:block'}`}>
          <form onSubmit={apply} className="card space-y-4 p-5 md:sticky md:top-20">
            <h3 className="text-lg font-extrabold">الفلاتر</h3>
            <div>
              <label className="label">المحافظة</label>
              <select className="input" value={form.city} onChange={set('city')}>
                <option value="">كل المحافظات</option>
                {Object.entries(CITIES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="label">التصنيف</label>
              <select className="input" value={form.category} onChange={set('category')}>
                <option value="">كل التصنيفات</option>
                {Object.entries(CATEGORIES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="label">السعر (ل.س)</label>
              <div className="flex gap-2">
                <input type="number" min="0" className="input" placeholder="من" value={form.minPrice} onChange={set('minPrice')} />
                <input type="number" min="0" className="input" placeholder="إلى" value={form.maxPrice} onChange={set('maxPrice')} />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button className="btn-primary btn-sm flex-1">تطبيق</button>
              <button type="button" onClick={clear} className="btn-outline btn-sm">مسح</button>
            </div>
          </form>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {!loading && <span className="me-2 animate-fade-in font-extrabold text-ink-700">{pagination.total} إعلان</span>}
            {active.map(([k, label]) => (
              <button key={k} onClick={() => removeFilter(k)} className="chip animate-pop border-brand-200 bg-brand-50 text-brand-800">
                {label} <FiX />
              </button>
            ))}
            <select className="input ms-auto !w-auto !py-2 text-sm" value={sp.get('sort') || '-createdAt'}
              onChange={(e) => push({ ...read(sp), sort: e.target.value })}>
              <option value="-createdAt">الأحدث</option>
              <option value="price">الأرخص</option>
              <option value="-price">الأغلى</option>
            </select>
          </div>

          {relaxed && !loading && (
            <div className="mb-5 animate-slide-up rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm font-bold text-accent-800">
              ما لقينا تطابق كامل لـ «{sp.get('search')}»، هاي أقرب النتائج لبحثك.
            </div>
          )}

          {loading ? <GridSkeleton n={6} cols="lg:grid-cols-3" /> : posts.length ? (
            <>
              {/* كل بطاقة بتظهر بتأخير بسيط عن اللي قبلها (الحد الأقصى 8 حتى ما يطول الانتظار) */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((p, i) => (
                  <div key={p._id} className="h-full animate-slide-up" style={{ animationDelay: `${Math.min(i, 8) * 100}ms` }}>
                    <PostCard post={p} />
                  </div>
                ))}
              </div>
              {pagination.pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => goPage(page - 1)}><FiChevronRight /> السابق</button>
                  <span className="text-sm font-bold text-ink-600">صفحة {page} من {pagination.pages}</span>
                  <button className="btn-outline btn-sm" disabled={page >= pagination.pages} onClick={() => goPage(page + 1)}>التالي <FiChevronLeft /></button>
                </div>
              )}
            </>
          ) : (
            <EmptyState icon="🔍" title="ما في نتائج مطابقة" text="جرّب كلمة أقصر أو غيّر المحافظة، أو تصفّح التصنيفات.">
              <button onClick={clear} className="btn-primary btn-sm">مسح الفلاتر</button>
              {Object.entries(CATEGORIES).slice(0, 5).map(([k, n]) => (
                <Link key={k} to={`/posts?category=${k}`} className="chip"><CategoryIcon k={k} /> {n}</Link>
              ))}
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  );
}