import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FiCheck, FiMail, FiArrowLeft, FiLock, FiShield, FiMapPin, FiUser, FiPhone } from 'react-icons/fi';
import { FaTelegramPlane } from 'react-icons/fa';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LogoMark from '../components/LogoMark';
import PasswordInput, { passwordProblem } from '../components/PasswordInput';
import { CITIES } from '../config/constants';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toLatin = (s = '') => s.replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d));
const phoneOk = (v) => { const d = toLatin(v).replace(/\D/g, ''); return d.length >= 8 && d.length <= 15; };

const BENEFITS = [
  ['دخول سريع وآمن', 'إيميلك أو رقمك مع كلمة سرك'],
  ['رقمك محمي', 'ما بينكشف إلا إذا وافقت أنت'],
  ['مجاني بالكامل', 'انشر وتواصل بدون أي عمولة']
];

const EASE = 'ease-[cubic-bezier(.77,0,.18,1)]'; // حركة قوية: بتبدأ بسرعة وبتهدى بالنهاية

/* مؤشر الخطوات */
function Steps({ step, items }) {
  return (
    <div className="mb-7 flex items-center gap-2">
      {items.map((label, i) => {
        const n = i + 1;
        const done = step > n;
        const active = step === n;
        return (
          <div key={label} className="flex flex-1 items-center gap-2">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold transition-all duration-300
              ${done ? 'bg-brand-600 text-white' : active ? 'bg-accent-500 text-white shadow-glow-warm' : 'bg-ink-100 text-ink-400'}`}>
              {done ? <FiCheck /> : n}
            </span>
            <span className={`text-sm font-bold transition-colors ${active || done ? 'text-ink-900' : 'text-ink-400'}`}>{label}</span>
            {i < items.length - 1 && (
              <span className="mx-1 h-1 flex-1 overflow-hidden rounded-full bg-ink-100">
                <span className={`block h-full rounded-full bg-brand-500 transition-all duration-500 ${done ? 'w-full' : 'w-0'}`} />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* خانات رمز التحقق: حقل حقيقي شفاف فوق 6 مربعات للعرض */
function OtpBoxes({ value, onChange }) {
  return (
    <div className="relative" dir="ltr">
      <div className="grid grid-cols-6 gap-2 sm:gap-3">
        {Array.from({ length: 6 }).map((_, i) => {
          const ch = value[i];
          const isActive = i === value.length && value.length < 6;
          return (
            <div key={i}
              className={`flex h-14 items-center justify-center rounded-xl border-2 bg-white text-2xl font-extrabold transition-all duration-200 sm:h-16
                ${ch ? 'animate-pop border-brand-500 bg-brand-50 text-brand-800' : isActive ? 'border-brand-400 ring-4 ring-brand-100' : 'border-ink-200 text-ink-300'}`}>
              {ch || (isActive ? <span className="h-6 w-0.5 animate-pulse bg-brand-500" /> : '')}
            </div>
          );
        })}
      </div>
      <input
        className="absolute inset-0 h-full w-full cursor-text opacity-0"
        inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus aria-label="رمز التحقق"
        value={value} onChange={onChange}
      />
    </div>
  );
}

/* بلوك بيانات التسجيل + كلمة السر */
function ProfileFields({ f, set, title }) {
  const mismatch = f.password2 && f.password !== f.password2;
  return (
    <div className="animate-fade-in space-y-3 rounded-2xl border border-brand-100 bg-brand-50 p-4">
      <p className="flex items-center gap-2 text-sm font-extrabold text-brand-900"><FiUser /> {title}</p>
      <input className="input" placeholder="الاسم *" maxLength={50} autoComplete="name" value={f.name} onChange={set('name')} />
      <select className="input" value={f.city} onChange={set('city')}>
        <option value="">المحافظة *</option>
        {Object.entries(CITIES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      <input className="input" placeholder="الحي (اختياري)" maxLength={50} value={f.district} onChange={set('district')} />
      <div>
        <div className="relative">
          <FiPhone className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input className="input pl-11 text-start" dir="ltr" inputMode="tel" autoComplete="tel"
            placeholder="رقم واتساب للتواصل * 09xxxxxxxx" value={f.contactPhone} onChange={set('contactPhone')} />
        </div>
        <p className="mt-1.5 text-xs text-ink-500">بيظهر للمشتري فقط بعد ما توافق على طلبو، وفيك تدخل فيه كمان بدل الإيميل.</p>
      </div>
      <PasswordInput meter value={f.password} onChange={set('password')} placeholder="كلمة السر *" autoComplete="new-password" />
      <PasswordInput value={f.password2} onChange={set('password2')} placeholder="أعد كتابة كلمة السر *" autoComplete="new-password" />
      {mismatch && <p className="text-xs font-bold text-red-600">كلمتا السر غير متطابقتين</p>}
    </div>
  );
}

export default function Auth() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  // الوضع بيتحدد من الرابط، فأي رابط (من الشريط العلوي أو من تحت) بيحرّك نفس الحركة
  const view = location.pathname === '/register' ? 'register' : 'login';
  const reg = view === 'register';

  const [methods, setMethods] = useState({ email: true, telegram: true });
  const [step, setStep] = useState(1);     // التسجيل بالإيميل: 1 الإيميل، 2 الرمز + البيانات
  const [forgot, setForgot] = useState(0); // استعادة كلمة السر: 0 مو مفعّلة، 1 الإيميل، 2 الرمز + كلمة جديدة
  const [f, setF] = useState({
    identifier: '', email: '', otp: '', name: '', city: '', district: '', contactPhone: '', password: '', password2: ''
  });
  const [devOtp, setDevOtp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [tg, setTg] = useState(null); // { token, link, phase: 'waiting' | 'new' }
  const [swapping, setSwapping] = useState(false);

  const finish = (token, u, msg) => {
    login(token, u);
    toast.success(msg || `أهلاً ${u.name} 👋`);
    navigate(from, { replace: true });
  };

  // عند التبديل بين دخول/تسجيل: نرجّع كل شي للبداية ونشغّل لمعة الانتقال
  const prevView = useRef(view);
  useEffect(() => {
    if (prevView.current === view) return undefined;
    prevView.current = view;
    setStep(1); setForgot(0); setTg(null); setDevOtp(null);
    setF((p) => ({ ...p, otp: '', password: '', password2: '' }));
    setSwapping(true);
    const t = setTimeout(() => setSwapping(false), 900);
    return () => clearTimeout(t);
  }, [view]);

  useEffect(() => {
    api.get('/auth/methods', { silent: true }).then(({ data }) => setMethods(data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // متابعة تأكيد تيليغرام كل ثانيتين
  useEffect(() => {
    if (!tg || tg.phase !== 'waiting') return undefined;
    let stop = false;
    let busy = false;
    const tick = async () => {
      if (busy || stop) return;
      busy = true;
      try {
        const { data } = await api.get(`/auth/telegram/status/${tg.token}`, { silent: true });
        if (stop) return;
        const d = data.data;
        if (d.status === 'ok') { stop = true; finish(d.token, d.user); }
        else if (d.status === 'new') {
          stop = true;
          setF((p) => ({ ...p, name: d.telegramName || p.name }));
          setTg((t) => ({ ...t, phase: 'new' }));
        }
      } catch (e) {
        if (stop) return;
        const s = e.response?.status;
        if (s === 410 || s === 403) { stop = true; toast.error(e.userMessage || 'انتهى طلب الدخول'); setTg(null); }
      } finally { busy = false; }
    };
    const id = setInterval(tick, 2000);
    return () => { stop = true; clearInterval(id); };
  }, [tg?.token, tg?.phase]); // eslint-disable-line

  if (user) return <Navigate to={from} replace />;

  const set = (k) => (e) => { const v = e.target.value; setF((p) => ({ ...p, [k]: v })); };
  const onOtp = (e) => { const v = toLatin(e.target.value).replace(/\D/g, '').slice(0, 6); setF((p) => ({ ...p, otp: v })); };

  const profileProblem = () => {
    if (!f.name.trim() || !f.city) return 'الاسم والمحافظة مطلوبان';
    if (!phoneOk(f.contactPhone)) return 'رقم الهاتف غير صحيح';
    const pw = passwordProblem(f.password);
    if (pw) return pw;
    if (f.password !== f.password2) return 'كلمتا السر غير متطابقتين';
    return null;
  };

  /* ---------- الدخول بكلمة السر ---------- */
  const submitLogin = async (e) => {
    e.preventDefault();
    const identifier = toLatin(f.identifier).trim();
    if (!identifier || !f.password) return toast.error('اكتب إيميلك أو رقمك وكلمة السر');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier, password: f.password });
      finish(data.data.token, data.data.user);
    } catch { /* toast من الـ interceptor */ }
    finally { setLoading(false); }
  };

  /* ---------- تيليغرام ---------- */
  const startTelegram = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/telegram/start');
      setTg({ ...data.data, phase: 'waiting' });
      window.open(data.data.link, '_blank', 'noopener');
    } catch { /* toast */ }
    finally { setLoading(false); }
  };

  const completeTelegram = async (e) => {
    e.preventDefault();
    const problem = profileProblem();
    if (problem) return toast.error(problem);
    setLoading(true);
    try {
      const { data } = await api.post('/auth/telegram/complete', {
        token: tg.token, name: f.name.trim(), city: f.city, district: f.district.trim() || undefined,
        contactPhone: toLatin(f.contactPhone).trim(), password: f.password
      });
      finish(data.data.token, data.data.user);
    } catch { /* toast */ }
    finally { setLoading(false); }
  };

  /* ---------- التسجيل بالإيميل ---------- */
  const sendRegisterOtp = async (e) => {
    e?.preventDefault();
    if (!EMAIL_RE.test(f.email.trim())) return toast.error('اكتب إيميل صحيح');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/send-otp', { email: f.email.trim() });
      setDevOtp(data.data.otp || null);
      setStep(2);
      setCooldown(30);
      toast.success('تم إرسال الرمز إلى إيميلك');
    } catch { /* toast */ }
    finally { setLoading(false); }
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    if (f.otp.length !== 6) return toast.error('اكتب الرمز المكوّن من 6 أرقام');
    const problem = profileProblem();
    if (problem) return toast.error(problem);
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', {
        email: f.email.trim(), otp: f.otp, name: f.name.trim(), city: f.city,
        district: f.district.trim() || undefined, contactPhone: toLatin(f.contactPhone).trim(), password: f.password
      });
      finish(data.data.token, data.data.user);
    } catch { /* toast */ }
    finally { setLoading(false); }
  };

  /* ---------- نسيت كلمة السر ---------- */
  const startForgot = () => {
    setF((p) => ({ ...p, email: EMAIL_RE.test(p.identifier.trim()) ? p.identifier.trim() : p.email, otp: '', password: '', password2: '' }));
    setDevOtp(null);
    setForgot(1);
  };
  const backToLogin = () => { setForgot(0); setDevOtp(null); setF((p) => ({ ...p, otp: '', password: '', password2: '' })); };

  const sendReset = async (e) => {
    e?.preventDefault();
    if (!EMAIL_RE.test(f.email.trim())) return toast.error('اكتب إيميل صحيح');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: f.email.trim() });
      setDevOtp(data.data?.otp || null);
      setForgot(2);
      setCooldown(30);
      toast.success('إذا الإيميل مسجّل، رح يوصلك الرمز');
    } catch { /* toast */ }
    finally { setLoading(false); }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    if (f.otp.length !== 6) return toast.error('اكتب الرمز المكوّن من 6 أرقام');
    const pw = passwordProblem(f.password);
    if (pw) return toast.error(pw);
    if (f.password !== f.password2) return toast.error('كلمتا السر غير متطابقتين');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { email: f.email.trim(), otp: f.otp, password: f.password });
      finish(data.data.token, data.data.user, 'تم تغيير كلمة السر ✅');
    } catch { /* toast */ }
    finally { setLoading(false); }
  };

  /* ---------- أجزاء مشتركة ---------- */
  const tgPhase = tg?.phase;
  const forgotView = !reg && !tg && forgot > 0;
  const title = forgotView ? 'استعادة كلمة السر' : reg ? 'إنشاء حساب جديد' : 'تسجيل الدخول';
  const subtitle = forgotView
    ? 'بنبعتلك رمز على إيميلك لتعيّن كلمة سر جديدة'
    : reg ? 'تيليغرام أو إيميل، وبعدها بتعيّن كلمة سر' : 'بإيميلك أو رقمك مع كلمة السر';

  const telegramBlock = methods.telegram && (
    <>
      <button type="button" onClick={startTelegram} disabled={loading}
        className="btn w-full bg-gradient-to-b from-[#2AABEE] to-[#229ED9] py-3.5 text-lg text-white shadow-[0_8px_22px_-8px_rgba(34,158,217,.65)] hover:-translate-y-0.5 hover:brightness-110">
        <FaTelegramPlane size={22} /> {loading ? 'لحظة...' : reg ? 'التسجيل عبر تيليغرام' : 'الدخول عبر تيليغرام'}
      </button>
      <p className="-mt-1 text-center text-xs text-ink-400">
        {reg ? 'بضغطة وحدة، وبعدها بتعيّن كلمة سر' : 'دخول سريع للي سجّل عبر تيليغرام'}
      </p>
    </>
  );

  const divider = (label) => (
    <div className="flex items-center gap-3 text-sm font-bold text-ink-400">
      <span className="h-px flex-1 bg-ink-200" /> {label} <span className="h-px flex-1 bg-ink-200" />
    </div>
  );

  const resendButton = (onClick) => (
    <button type="button" onClick={onClick} disabled={cooldown > 0 || loading}
      className="w-full rounded-xl py-2 text-sm font-bold text-ink-500 transition hover:bg-ink-50 hover:text-ink-800 disabled:opacity-60">
      {cooldown > 0 ? (
        <span className="inline-flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-100 text-xs">{cooldown}</span>
          إعادة الإرسال بعد ثواني
        </span>
      ) : 'إعادة إرسال الرمز'}
    </button>
  );

  const devOtpButton = devOtp && (
    <button type="button" onClick={() => setF((p) => ({ ...p, otp: devOtp }))}
      className="w-full rounded-xl bg-accent-50 py-2.5 text-sm font-bold text-accent-700 ring-1 ring-accent-200 transition hover:bg-accent-100">
      وضع التطوير: الرمز {devOtp} (اضغط للتعبئة)
    </button>
  );

  return (
    <div className="overflow-x-hidden">
      {/* حركة اللمعة */}
      <style>{`
        @keyframes authSweep { 0% { transform: translateX(130%) skewX(-18deg); opacity: 0; }
          15% { opacity: 1; } 100% { transform: translateX(-130%) skewX(-18deg); opacity: 0; } }
      `}</style>

      <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
        {/* اللوحة المميزة: بتنزلق للجهة التانية بالتسجيل */}
        <aside
          className={`pattern-light relative z-10 flex flex-col justify-center overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 px-6 py-10 text-white
            transition-transform duration-[800ms] ${EASE} lg:px-14 lg:py-16
            ${reg ? 'lg:-translate-x-full' : 'lg:translate-x-0'} ${swapping ? 'lg:shadow-lift' : ''}`}
        >
          <div className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 rounded-full bg-accent-400/25 blur-3xl" />
          <div className="pointer-events-none absolute -end-20 -top-20 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl" />

          {swapping && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="absolute inset-y-0 start-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                style={{ animation: 'authSweep .85s ease-in-out both' }} />
            </div>
          )}

          <div className="relative max-w-md" key={view}>
            <span className="mb-5 inline-flex animate-slide-up items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-bold backdrop-blur">
              <FiShield /> تعامل آمن ومباشر
            </span>
            <h2 className="mb-3 animate-slide-up text-3xl font-extrabold leading-snug lg:text-4xl" style={{ animationDelay: '80ms' }}>
              {reg ? 'انضم لسوق سوريا' : 'أهلاً برجعتك'}
            </h2>
            <p className="mb-6 animate-slide-up text-brand-100 lg:mb-8" style={{ animationDelay: '150ms' }}>
              {reg ? 'ثواني وبتصير جزء من أكبر سوق بين المحافظات.' : 'أسرع طريقة تبيع وتشتري بكل المحافظات، مباشرة وبدون وسيط.'}
            </p>

            <ul className="hidden space-y-4 lg:block">
              {BENEFITS.map(([t, d], i) => (
                <li key={t} className="flex animate-slide-up items-start gap-3" style={{ animationDelay: `${230 + i * 90}ms` }}>
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-accent-400 to-accent-600 text-white shadow-glow-warm"><FiCheck /></span>
                  <span><b className="block text-lg">{t}</b><span className="text-brand-100">{d}</span></span>
                </li>
              ))}
            </ul>

            <div aria-hidden="true" className="relative mt-10 hidden h-36 lg:block">
              <div className="absolute start-0 top-0 w-64 animate-float rounded-2xl bg-white p-3 text-ink-900 shadow-lift [--r:-3deg]">
                <div className="flex gap-3">
                  <div className="pattern-dark flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-3xl">📱</div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 text-sm font-extrabold text-brand-700">3,500,000 ل.س</div>
                    <div className="mb-1.5 truncate text-sm font-bold">آيفون 13 برو ماكس</div>
                    <div className="flex items-center gap-1 text-xs text-ink-500"><FiMapPin size={11} /> حمص</div>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-extrabold text-brand-800">
                  <span className="flex items-center gap-1.5"><FiLock size={12} /> رقم البائع محمي</span>
                  <span>اطلب التواصل</span>
                </div>
              </div>
              <div className="absolute end-4 top-14 animate-float rounded-full bg-accent-500 px-4 py-2 text-sm font-extrabold shadow-glow-warm [--r:4deg]" style={{ animationDelay: '1.5s' }}>
                ✅ وافق البائع
              </div>
            </div>
          </div>
        </aside>

        {/* الفورم: بينزلق عكس اللوحة */}
        <div
          className={`relative flex items-center justify-center bg-white px-4 py-10 transition-transform duration-[800ms] ${EASE} lg:px-12
            ${reg ? 'lg:translate-x-full' : 'lg:translate-x-0'}`}
        >
          <div className="pattern-dark pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(circle_at_top_left,black,transparent_60%)]" />

          <div className="relative w-full max-w-md" key={view}>
            <div className="animate-slide-up">
              <div className="mb-6 flex items-center gap-3">
                <LogoMark size="md" />
                <div>
                  <h1 className="text-2xl font-extrabold text-ink-900">{title}</h1>
                  <p className="text-sm text-ink-500">{subtitle}</p>
                </div>
              </div>

              {/* ===== تيليغرام: بانتظار التأكيد ===== */}
              {tgPhase === 'waiting' && (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-sky-50 p-5 text-center ring-1 ring-sky-200">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#229ED9] text-white">
                      <FaTelegramPlane size={26} />
                    </div>
                    <p className="font-extrabold text-ink-900">بانتظار تأكيدك من تيليغرام</p>
                    <div className="mx-auto mt-3 h-6 w-6 animate-spin rounded-full border-2 border-sky-200 border-t-[#229ED9]" />
                  </div>
                  <ol className="space-y-2.5 text-sm font-bold text-ink-700">
                    {['افتح البوت (اضغط الزر تحت)', 'اضغط Start', 'اضغط «✅ تأكيد الدخول»'].map((t, i) => (
                      <li key={t} className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-100 text-xs">{i + 1}</span>{t}
                      </li>
                    ))}
                  </ol>
                  <a href={tg.link} target="_blank" rel="noopener noreferrer"
                    className="btn w-full bg-gradient-to-b from-[#2AABEE] to-[#229ED9] py-3.5 text-lg text-white">
                    <FaTelegramPlane size={20} /> افتح تيليغرام
                  </a>
                  <button type="button" onClick={() => setTg(null)} className="w-full text-sm font-bold text-ink-500 hover:text-ink-800">إلغاء</button>
                </div>
              )}

              {/* ===== تيليغرام: حساب جديد (بيانات + كلمة سر) ===== */}
              {tgPhase === 'new' && (
                <form onSubmit={completeTelegram} className="space-y-4">
                  <p className="rounded-xl bg-brand-50 p-3 text-center text-sm font-bold text-brand-800">✅ تم تأكيد تيليغرام، باقي خطوة وحدة</p>
                  <ProfileFields f={f} set={set} title="أكمل بياناتك وعيّن كلمة سر:" />
                  <button className="btn-accent w-full py-3.5 text-lg" disabled={loading}>{loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}</button>
                  <button type="button" onClick={() => setTg(null)} className="w-full text-sm font-bold text-ink-500 hover:text-ink-800">رجوع</button>
                </form>
              )}

              {/* ===== الدخول: إيميل أو رقم + كلمة السر ===== */}
              {!tg && !reg && forgot === 0 && (
                <div className="space-y-4">
                  <form onSubmit={submitLogin} className="space-y-4">
                    <div>
                      <label className="label">الإيميل أو رقم الهاتف</label>
                      <div className="relative">
                        <FiUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={20} />
                        <input className="input pl-12 text-start" dir="ltr" autoComplete="username" autoFocus
                          placeholder="name@gmail.com أو 09xxxxxxxx" value={f.identifier} onChange={set('identifier')} />
                      </div>
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="label !mb-0">كلمة السر</label>
                        <button type="button" onClick={startForgot} className="text-sm font-bold text-brand-700 hover:underline">نسيت كلمة السر؟</button>
                      </div>
                      <PasswordInput value={f.password} onChange={set('password')} autoComplete="current-password" />
                    </div>
                    <button className="btn-primary w-full py-3.5 text-lg" disabled={loading}>
                      {loading ? 'جاري الدخول...' : <>دخول <FiArrowLeft /></>}
                    </button>
                  </form>
                  {methods.telegram && divider('أو')}
                  {telegramBlock}
                </div>
              )}

              {/* ===== نسيت كلمة السر ===== */}
              {forgotView && forgot === 1 && (
                <form onSubmit={sendReset} className="space-y-4">
                  <div>
                    <label className="label">إيميل حسابك</label>
                    <div className="relative">
                      <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={20} />
                      <input className="input pl-12 text-start" dir="ltr" type="email" inputMode="email" autoComplete="email" autoFocus
                        placeholder="name@gmail.com" value={f.email} onChange={set('email')} />
                    </div>
                  </div>
                  <p className="rounded-xl bg-ink-50 p-3 text-xs leading-relaxed text-ink-500">
                    سجّلت عبر تيليغرام وما عندك إيميل؟ ارجع وادخل بزر تيليغرام، وبتقدر تعيّن كلمة سر من «ملفي الشخصي».
                  </p>
                  <button className="btn-primary w-full py-3.5 text-lg" disabled={loading}>
                    {loading ? 'جاري الإرسال...' : <>أرسل رمز التحقق <FiArrowLeft /></>}
                  </button>
                  <button type="button" onClick={backToLogin} className="w-full text-sm font-bold text-ink-500 hover:text-ink-800">رجوع لتسجيل الدخول</button>
                </form>
              )}

              {forgotView && forgot === 2 && (
                <>
                  <Steps step={2} items={['الإيميل', 'كلمة سر جديدة']} />
                  <form onSubmit={submitReset} className="space-y-5">
                    <p className="rounded-xl bg-ink-50 p-3 text-center text-sm text-ink-600">
                      أرسلنا رمزاً إلى <b dir="ltr">{f.email}</b>{' '}
                      <button type="button" onClick={() => { setForgot(1); setF((p) => ({ ...p, otp: '' })); }} className="font-bold text-brand-700 underline">تغيير</button>
<span className="mt-2 block rounded-lg bg-amber-50 px-3 py-2.5 text-sm font-extrabold leading-relaxed text-ink-900 ring-1 ring-amber-300">                        ⚠️ الرمز غالباً بيوصل لمجلد «الرسائل غير المرغوبة (Spam)». دوّر فيه إذا ما شفتو بالوارد.
                      </span>
                    </p>
                    {devOtpButton}
                    <OtpBoxes value={f.otp} onChange={onOtp} />
                    <PasswordInput meter value={f.password} onChange={set('password')} placeholder="كلمة السر الجديدة" autoComplete="new-password" />
                    <PasswordInput value={f.password2} onChange={set('password2')} placeholder="أعد كتابة كلمة السر" autoComplete="new-password" />
                    {f.password2 && f.password !== f.password2 && <p className="-mt-3 text-xs font-bold text-red-600">كلمتا السر غير متطابقتين</p>}
                    <button className="btn-accent w-full py-3.5 text-lg" disabled={loading || f.otp.length !== 6}>
                      {loading ? 'جاري الحفظ...' : 'تغيير كلمة السر'}
                    </button>
                    {resendButton(sendReset)}
                    <button type="button" onClick={backToLogin} className="w-full text-sm font-bold text-ink-500 hover:text-ink-800">رجوع لتسجيل الدخول</button>
                  </form>
                </>
              )}

              {/* ===== التسجيل: الخطوة 1 (تيليغرام أو إيميل) ===== */}
              {!tg && reg && step === 1 && (
                <div className="space-y-4">
                  {telegramBlock}
                  {methods.telegram && methods.email && divider('أو بالإيميل')}
                  {methods.email && (
                    <form onSubmit={sendRegisterOtp} className="space-y-4">
                      <div>
                        <label className="label">البريد الإلكتروني</label>
                        <div className="relative">
                          <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={20} />
                          <input className="input pl-12 text-start" dir="ltr" type="email" inputMode="email" autoComplete="email"
                            placeholder="name@gmail.com" value={f.email} onChange={set('email')} />
                        </div>
                      </div>
                      <button className="btn-primary w-full py-3.5 text-lg" disabled={loading}>
                        {loading ? 'جاري الإرسال...' : <>أرسل رمز التحقق <FiArrowLeft /></>}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* ===== التسجيل: الخطوة 2 (الرمز + البيانات + كلمة السر) ===== */}
              {!tg && reg && step === 2 && (
                <>
                  <Steps step={2} items={['الإيميل', 'الرمز وبياناتك']} />
                  <form onSubmit={submitRegister} className="space-y-5">
                    <p className="rounded-xl bg-ink-50 p-3 text-center text-sm text-ink-600">
                      أرسلنا رمزاً إلى <b dir="ltr">{f.email}</b>{' '}
                      <button type="button" onClick={() => { setStep(1); setF((p) => ({ ...p, otp: '' })); }} className="font-bold text-brand-700 underline">تغيير</button>
                      <span className="mt-2 block rounded-lg bg-brand-800 px-3 py-2.5 text-sm font-bold leading-relaxed text-white">
                        ⚠️ الرمز غالباً بيوصل لمجلد «الرسائل غير المرغوبة (Spam)». دوّر فيه إذا ما شفتو بالوارد.
                      </span>
                      </p>
                    {devOtpButton}
                    <OtpBoxes value={f.otp} onChange={onOtp} />
                    <ProfileFields f={f} set={set} title="أكمل بياناتك وعيّن كلمة سر:" />
                    <button className="btn-accent w-full py-3.5 text-lg" disabled={loading || f.otp.length !== 6}>
                      {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
                    </button>
                    {resendButton(sendRegisterOtp)}
                  </form>
                </>
              )}

              <p className="mt-6 flex items-center justify-center gap-2 text-xs text-ink-400">
                <FiLock size={12} /> بياناتك محمية، ورقمك ما بينكشف لحدا بدون موافقتك
              </p>
              <p className="mt-3 text-center text-xs leading-relaxed text-ink-400">
                بالمتابعة أنت بتوافق على <Link to="/terms" className="font-bold text-brand-700 hover:underline">شروط الاستخدام</Link> و<Link to="/privacy" className="font-bold text-brand-700 hover:underline">سياسة الخصوصية</Link>
              </p>

              {!forgotView && (
                <p className="mt-6 text-center text-sm text-ink-600">
                  {reg
                    ? <>عندك حساب؟ <Link to="/login" state={location.state} className="font-extrabold text-brand-700 hover:underline">سجّل دخولك</Link></>
                    : <>جديد هون؟ <Link to="/register" state={location.state} className="font-extrabold text-brand-700 hover:underline">أنشئ حساباً</Link></>}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}