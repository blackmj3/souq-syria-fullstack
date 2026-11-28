import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiShield, FiAlertTriangle, FiCheckCircle, FiXCircle, FiUsers, FiPackage,
  FiSlash, FiTrash2, FiRotateCcw, FiExternalLink, FiChevronRight, FiChevronLeft, FiUserX
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { PageLoader } from '../components/Skeletons';
import { REPORT_REASONS, CITIES } from '../config/constants';
import { timeAgo, formatPrice, img } from '../utils/format';

const REASON_STYLE = {
  scam: 'bg-red-100 text-red-700',
  harassment: 'bg-accent-100 text-accent-700',
  wrong_info: 'bg-sky-100 text-sky-800',
  prohibited_item: 'bg-violet-100 text-violet-700',
  other: 'bg-ink-100 text-ink-700'
};
const REASON_ICON = { scam: '🎭', harassment: '😡', wrong_info: '❗', prohibited_item: '🚫', other: '💬' };
const STATUS_UI = {
  pending: ['معلّق', 'bg-accent-100 text-accent-700'],
  resolved: ['تمت المعالجة', 'bg-brand-100 text-brand-800'],
  dismissed: ['متجاهل', 'bg-ink-200 text-ink-700']
};
const TABS = [['pending', 'معلّقة'], ['resolved', 'تمت المعالجة'], ['dismissed', 'متجاهلة'], ['', 'الكل']];

const Stat = ({ icon: Icon, label, value, tone }) => (
  <div className="card flex items-center gap-3 p-4">
    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}><Icon size={22} /></span>
    <div>
      <div className="text-2xl font-extrabold">{Number(value ?? 0).toLocaleString('en-US')}</div>
      <div className="text-xs font-bold text-ink-500">{label}</div>
    </div>
  </div>
);

function ReportCard({ r, busy, onStatus, onAskDelete, onAskBan, onUnban }) {
  const post = r.postId;
  const reported = r.reportedUserId;
  const reporter = r.reporterId;
  const pending = r.status === 'pending';
  const heavy = (reported?.reportsCount || 0) >= 3;
  const [stLabel, stCls] = STATUS_UI[r.status] || STATUS_UI.pending;

  return (
    <div className={`card space-y-4 p-4 sm:p-5 ${pending && heavy ? 'ring-2 ring-red-200' : ''}`}>
      {/* الرأس */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={`badge gap-1 px-3 py-1 text-sm ${REASON_STYLE[r.reason] || REASON_STYLE.other}`}>
          {REASON_ICON[r.reason]} {REPORT_REASONS[r.reason] || r.reason}
        </span>
        <span className={`badge ${stCls}`}>{stLabel}</span>
        {heavy && (
          <span className="badge gap-1 bg-red-600 text-white"><FiAlertTriangle size={12} /> متكرر المخالفات</span>
        )}
        <span className="ms-auto text-xs font-bold text-ink-400">{timeAgo(r.createdAt)}</span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {/* الإعلان */}
        {post ? (
          <div className="flex gap-3 rounded-2xl bg-ink-50 p-3">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-ink-100">
              {post.images?.[0]
                ? <img src={img(post.images[0].url, 300)} alt="" className="h-full w-full object-cover" />
                : <div className="flex h-full items-center justify-center text-2xl">📦</div>}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-ink-400">الإعلان المُبلَّغ عنه</p>
              <p className="truncate font-extrabold">{post.title}</p>
              <p className="text-sm font-bold text-brand-700">{formatPrice(post.price)}</p>
              <div className="mt-1 flex items-center gap-2">
                {post.status === 'deleted' && <span className="badge bg-ink-200 text-ink-700">محذوف</span>}
                {post.status !== 'deleted' && (
                  <Link to={`/posts/${post._id}`} target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-brand-700 hover:underline">
                    افتح الإعلان <FiExternalLink size={12} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-2xl bg-ink-50 p-3 text-sm font-bold text-ink-400">بلاغ على المستخدم (بدون إعلان)</div>
        )}

        {/* الأشخاص */}
        <div className="space-y-2 rounded-2xl bg-ink-50 p-3">
          <div className="flex items-center gap-2.5">
            <Avatar name={reported?.name} size="h-10 w-10" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-ink-400">المُبلَّغ عنه</p>
              <p className="truncate font-extrabold">
                {reported?.name || 'محذوف'}
                <span className="text-xs font-normal text-ink-500"> · {CITIES[reported?.city] || ''}</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`badge ${heavy ? 'bg-red-100 text-red-700' : 'bg-ink-200 text-ink-700'}`}>{reported?.reportsCount || 0} بلاغ</span>
              {reported?.isBanned && <span className="badge bg-red-600 text-white">محظور</span>}
            </div>
          </div>
          <div className="flex items-center gap-2.5 border-t border-ink-200 pt-2">
            <Avatar name={reporter?.name} size="h-7 w-7" text="text-xs" />
            <p className="truncate text-sm text-ink-600"><span className="text-ink-400">المُبلِّغ: </span><b>{reporter?.name || 'محذوف'}</b></p>
          </div>
        </div>
      </div>

      {r.details && <p className="rounded-xl bg-accent-50 px-4 py-3 text-sm leading-relaxed text-ink-800">«{r.details}»</p>}

      {/* الإجراءات */}
      <div className="flex flex-wrap gap-2 border-t border-ink-100 pt-4">
        {pending ? (
          <>
            <button disabled={busy} onClick={() => onStatus(r, 'resolved', 'تم إغلاق البلاغ')} className="btn-primary btn-sm">
              <FiCheckCircle /> تمت المعالجة
            </button>
            <button disabled={busy} onClick={() => onStatus(r, 'dismissed', 'تم تجاهل البلاغ')} className="btn-outline btn-sm">
              <FiXCircle /> تجاهل
            </button>
          </>
        ) : (
          <button disabled={busy} onClick={() => onStatus(r, 'pending', 'تمت إعادة فتح البلاغ')} className="btn-outline btn-sm">
            <FiRotateCcw /> إعادة فتح
          </button>
        )}
        {post && post.status !== 'deleted' && (
          <button disabled={busy} onClick={() => onAskDelete(r)} className="btn btn-sm text-red-600 hover:bg-red-50">
            <FiTrash2 /> حذف الإعلان
          </button>
        )}
        {reported && reported.role !== 'admin' && (
          reported.isBanned ? (
            <button disabled={busy} onClick={() => onUnban(r)} className="btn btn-sm text-brand-700 hover:bg-brand-50">
              <FiUserX /> رفع الحظر
            </button>
          ) : (
            <button disabled={busy} onClick={() => onAskBan(r)} className="btn btn-sm text-red-600 hover:bg-red-50">
              <FiSlash /> حظر المستخدم
            </button>
          )
        )}
      </div>
    </div>
  );
}

export default function AdminReports() {
  const [tab, setTab] = useState('pending');
  const [reason, setReason] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [confirm, setConfirm] = useState(null); // { type: 'delete' | 'ban', r }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ page, limit: 10 });
      if (tab) q.set('status', tab);
      if (reason) q.set('reason', reason);
      const [r, s] = await Promise.all([api.get(`/reports?${q}`), api.get('/admin/stats')]);
      setData(r.data.data);
      setStats(s.data.data);
    } catch { /* toast من الـ interceptor */ }
    finally { setLoading(false); }
  }, [tab, reason, page]);

  useEffect(() => { load(); }, [load]);

  const run = async (id, fn, okMsg) => {
    setBusy(id);
    try { await fn(); toast.success(okMsg); await load(); }
    catch { /* toast */ }
    finally { setBusy(null); }
  };

  const setStatus = (r, status, msg) => run(r._id, () => api.put(`/reports/${r._id}`, { status }), msg);

  const removePost = (r) => run(r._id, async () => {
    await api.delete(`/posts/${r.postId._id}`);
    await api.put(`/reports/${r._id}`, { status: 'resolved' });
  }, 'تم حذف الإعلان وإغلاق البلاغ');

  const banUser = (r) => run(r._id, async () => {
    await api.put(`/admin/users/${r.reportedUserId._id}/ban`, { banned: true, reason: REPORT_REASONS[r.reason] });
    await api.put(`/reports/${r._id}`, { status: 'resolved' });
  }, 'تم حظر المستخدم وإخفاء إعلاناته');

  const unban = (r) => run(r._id, () => api.put(`/admin/users/${r.reportedUserId._id}/ban`, { banned: false }), 'تم رفع الحظر');

  const changeTab = (k) => { setTab(k); setPage(1); };
  const changeReason = (e) => { setReason(e.target.value); setPage(1); };

  if (!data) return loading ? <PageLoader /> : null;

  const counts = data.counts;
  const countOf = (k) => (k ? counts[k] : counts.pending + counts.resolved + counts.dismissed);
  const { pagination } = data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* الرأس */}
      <div className="pattern-light relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -bottom-16 -start-10 h-48 w-48 rounded-full bg-accent-400/25 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur"><FiShield size={28} /></span>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">لوحة الإدارة</h1>
            <p className="text-brand-100">مراجعة البلاغات والتعامل مع المخالفات</p>
          </div>
        </div>
      </div>

      {/* الإحصائيات */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={FiAlertTriangle} label="بلاغات معلّقة" value={stats?.pendingReports} tone="bg-accent-100 text-accent-700" />
        <Stat icon={FiUsers} label="المستخدمين" value={stats?.users} tone="bg-brand-100 text-brand-700" />
        <Stat icon={FiPackage} label="إعلانات نشطة" value={stats?.activePosts} tone="bg-sky-100 text-sky-700" />
        <Stat icon={FiSlash} label="حسابات محظورة" value={stats?.banned} tone="bg-red-100 text-red-700" />
      </div>

      {/* الفلاتر */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto rounded-2xl bg-ink-100 p-1.5">
          {TABS.map(([k, label]) => (
            <button key={k || 'all'} onClick={() => changeTab(k)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 font-extrabold transition ${tab === k ? 'bg-white text-ink-900 shadow-soft' : 'text-ink-500 hover:text-ink-800'}`}>
              {label}
              <span className={`rounded-full px-2 text-xs ${k === 'pending' && countOf(k) > 0 ? 'bg-accent-500 text-white' : 'bg-ink-200 text-ink-600'}`}>{countOf(k)}</span>
            </button>
          ))}
        </div>
        <select className="input !w-auto !py-2.5 text-sm" value={reason} onChange={changeReason}>
          <option value="">كل الأسباب</option>
          {Object.entries(REPORT_REASONS).map(([k, n]) => <option key={k} value={k}>{REASON_ICON[k]} {n}</option>)}
        </select>
      </div>

      {/* القائمة */}
      <div className={`transition-opacity ${loading ? 'opacity-50' : ''}`}>
        {data.reports.length === 0 ? (
          <EmptyState icon={tab === 'pending' ? '🎉' : '📭'}
            title={tab === 'pending' ? 'ما في بلاغات معلّقة' : 'ما في بلاغات هون'}
            text={tab === 'pending' ? 'كل شي نظيف حالياً. رح يوصلك بلاغ لما حدا يبلّغ عن مخالفة.' : 'جرّب تغيّر الفلتر.'} />
        ) : (
          <div className="space-y-4">
            {data.reports.map((r) => (
              <ReportCard key={r._id} r={r} busy={busy === r._id}
                onStatus={setStatus}
                onAskDelete={(x) => setConfirm({ type: 'delete', r: x })}
                onAskBan={(x) => setConfirm({ type: 'ban', r: x })}
                onUnban={unban} />
            ))}
          </div>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}><FiChevronRight /> السابق</button>
          <span className="text-sm font-bold text-ink-600">صفحة {page} من {pagination.pages}</span>
          <button className="btn-outline btn-sm" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}>التالي <FiChevronLeft /></button>
        </div>
      )}

      {confirm?.type === 'delete' && (
        <ConfirmDialog danger title="حذف الإعلان" confirmLabel="نعم، احذف"
          text={`رح يتم حذف «${confirm.r.postId?.title}» وإغلاق البلاغ.`}
          onConfirm={() => removePost(confirm.r)} onClose={() => setConfirm(null)} />
      )}
      {confirm?.type === 'ban' && (
        <ConfirmDialog danger title="حظر المستخدم" confirmLabel="نعم، احظره"
          text={`رح يتم حظر ${confirm.r.reportedUserId?.name} ومنعو من الدخول وإخفاء كل إعلاناتو. بتقدر ترفع الحظر لاحقاً، بس الإعلانات المخفية ما بترجع لحالها.`}
          onConfirm={() => banUser(confirm.r)} onClose={() => setConfirm(null)} />
      )}
    </div>
  );
}