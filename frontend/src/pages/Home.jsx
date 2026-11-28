import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiMapPin, FiArrowLeft, FiShield, FiMessageCircle, FiCheckCircle } from 'react-icons/fi';
import { LuSmartphone, LuSofa, LuCar, LuSprout } from 'react-icons/lu';
import api from '../services/api';
import PostCard from '../components/PostCard';
import Reveal from '../components/Reveal';
import CategoryIcon from '../components/CategoryIcon';
import { GridSkeleton } from '../components/Skeletons';
import { CITIES, CATEGORIES } from '../config/constants';

const POPULAR = ['ايفون', 'كنب', 'سيارة', 'لابتوب', 'براد', 'شقة'];

const STEPS = [
  [FiSearch, 'انشر أو تصفّح', 'صوّر بضاعتك وانشرها مجاناً، أو فلتر حسب المحافظة وابحث عن حاجتك.'],
  [FiMessageCircle, 'اطلب التواصل', 'المشتري يرسل طلباً، والبائع بيوافق بنفسه قبل ما ينكشف أي رقم.'],
  [FiCheckCircle, 'اتفقوا بينكم', 'بعد الموافقة بيظهر رقم الطرفين، وبتتفقوا على الدفع والشحن مباشرة.']
];

const TIPS = [
  ['لا تدفع مقدّماً', 'تأكد من المنتج واستلمه قبل أي دفعة لشخص ما بتعرفه.'],
  ['راجع التقييمات', 'شوف تقييم البائع وعلامة التوثيق قبل ما تتفق معه.'],
  ['بلّغ عن أي مخالفة', 'زر الإبلاغ بكل إعلان، وبنراجع كل بلاغ.']
];

// بطاقات الهيرو العائمة (أيقونات بدل الإيموجي)
const FLOATING = [
  { name: 'phone', Icon: LuSmartphone, c: 'from-brand-100 to-brand-200', tone: 'text-brand-700', cls: 'start-4 top-2 [--r:-6deg]', d: '0s' },
  { name: 'sofa', Icon: LuSofa, c: 'from-accent-100 to-accent-200', tone: 'text-accent-700', cls: 'end-2 top-28 [--r:5deg]', d: '1.2s' },
  { name: 'car', Icon: LuCar, c: 'from-sky-100 to-sky-200', tone: 'text-sky-700', cls: 'start-14 bottom-0 [--r:-2deg]', d: '2.4s' }
];

/* تأخير تتابع العناصر بالهيرو */
const d = (ms) => ({ animationDelay: `${ms}ms` });

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/posts?limit=8', { silent: true })
      .then(({ data }) => setPosts(data.data.posts))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (search.trim()) p.set('search', search.trim());
    if (city) p.set('city', city);
    navigate(`/posts?${p}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="pattern-light relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600">
        <div className="pointer-events-none absolute -top-24 start-1/3 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-24 pt-12 lg:grid-cols-[1.15fr_.85fr] lg:pb-28 lg:pt-20">
          <div className="text-white">
            <span className="badge mb-5 animate-slide-up bg-white/15 px-4 py-1.5 text-sm text-brand-50 backdrop-blur" style={d(0)}>
              <FiMapPin className="me-1.5" /> من حلب لدرعا، ومن اللاذقية للحسكة
            </span>
            <h1 className="mb-4 animate-slide-up text-4xl font-extrabold leading-[1.25] md:text-6xl" style={d(90)}>
              بيع واشتري بكل سوريا،<br /><span className="text-accent-300">بدون وسيط وبدون عمولة</span>
            </h1>
            <p className="mb-8 max-w-xl animate-slide-up text-lg text-brand-100" style={d(180)}>
              صوّر بضاعتك وانشرها، أو ابحث بمحافظتك أو بأي محافظة تانية وتواصل مباشرة مع صاحب الإعلان.
            </p>

            <form onSubmit={onSearch} className="flex max-w-2xl animate-slide-up flex-col gap-2 rounded-2xl bg-white p-2 shadow-lift md:flex-row" style={d(270)}>
              <div className="relative flex-1">
                <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-ink-400" size={20} />
                <input className="w-full rounded-xl bg-ink-50 py-3.5 pe-4 ps-10 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-300"
                  placeholder="عن شو بتبحث؟ ايفون، كنب، سيارة..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="relative md:w-44">
                <FiMapPin className="absolute start-3 top-1/2 -translate-y-1/2 text-ink-400" size={20} />
                <select className="w-full cursor-pointer appearance-none rounded-xl bg-ink-50 py-3.5 pe-4 ps-10 text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-300"
                  value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="">كل المحافظات</option>
                  {Object.entries(CITIES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                </select>
              </div>
              <button className="btn-accent md:px-8">بحث</button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="animate-fade-in text-sm text-brand-200" style={d(380)}>الأكثر بحثاً:</span>
              {POPULAR.map((w, i) => (
                <Link key={w} to={`/posts?search=${encodeURIComponent(w)}`} style={d(420 + i * 55)}
                  className="animate-slide-up rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25">{w}</Link>
              ))}
            </div>
          </div>

          {/* بطاقات عائمة تملأ الجهة الثانية على الشاشات الكبيرة */}
          <div className="relative hidden h-[420px] lg:block" aria-hidden="true">
            {FLOATING.map(({ name, Icon, c, tone, cls, d: delay }) => (
              <div key={name} style={{ animationDelay: delay }}
                className={`absolute w-60 animate-float rounded-2xl bg-white p-3 shadow-lift ${cls}`}>
                <div className={`relative mb-3 flex h-32 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${c}`}>
                  <span className="absolute -end-6 -top-6 h-24 w-24 rounded-full bg-white/40" />
                  <span className="absolute -bottom-8 start-2 h-20 w-20 rounded-full bg-white/30" />
                  <Icon size={58} strokeWidth={1.4} className={`relative ${tone}`} />
                </div>
                <div className="mb-2 h-3.5 w-24 rounded bg-brand-200" />
                <div className="mb-3 h-3 w-36 rounded bg-ink-100" />
                <div className="flex items-center gap-2"><span className="h-6 w-6 rounded-full bg-ink-200" /><span className="h-2.5 w-20 rounded bg-ink-100" /></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* التصنيفات - z-10 حتى تظهر فوق الهيرو */}
      <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-4">
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-3 pt-2 lg:mx-0 lg:grid lg:grid-cols-9 lg:overflow-visible lg:px-0">
          {Object.entries(CATEGORIES).map(([k, n], i) => (
            // ظهور بالشفافية فقط (بدون حركة عمودية) لأنو الحاوية قابلة للتمرير الأفقي
            <div key={k} className="w-28 shrink-0 animate-fade-in lg:w-auto" style={d(300 + i * 60)}>
              <Link to={`/posts?category=${k}`}
                className="card group flex h-full flex-col items-center gap-2 p-4 text-center hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift">
                <CategoryIcon k={k} size={24} tile />
                <span className="text-sm font-extrabold text-ink-800">{n}</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* أحدث الإعلانات */}
      <section className="mx-auto max-w-7xl px-4 pt-14">
        <Reveal>
          <div className="mb-7 flex items-end justify-between">
            <div>
              <h2 className="section-title">أحدث الإعلانات</h2>
              <p className="mt-1 text-ink-500">إعلانات جديدة من كل المحافظات</p>
            </div>
            <Link to="/posts" className="flex items-center gap-2 font-bold text-brand-700 hover:underline">عرض الكل <FiArrowLeft /></Link>
          </div>
        </Reveal>

        {loading ? <GridSkeleton /> : posts.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((p, i) => (
              <Reveal key={p._id} delay={(i % 4) * 90} className="h-full">
                <PostCard post={p} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="pattern-dark rounded-3xl border border-dashed border-brand-200 bg-white p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <LuSprout size={32} strokeWidth={1.6} />
            </div>
            <p className="mb-4 text-lg font-extrabold text-ink-800">ما في إعلانات لسا، كون أول من ينشر!</p>
            <Link to="/create-post" className="btn-accent">انشر إعلانك</Link>
          </div>
        )}
      </section>

      {/* حسب المحافظة */}
      <section className="mx-auto max-w-7xl px-4 pt-14">
        <Reveal><h2 className="section-title mb-5">تصفح حسب المحافظة</h2></Reveal>
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(CITIES).map(([k, n], i) => (
            <Reveal key={k} delay={Math.min(i, 12) * 45}>
              <Link to={`/posts?city=${k}`} className="chip py-2.5 text-base"><FiMapPin className="text-brand-600" /> {n}</Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* كيف يشتغل */}
      <section className="mx-auto max-w-7xl px-4 pt-16">
        <Reveal><h2 className="section-title mb-8 text-center">كيف بيشتغل سوق سوريا؟</h2></Reveal>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map(([Icon, title, desc], i) => (
            <Reveal key={title} delay={i * 130} className="h-full">
              <div className="card relative h-full p-6">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon size={24} />
                </span>
                <span className="absolute end-6 top-6 text-4xl font-black text-ink-100">0{i + 1}</span>
                <h3 className="mb-2 text-xl font-extrabold text-ink-900">{title}</h3>
                <p className="text-ink-600">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* نصائح الأمان */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <Reveal>
          <div className="rounded-3xl bg-brand-900 p-8 text-white md:p-12">
            <div className="mb-8 flex items-center gap-3">
              <FiShield className="text-accent-400" size={32} />
              <h2 className="text-2xl font-extrabold md:text-3xl">نصائح لتجربة بيع وشراء آمنة</h2>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {TIPS.map(([title, desc]) => (
                <div key={title} className="rounded-2xl bg-white/10 p-5 backdrop-blur">
                  <h3 className="mb-2 text-lg font-extrabold text-accent-300">{title}</h3>
                  <p className="text-sm leading-relaxed text-brand-100">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}