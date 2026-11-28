import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiMapPin, FiClock, FiEye, FiFlag, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import StatusBadge from '../components/StatusBadge';
import ContactButtons from '../components/ContactButtons';
import ShareButton from '../components/ShareButton';
import { Stars } from '../components/Stars';
import { PageLoader } from '../components/Skeletons';
import { REPORT_REASONS } from '../config/constants';
import { timeAgo, since, formatPrice, img } from '../utils/format';

export default function PostDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [myReq, setMyReq] = useState(null);
  const [idx, setIdx] = useState(0);
  const [modal, setModal] = useState(null);
  const [message, setMessage] = useState('');
  const [report, setReport] = useState({ reason: 'scam', details: '' });
  const [busy, setBusy] = useState(false);

  const isOwner = user && post && user._id === post.sellerId?._id;

  useEffect(() => {
    setPost(null); setIdx(0); setMyReq(null); setSimilar([]);
    api.get(`/posts/${id}`, { silent: true })
      .then(({ data }) => setPost(data.data))
      .catch(() => { toast.error('الإعلان غير موجود'); navigate('/posts', { replace: true }); });
  }, [id]); // eslint-disable-line

  useEffect(() => {
    if (!post) return;
    api.get(`/posts?category=${post.category}&limit=5`, { silent: true })
      .then(({ data }) => setSimilar(data.data.posts.filter((p) => p._id !== post._id).slice(0, 4)))
      .catch(() => {});
  }, [post?._id]); // eslint-disable-line

  useEffect(() => {
    if (!user || !post || isOwner) return;
    api.get('/contact-requests/sent', { silent: true })
      .then(({ data }) => setMyReq(data.data.find((r) => r.postId?._id === id) || null))
      .catch(() => {});
  }, [user, post?._id]); // eslint-disable-line

  const needLogin = () => navigate('/login', { state: { from: `/posts/${id}` } });
  const openContact = () => (user ? setModal('contact') : needLogin());

  const sendRequest = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(`/contact-requests/posts/${id}/contact`, { message: message || undefined });
      setMyReq(data.data);
      setModal(null);
      toast.success('تم إرسال الطلب، رح نخبرك لما يوافق البائع');
    } catch {} finally { setBusy(false); }
  };

  const sendReport = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/reports', {
        reportedUserId: post.sellerId._id, postId: post._id,
        reason: report.reason, details: report.details || undefined
      });
      toast.success('تم إرسال البلاغ، شكراً لك');
      setModal(null);
    } catch {} finally { setBusy(false); }
  };

  const setStatus = async (status) => {
    try {
      const { data } = await api.put(`/posts/${id}`, { status });
      setPost(data.data);
      toast.success('تم تحديث حالة الإعلان');
    } catch {}
  };

  if (!post) return <PageLoader />;
  const active = post.status === 'active';
  const images = post.images || [];
  const canRequest = !isOwner && active && !myReq;

  const action = isOwner ? (
    <div className="space-y-3 rounded-2xl bg-accent-50 p-4 ring-1 ring-accent-200">
      <p className="font-extrabold text-accent-800">هذا إعلانك</p>
      <div className="flex flex-wrap gap-2">
        {post.status !== 'active' && <button onClick={() => setStatus('active')} className="btn-outline btn-sm">إعادة تفعيل</button>}
        {post.status !== 'reserved' && <button onClick={() => setStatus('reserved')} className="btn-outline btn-sm">محجوز</button>}
        {post.status !== 'sold' && <button onClick={() => setStatus('sold')} className="btn-primary btn-sm">تم البيع</button>}
        <Link to="/requests" className="btn-accent btn-sm">الطلبات</Link>
      </div>
    </div>
  ) : myReq?.status === 'accepted' ? (
    <div className="space-y-3 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-200">
      <p className="font-extrabold text-brand-800">✅ وافق البائع! تواصل معه الآن:</p>
      <ContactButtons phone={myReq.sellerId?.phone} text={`مرحباً، بخصوص إعلانك: ${post.title}`} />
    </div>
  ) : myReq?.status === 'pending' ? (
    <div className="rounded-2xl bg-accent-50 p-4 text-center font-bold text-accent-800 ring-1 ring-accent-200">⏳ طلبك قيد الانتظار، رح يوصلك إشعار لما يرد البائع</div>
  ) : myReq?.status === 'rejected' ? (
    <div className="rounded-2xl bg-red-50 p-4 text-center font-bold text-red-700 ring-1 ring-red-200">اعتذر البائع عن طلبك</div>
  ) : !active ? (
    <div className="rounded-2xl bg-ink-100 p-4 text-center font-bold text-ink-600">هذا الإعلان غير متاح حالياً</div>
  ) : (
    <button onClick={openContact} className="btn-accent w-full py-4 text-lg">{user ? 'اطلب التواصل مع البائع' : 'سجّل دخولك للتواصل'}</button>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 lg:pb-10">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-ink-500">
        <Link to="/" className="hover:text-brand-700">الرئيسية</Link><span>›</span>
        <Link to={`/posts?category=${post.category}`} className="hover:text-brand-700">{post.categoryName}</Link><span>›</span>
        <span className="line-clamp-1 font-bold text-ink-700">{post.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* العمود الرئيسي */}
        <div className="min-w-0 space-y-6">
          <div className="card p-3">
            <div className="pattern-dark aspect-[4/3] overflow-hidden rounded-xl bg-brand-50 sm:aspect-[16/10]">
              {images.length ? (
                <img src={img(images[idx]?.url, 1100)} alt={post.title} className="h-full w-full object-cover" />
              ) : <div className="flex h-full items-center justify-center text-7xl">📦</div>}
            </div>
            {images.length > 1 && (
              <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
                {images.map((im, i) => (
                  <button key={i} onClick={() => setIdx(i)}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${i === idx ? 'border-brand-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={img(im.url, 200)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="mb-3 text-xl font-extrabold">الوصف</h2>
            <p className="whitespace-pre-line leading-loose text-ink-700">{post.description || 'ما في وصف مفصّل لهذا الإعلان.'}</p>
            <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-ink-100 pt-5 text-sm sm:grid-cols-4">
              {[['التصنيف', post.categoryName], ['النوع', post.subcategoryName || '-'], ['المحافظة', post.cityName], ['الحي', post.district || '-']].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-ink-50 p-3"><dt className="text-ink-500">{k}</dt><dd className="font-extrabold text-ink-900">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        {/* البطاقة الجانبية الثابتة */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card space-y-5 p-6">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-extrabold leading-snug text-ink-900">{post.title}</h1>
              {!isOwner && (
                <button onClick={() => (user ? setModal('report') : needLogin())} title="إبلاغ"
                  className="rounded-full p-2 text-ink-400 hover:bg-red-50 hover:text-red-500"><FiFlag size={19} /></button>
              )}
            </div>
            <div>
              <div className="text-3xl font-extrabold text-brand-700">{formatPrice(post.price, post.currency)}</div>
              {!active && <div className="mt-2"><StatusBadge status={post.status} /></div>}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
              <span className="flex items-center gap-1"><FiMapPin /> {post.cityName}{post.district && ` · ${post.district}`}</span>
              <span className="flex items-center gap-1"><FiClock /> {timeAgo(post.createdAt)}</span>
              <span className="flex items-center gap-1"><FiEye /> {post.viewsCount}</span>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-ink-50 p-3">
              <Avatar name={post.sellerId?.name} src={post.sellerId?.avatar} size="h-12 w-12" text="text-xl" />              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-extrabold">{post.sellerId?.name}</h3>
                  {post.sellerId?.isPhoneVerified && <span className="badge bg-brand-100 text-brand-800">موثّق</span>}
                </div>
                <div className="flex items-center gap-2 text-xs text-ink-500">
                  {post.sellerId?.rating > 0 && <><Stars value={post.sellerId.rating} size="text-sm" /><span>{Number(post.sellerId.rating).toFixed(1)} ({post.sellerId.ratingCount || 0} تقييم)</span><span>·</span></>}                  <span>عضو منذ {since(post.sellerId?.createdAt)}</span>
                </div>
              </div>
            </div>

            {action}

            <ShareButton post={post} />
          </div>

          <div className="rounded-2xl bg-brand-50 p-4 text-sm text-brand-900">
            <p className="mb-1 flex items-center gap-2 font-extrabold"><FiShield /> نصيحة أمان</p>
            <p className="leading-relaxed">اتفقوا على الدفع والشحن بينكم، وتأكد من المنتج قبل أي دفعة. لا ترسل مبالغ مقدّماً لشخص ما بتعرفه.</p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title mb-5">إعلانات مشابهة</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p) => <PostCard key={p._id} post={p} />)}
          </div>
        </section>
      )}

      {/* شريط تواصل ثابت للموبايل */}
      {canRequest && (
        <div className="fixed inset-x-0 bottom-[68px] z-30 flex items-center gap-3 border-t border-ink-100 bg-white/95 p-3 backdrop-blur lg:hidden">
          <div className="text-lg font-extrabold text-brand-700">{formatPrice(post.price, post.currency)}</div>
          <button onClick={openContact} className="btn-accent flex-1">{user ? 'اطلب التواصل' : 'سجّل للتواصل'}</button>
        </div>
      )}

      {modal === 'contact' && (
        <Modal title="طلب تواصل مع البائع" onClose={() => setModal(null)}>
          <form onSubmit={sendRequest} className="space-y-4">
            <textarea className="input h-28 resize-none" maxLength={200} placeholder="رسالة قصيرة للبائع (مثال: هل ما زال متوفراً؟)"
              value={message} onChange={(e) => setMessage(e.target.value)} />
            <p className="text-xs text-ink-500">🔒 رقمك ما رح ينكشف إلا إذا وافق البائع.</p>
            <button className="btn-accent w-full" disabled={busy}>{busy ? 'جاري الإرسال...' : 'إرسال الطلب'}</button>
          </form>
        </Modal>
      )}

      {modal === 'report' && (
        <Modal title="الإبلاغ عن الإعلان" onClose={() => setModal(null)}>
          <form onSubmit={sendReport} className="space-y-4">
            <select className="input" value={report.reason} onChange={(e) => setReport({ ...report, reason: e.target.value })}>
              {Object.entries(REPORT_REASONS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
            <textarea className="input h-24 resize-none" maxLength={500} placeholder="تفاصيل (اختياري)"
              value={report.details} onChange={(e) => setReport({ ...report, details: e.target.value })} />
            <button className="btn-danger w-full" disabled={busy}>{busy ? 'جاري الإرسال...' : 'إرسال البلاغ'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}