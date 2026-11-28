import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import ContactButtons from '../components/ContactButtons';
import ReviewModal from '../components/ReviewModal';
import { PageLoader } from '../components/Skeletons';
import { timeAgo, formatPrice } from '../utils/format';

const DAY = 24 * 60 * 60 * 1000;

export default function Requests() {
  const [sp] = useSearchParams();
  const [tab, setTab] = useState(sp.get('tab') === 'sent' ? 'sent' : 'received');
  const [lists, setLists] = useState({ received: null, sent: null });
  const [review, setReview] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      const [r, s] = await Promise.all([api.get('/contact-requests/received'), api.get('/contact-requests/sent')]);
      setLists({ received: r.data.data, sent: s.data.data });
    } catch { setLists({ received: [], sent: [] }); }
  };
  useEffect(() => { load(); }, []);

  const act = async (id, action) => {
    setBusyId(id);
    try {
      await api.put(`/contact-requests/${id}/${action}`);
      toast.success(action === 'accept' ? 'تم القبول، صار رقمك ظاهر للمشتري' : 'تم رفض الطلب');
      await load();
    } catch {} finally { setBusyId(null); }
  };

  const confirmDeal = async (id, isSeller) => {
    setBusyId(id);
    try {
      await api.put(`/contact-requests/${id}/deal`, { answer: 'yes' });
      toast.success(isSeller ? 'تم! الإعلان صار مُباع ✅' : 'شكراً، بلّغنا البائع ✅');
      await load();
    } catch {} finally { setBusyId(null); }
  };

  if (!lists.received) return <PageLoader />;
  const items = lists[tab];
  const pendingCount = lists.received.filter((r) => r.status === 'pending').length;

  // صندوق الصفقة: بيظهر من لحظة القبول، وبيتلوّن بالبرتقالي إذا مرّ يوم بدون تأكيد
  const renderDeal = (r, post, isSeller) => {
    if (r.status !== 'accepted' || !post) return null;

    if (post.status === 'sold') {
      const boughtByMe = !isSeller && r.sellerDeal === 'yes';
      return (
        <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm font-bold text-brand-800">
          {boughtByMe ? '✅ البائع علّمها مُباعة لك، لا تنسى تقيّمو' : '✅ هالإعلان مُباع'}
        </p>
      );
    }

    const mine = isSeller ? r.sellerDeal : r.buyerDeal;
    if (mine === 'yes') {
      return <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm font-bold text-brand-800">✅ شكراً، بلّغنا البائع وبانتظار تأكيدو</p>;
    }

    const late = Date.now() - new Date(r.contactRevealedAt).getTime() > DAY;
    return (
      <div className={`space-y-3 rounded-2xl p-4 ring-1 ${late ? 'bg-accent-50 ring-accent-300' : 'bg-ink-50 ring-ink-200'}`}>
        <p className={`font-extrabold ${late ? 'text-accent-900' : 'text-ink-800'}`}>
          {late ? '⏳ لسا ما أكدت: ' : '🤝 '}
          {isSeller ? 'هل بعتها لهذا المشتري؟' : 'هل اشتريتها؟'}
        </p>
        {isSeller && r.buyerDeal === 'yes' && (
          <p className="text-sm font-bold text-accent-800">المشتري أكد إنو تمت الصفقة.</p>
        )}
        <button disabled={busyId === r._id} onClick={() => confirmDeal(r._id, isSeller)} className="btn-primary btn-sm w-full">
          {isSeller ? '✅ نعم، بعتها لهذا المشتري' : '✅ نعم، اشتريتها'}
        </button>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-extrabold">طلبات التواصل</h1>

      <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-ink-100 p-1.5">
        {[['received', 'الواردة لإعلاناتي', pendingCount], ['sent', 'طلباتي أنا', 0]].map(([k, label, badge]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 font-extrabold transition ${tab === k ? 'bg-white text-ink-900 shadow-soft' : 'text-ink-500'}`}>
            {label}
            {badge > 0 && <span className="rounded-full bg-accent-500 px-2 text-xs text-white">{badge}</span>}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        tab === 'received' ? (
          <EmptyState icon="📬" title="ما وصلك أي طلب بعد" text="لما حدا يهتم بإعلاناتك رح يوصلك إشعار وبيظهر الطلب هون.">
            <Link to="/create-post" className="btn-accent btn-sm">انشر إعلان جديد</Link>
            <Link to="/my-posts" className="btn-outline btn-sm">إعلاناتي</Link>
          </EmptyState>
        ) : (
          <EmptyState icon="🧭" title="ما أرسلت أي طلب بعد" text="تصفّح الإعلانات واضغط «اطلب التواصل» عالمنتج اللي عجبك.">
            <Link to="/posts" className="btn-primary btn-sm">تصفح الإعلانات</Link>
          </EmptyState>
        )
      ) : (
        <div className="space-y-4">
          {items.map((r) => {
            const isSeller = tab === 'received';
            const other = isSeller ? r.buyerId : r.sellerId;
            const post = r.postId;
            const needsAction = isSeller && r.status === 'pending';
            return (
              <div key={r._id} className={`card space-y-3 p-4 ${needsAction ? 'ring-2 ring-accent-300' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    {post ? <Link to={`/posts/${post._id}`} className="text-lg font-extrabold hover:text-brand-700">{post.title}</Link>
                      : <span className="font-bold text-ink-500">إعلان محذوف</span>}
                    {post && <p className="font-bold text-brand-700">{formatPrice(post.price)}</p>}
                  </div>
                  <StatusBadge status={r.status} type="contact" />
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-ink-50 p-3">
                  <Avatar name={other?.name} src={other?.avatar} />
                  <div className="flex-1">
                    <p className="font-extrabold">{other?.name} <span className="text-sm font-normal text-ink-500">· {other?.cityName || other?.city}</span></p>
                    <p className="text-xs text-ink-400">{timeAgo(r.createdAt)}</p>
                  </div>
                </div>

                {r.message && <p className="rounded-xl bg-accent-50 px-3 py-2 text-sm text-ink-700">«{r.message}»</p>}

                {needsAction && (
                  <div className="grid grid-cols-2 gap-2">
                    <button disabled={busyId === r._id} onClick={() => act(r._id, 'accept')} className="btn-primary btn-sm">قبول وكشف رقمي</button>
                    <button disabled={busyId === r._id} onClick={() => act(r._id, 'reject')} className="btn-outline btn-sm">رفض</button>
                  </div>
                )}

                {r.status === 'accepted' && (
                  <div className="space-y-3">
                    <ContactButtons phone={other?.phone} text={post ? `مرحباً، بخصوص: ${post.title}` : ''} />
                    {renderDeal(r, post, isSeller)}
                    {post && other && (
                      <button onClick={() => setReview({ postId: post._id, userId: other._id, userName: other.name })}
                        className="text-sm font-extrabold text-accent-700 hover:underline">⭐ قيّم {other.name}</button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {review && <ReviewModal {...review} onClose={() => setReview(null)} />}
    </div>
  );
}