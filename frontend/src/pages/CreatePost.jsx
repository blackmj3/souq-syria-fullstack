import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUploadCloud, FiX, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { compressImage } from '../utils/compressImage';
import { CITIES, CATEGORIES, SUBCATEGORIES } from '../config/constants';

const MAX_IMAGES = 5;
const MAX_INPUT_MB = 20; // قبل الضغط
const MAX_FINAL_MB = 5;  // بعد الضغط (حد السيرفر)

const Section = ({ n, title, children }) => (
  <div className="card p-6">
    <h2 className="mb-5 flex items-center gap-3 text-lg font-extrabold">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm text-white">{n}</span>{title}
    </h2>
    {children}
  </div>
);

export default function CreatePost() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [images, setImages] = useState([]);
  const [f, setF] = useState({ title: '', description: '', price: '', category: '', subcategory: '', city: user?.city || '', district: user?.district || '' });

  const previews = useMemo(() => images.map((file) => URL.createObjectURL(file)), [images]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setCategory = (e) => setF({ ...f, category: e.target.value, subcategory: '' });

  const addImages = async (e) => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    const valid = files.filter((file) => {
      if (!/^image\/(jpe?g|png|webp)$/.test(file.type)) { toast.error(`${file.name}: الصيغة غير مدعومة`); return false; }
      if (file.size > MAX_INPUT_MB * 1024 * 1024) { toast.error(`${file.name}: أكبر من ${MAX_INPUT_MB}MB`); return false; }
      return true;
    });
    if (images.length + valid.length > MAX_IMAGES) { toast.error(`الحد الأقصى ${MAX_IMAGES} صور`); return; }
    if (!valid.length) return;

    setCompressing(true);
    const done = [];
    for (const file of valid) {
      const small = await compressImage(file);
      if (small.size > MAX_FINAL_MB * 1024 * 1024) { toast.error(`${file.name}: ما قدرنا نصغّرها كفاية`); continue; }
      done.push(small);
    }
    setCompressing(false);
    setImages((prev) => [...prev, ...done]);
  };

  const checklist = [
    ['عنوان واضح', f.title.trim().length >= 5],
    ['السعر', f.price !== ''],
    ['التصنيف', !!f.category],
    ['المحافظة', !!f.city],
    ['صورة واحدة على الأقل', images.length > 0],
    ['وصف مفصّل', f.description.trim().length >= 20]
  ];
  const done = checklist.filter(([, ok]) => ok).length;

  const submit = async (e) => {
    e.preventDefault();
    if (compressing) return toast('استنى لحظة، عم نجهّز الصور');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => v !== '' && fd.append(k, v));
      images.forEach((file) => fd.append('images', file));
      await api.post('/posts', fd);
      toast.success('تم نشر إعلانك 🎉');
      navigate('/my-posts');
    } catch {} finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-1 text-3xl font-extrabold">انشر إعلاناً جديداً</h1>
      <p className="mb-8 text-ink-500">كل ما كان إعلانك أوضح، كل ما وصلك مشترين أسرع</p>

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Section n="١" title="الصور">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {previews.map((src, i) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-ink-100">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  {i === 0 && <span className="absolute bottom-1 start-1 rounded bg-brand-600 px-1.5 text-[11px] font-bold text-white">الغلاف</span>}
                  <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))}
                    className="absolute end-1 top-1 rounded-full bg-red-500 p-1 text-white"><FiX size={14} /></button>
                </div>
              ))}
              {compressing && (
                <div className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl bg-ink-50 text-xs font-bold text-ink-500">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
                  عم نجهّز الصور
                </div>
              )}
              {images.length < MAX_IMAGES && !compressing && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 text-brand-700 transition hover:bg-brand-100">
                  <FiUploadCloud size={26} /><span className="text-xs font-extrabold">إضافة صور</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={addImages} />
                </label>
              )}
            </div>
            <p className="mt-3 text-xs text-ink-500">حتى {MAX_IMAGES} صور، بنصغّرها تلقائياً لتنرفع بسرعة وتوفّر عليك النت. الأولى هي الغلاف.</p>
          </Section>

          <Section n="٢" title="التفاصيل">
            <div className="space-y-4">
              <div>
                <label className="label">عنوان الإعلان *</label>
                <input className="input" required maxLength={100} placeholder="مثال: آيفون 13 برو ماكس بحالة ممتازة" value={f.title} onChange={set('title')} />
              </div>
              <div>
                <label className="label">الوصف</label>
                <textarea className="input h-32 resize-none" maxLength={1000} placeholder="الحالة، المواصفات، سبب البيع..." value={f.description} onChange={set('description')} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label">التصنيف *</label>
                  <select className="input" required value={f.category} onChange={setCategory}>
                    <option value="">اختر التصنيف</option>
                    {Object.entries(CATEGORIES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                  </select>
                </div>
                {SUBCATEGORIES[f.category] && (
                  <div>
                    <label className="label">النوع</label>
                    <select className="input" value={f.subcategory} onChange={set('subcategory')}>
                      <option value="">اختر</option>
                      {Object.entries(SUBCATEGORIES[f.category]).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </Section>

          <Section n="٣" title="السعر والموقع">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="label">السعر (ل.س) *</label>
                <input type="number" min="0" required className="input" placeholder="0 = مجاناً" value={f.price} onChange={set('price')} />
              </div>
              <div>
                <label className="label">المحافظة *</label>
                <select className="input" required value={f.city} onChange={set('city')}>
                  <option value="">اختر</option>
                  {Object.entries(CITIES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                </select>
              </div>
              <div>
                <label className="label">الحي (اختياري)</label>
                <input className="input" maxLength={50} placeholder="المزة، الحمراء..." value={f.district} onChange={set('district')} />
              </div>
            </div>
          </Section>

          <button className="btn-accent w-full py-4 text-lg lg:hidden" disabled={loading || compressing}>{loading ? 'جاري النشر...' : 'نشر الإعلان'}</button>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="card space-y-4 p-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-extrabold">
                <span>جودة الإعلان</span><span className="text-brand-700">{done}/{checklist.length}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-ink-100">
                <div className="h-full rounded-full bg-gradient-to-l from-brand-500 to-accent-400 transition-all duration-500" style={{ width: `${(done / checklist.length) * 100}%` }} />
              </div>
            </div>
            <ul className="space-y-2.5">
              {checklist.map(([label, ok]) => (
                <li key={label} className={`flex items-center gap-2.5 text-sm font-bold ${ok ? 'text-brand-700' : 'text-ink-400'}`}>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full ${ok ? 'bg-brand-600 text-white' : 'bg-ink-100'}`}>{ok && <FiCheck size={12} />}</span>
                  {label}
                </li>
              ))}
            </ul>
            <button className="btn-accent hidden w-full py-3.5 lg:flex" disabled={loading || compressing}>{loading ? 'جاري النشر ورفع الصور...' : 'نشر الإعلان'}</button>
          </div>
          <div className="mt-4 rounded-2xl bg-accent-50 p-4 text-sm leading-relaxed text-accent-900">
            <b>💡 نصيحة:</b> صور من عدة زوايا بإضاءة جيدة، وسعر واقعي، بيضاعفوا فرص التواصل.
          </div>
        </aside>
      </form>
    </div>
  );
}