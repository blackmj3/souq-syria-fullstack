import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiList, FiInbox, FiPlus, FiLogOut, FiMail, FiCheckCircle, FiAlertTriangle, FiCamera } from 'react-icons/fi';
import { LuStar } from 'react-icons/lu';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import PasswordInput, { passwordProblem } from '../components/PasswordInput';
import { Stars } from '../components/Stars';
import { compressImage } from '../utils/compressImage';
import { CITIES } from '../config/constants';
import { since, timeAgo } from '../utils/format';

const NOT_COMPLETED = 'لم تتم الصفقة';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toLatin = (s = '') => s.replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d));

export default function Profile() {
  const { user, setUser, login, logout } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: user.name || '', city: user.city || '', district: user.district || '' });
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '', next2: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [reviews, setReviews] = useState([]);
  const fileRef = useRef(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  // ربط الإيميل
  const [em, setEm] = useState({ email: '', otp: '', step: 1, devOtp: null, loading: false, cooldown: 0 });

  useEffect(() => {
    api.get(`/reviews/user/${user._id}`, { silent: true }).then(({ data }) => setReviews(data.data)).catch(() => {});
  }, [user._id]);

  useEffect(() => {
    if (em.cooldown <= 0) return undefined;
    const t = setTimeout(() => setEm((p) => ({ ...p, cooldown: p.cooldown - 1 })), 1000);
    return () => clearTimeout(t);
  }, [em.cooldown]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/update-profile', f);
      setUser(data.data);
      toast.success('تم حفظ التعديلات');
    } catch {} finally { setSaving(false); }
  };

  /* ---------- الصورة الشخصية ---------- */
  const pickAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpe?g|png|webp)$/.test(file.type)) return toast.error('الصيغة غير مدعومة (JPG أو PNG أو WEBP)');
    if (file.size > 15 * 1024 * 1024) return toast.error('الصورة كبيرة جداً');
    setAvatarBusy(true);
    try {
      const small = await compressImage(file, { maxSide: 600, quality: 0.85 });
      if (small.size > 3 * 1024 * 1024) { toast.error('الصورة ما انضغطت كفاية، جرّب صورة تانية'); return; }
      const fd = new FormData();
      fd.append('avatar', small);
      const { data } = await api.put('/auth/avatar', fd);
      setUser(data.data);
      toast.success('تم تحديث صورتك ✅');
    } catch { /* toast من الـ interceptor */ }
    finally { setAvatarBusy(false); }
  };

  const removeAvatar = async () => {
    setAvatarBusy(true);
    try {
      const { data } = await api.delete('/auth/avatar');
      setUser(data.data);
      toast.success('تم حذف الصورة');
    } catch {} finally { setAvatarBusy(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(pw.next);
    if (problem) return toast.error(problem);
    if (pw.next !== pw.next2) return toast.error('كلمتا السر غير متطابقتين');
    setPwSaving(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: pw.current || undefined, newPassword: pw.next
      });
      login(data.data.token, data.data.user); // توكن جديد، والجلسات القديمة بتنلغي
      setPw({ current: '', next: '', next2: '' });
      toast.success('تم تغيير كلمة السر');
    } catch {} finally { setPwSaving(false); }
  };

  /* ---------- ربط الإيميل ---------- */
  const sendLinkOtp = async (e) => {
    e?.preventDefault();
    const email = em.email.trim();
    if (!EMAIL_RE.test(email)) return toast.error('اكتب إيميل صحيح');
    setEm((p) => ({ ...p, loading: true }));
    try {
      const { data } = await api.post('/auth/link-email/send', { email });
      setEm((p) => ({ ...p, step: 2, devOtp: data.data.otp || null, cooldown: 30, loading: false }));
      toast.success('أرسلنا الرمز إلى إيميلك');
    } catch { setEm((p) => ({ ...p, loading: false })); }
  };

  const verifyLink = async (e) => {
    e.preventDefault();
    if (em.otp.length !== 6) return toast.error('اكتب الرمز المكوّن من 6 أرقام');
    setEm((p) => ({ ...p, loading: true }));
    try {
      const { data } = await api.post('/auth/link-email/verify', { email: em.email.trim(), otp: em.otp });
      setUser(data.data);
      toast.success('تم ربط الإيميل بحسابك ✅');
    } catch { setEm((p) => ({ ...p, loading: false })); }
  };

  const counted = reviews.filter((r) => r.dealType !== NOT_COMPLETED).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* العمود الجانبي */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card overflow-hidden">
            <div className="pattern-light h-24 bg-gradient-to-br from-brand-800 to-brand-500" />
            <div className="-mt-12 px-6 pb-6 text-center">
              <div className="relative mx-auto w-fit">
                <div className="rounded-full border-4 border-white">
                  <Avatar name={user.name} src={user.avatar} size="h-24 w-24" text="text-4xl" />
                </div>
                {avatarBusy && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
                    <div className="h-7 w-7 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
                  </div>
                )}
                <button type="button" onClick={() => fileRef.current?.click()} disabled={avatarBusy} aria-label="تغيير الصورة"
                  className="absolute -bottom-1 -end-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white shadow-soft transition hover:bg-brand-700 disabled:opacity-60">
                  <FiCamera size={16} />
                </button>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pickAvatar} />
              </div>
              {user.avatar && (
                <button type="button" onClick={removeAvatar} disabled={avatarBusy}
                  className="mt-2 block w-full text-xs font-bold text-red-600 hover:underline disabled:opacity-60">حذف الصورة</button>
              )}

              <h1 className="mt-3 text-xl font-extrabold">{user.name}</h1>
              <p className="text-sm text-ink-500" dir="ltr">{user.email || user.phone}</p>
              <div className="mt-2 flex items-center justify-center gap-2 text-sm text-ink-600">
                {user.rating > 0 ? (
                  <>
                    <Stars value={user.rating} />
                    <b>{Number(user.rating).toFixed(1)}</b>
                    <span className="text-ink-400">({user.ratingCount || 0} تقييم)</span>
                  </>
                ) : <span>بدون تقييمات بعد</span>}
              </div>
              <p className="mt-1 text-xs text-ink-400">عضو منذ {since(user.createdAt)}</p>
            </div>
          </div>

          <div className="card divide-y divide-ink-100">
            {[['/create-post', FiPlus, 'أضف إعلاناً'], ['/my-posts', FiList, 'إعلاناتي'], ['/requests', FiInbox, 'طلبات التواصل']].map(([to, Icon, label]) => (
              <Link key={to} to={to} className="flex items-center gap-3 px-5 py-3.5 font-bold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"><Icon /> {label}</Link>
            ))}
            <button onClick={() => { logout(); navigate('/'); }} className="flex w-full items-center gap-3 px-5 py-3.5 font-bold text-red-600 hover:bg-red-50"><FiLogOut /> تسجيل الخروج</button>
          </div>
        </aside>

        {/* المحتوى */}
        <div className="space-y-6">
          {/* الإيميل: تلميح + ربط للحسابات اللي بدون إيميل */}
          {user.email ? (
            <div className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"><FiCheckCircle /></span>
              <div className="min-w-0">
                <p className="font-extrabold text-brand-900">الإيميل مربوط بحسابك</p>
                <p className="truncate text-sm text-brand-800" dir="ltr">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="card border-accent-300 p-6 ring-2 ring-accent-200">
              <div className="mb-4 flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-100 text-accent-700"><FiAlertTriangle size={22} /></span>
                <div>
                  <h2 className="text-lg font-extrabold text-ink-900">اربط إيميلك لتحمي حسابك</h2>
                  <p className="text-sm leading-relaxed text-ink-600">
                    إذا فقدت حسابك بتيليغرام، بدون إيميل ما بتقدر ترجّع حسابك. بعد الربط بتقدر تدخل بالإيميل وكلمة السر، وتستعيد كلمة السر بأي وقت.
                  </p>
                </div>
              </div>

              {em.step === 1 ? (
                <form onSubmit={sendLinkOtp} className="space-y-3">
                  <div className="relative">
                    <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={20} />
                    <input className="input pl-12 text-start" dir="ltr" type="email" inputMode="email" autoComplete="email"
                      placeholder="name@gmail.com" value={em.email} onChange={(e) => setEm({ ...em, email: e.target.value })} />
                  </div>
                  <button className="btn-accent w-full" disabled={em.loading}>{em.loading ? 'جاري الإرسال...' : 'أرسل رمز التحقق'}</button>
                </form>
              ) : (
                <form onSubmit={verifyLink} className="space-y-3">
                  <p className="rounded-xl bg-ink-50 p-3 text-center text-sm text-ink-600">
                    أرسلنا رمزاً إلى <b dir="ltr">{em.email}</b>{' '}
                    <button type="button" onClick={() => setEm({ ...em, step: 1, otp: '', devOtp: null })} className="font-bold text-brand-700 underline">تغيير</button>
                    <span className="mt-1 block text-xs text-ink-400">إذا ما وصل، شوف مجلد الرسائل غير المرغوبة (Spam)</span>
                  </p>
                  {em.devOtp && (
                    <button type="button" onClick={() => setEm({ ...em, otp: em.devOtp })}
                      className="w-full rounded-xl bg-accent-50 py-2.5 text-sm font-bold text-accent-700 ring-1 ring-accent-200 transition hover:bg-accent-100">
                      وضع التطوير: الرمز {em.devOtp} (اضغط للتعبئة)
                    </button>
                  )}
                  <input className="input text-center text-2xl font-extrabold tracking-[.5em]" dir="ltr" inputMode="numeric"
                    autoComplete="one-time-code" maxLength={6} autoFocus placeholder="••••••" value={em.otp}
                    onChange={(e) => setEm({ ...em, otp: toLatin(e.target.value).replace(/\D/g, '').slice(0, 6) })} />
                  <button className="btn-accent w-full" disabled={em.loading || em.otp.length !== 6}>{em.loading ? 'جاري الربط...' : 'ربط الإيميل'}</button>
                  <button type="button" onClick={sendLinkOtp} disabled={em.cooldown > 0 || em.loading}
                    className="w-full rounded-xl py-2 text-sm font-bold text-ink-500 transition hover:bg-ink-50 hover:text-ink-800 disabled:opacity-60">
                    {em.cooldown > 0 ? `إعادة الإرسال بعد ${em.cooldown} ثانية` : 'إعادة إرسال الرمز'}
                  </button>
                </form>
              )}
            </div>
          )}

          <form onSubmit={save} className="card space-y-4 p-6">
            <h2 className="text-xl font-extrabold">تعديل بياناتي</h2>
            <div><label className="label">الاسم</label><input className="input" required minLength={2} maxLength={50} value={f.name} onChange={set('name')} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">المحافظة</label>
                <select className="input" value={f.city} onChange={set('city')}>
                  {Object.entries(CITIES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                </select>
              </div>
              <div><label className="label">الحي</label><input className="input" maxLength={50} value={f.district} onChange={set('district')} /></div>
            </div>
            <button className="btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}</button>
          </form>

          <form onSubmit={savePassword} className="card space-y-4 p-6">
            <div>
              <h2 className="text-xl font-extrabold">كلمة السر</h2>
              <p className="text-xs text-ink-400">بعد التغيير رح تنسجّل خروج من باقي الأجهزة.</p>
            </div>
            <div>
              <label className="label">كلمة السر الحالية</label>
              <PasswordInput value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" />
              <p className="mt-1.5 text-xs text-ink-400">إذا حسابك ما عندو كلمة سر بعد (حساب قديم)، اترك هالحقل فاضي.</p>
            </div>
            <div>
              <label className="label">كلمة السر الجديدة</label>
              <PasswordInput meter value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" />
            </div>
            <div>
              <label className="label">أعد كتابة الجديدة</label>
              <PasswordInput value={pw.next2} onChange={(e) => setPw({ ...pw, next2: e.target.value })} autoComplete="new-password" />
              {pw.next2 && pw.next !== pw.next2 && <p className="mt-1.5 text-xs font-bold text-red-600">كلمتا السر غير متطابقتين</p>}
            </div>
            <button className="btn-primary" disabled={pwSaving}>{pwSaving ? 'جاري الحفظ...' : 'تغيير كلمة السر'}</button>
          </form>

          <div className="card space-y-3 p-6">
            <div>
              <h2 className="text-xl font-extrabold">التقييمات عني ({counted})</h2>
              <p className="text-xs text-ink-400">التقييمات بنوع «{NOT_COMPLETED}» بتنعرض بس ما بتدخل بالمتوسط.</p>
            </div>
            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-ink-50 p-8 text-center text-ink-500">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white text-accent-500 shadow-soft">
                  <LuStar size={26} strokeWidth={1.6} />
                </div>
                <p className="font-bold text-ink-700">ما في تقييمات بعد</p>
                <p className="text-sm">بعد ما تتم صفقة ويقيّمك الطرف الثاني رح تظهر هون.</p>
              </div>
            ) : reviews.map((r) => {
              const skipped = r.dealType === NOT_COMPLETED;
              return (
                <div key={r._id} className={`rounded-2xl bg-ink-50 p-4 ${skipped ? 'opacity-60' : ''}`}>
                  <div className="flex items-center justify-between"><b>{r.reviewerId?.name}</b><Stars value={r.rating} /></div>
                  {r.comment && <p className="mt-1 text-sm text-ink-700">{r.comment}</p>}
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-400">
                    {r.dealType} · {timeAgo(r.createdAt)}
                    {skipped && <span className="badge bg-ink-200 text-ink-600">ما بيدخل بالمتوسط</span>}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}