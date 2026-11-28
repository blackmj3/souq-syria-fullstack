import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiClock, FiImage, FiCheckCircle, FiCamera, FiArrowLeft } from 'react-icons/fi';
import { timeAgo, formatPrice, img } from '../utils/format';
import Avatar from './Avatar';

export default function PostCard({ post }) {
  const images = post.images || [];
  const multi = images.length > 1;
  const inactive = post.status !== 'active';
  const isNew = Date.now() - new Date(post.createdAt).getTime() < 24 * 60 * 60 * 1000;
  const seller = post.sellerId;

  const [idx, setIdx] = useState(0);
  const [armed, setArmed] = useState(false); // ما نحمّل باقي الصور إلا إذا مرّ الماوس (توفير نت)
  const boxRef = useRef(null);

  // تحريك الماوس فوق الصورة بيبدّل بين صور الإعلان
  const onMove = (e) => {
    if (!multi || !boxRef.current) return;
    const r = boxRef.current.getBoundingClientRect();
    const frac = Math.min(0.999, Math.max(0, (r.right - e.clientX) / r.width)); // الاتجاه من اليمين (RTL)
    setIdx(Math.floor(frac * images.length));
  };
  const onLeave = () => setIdx(0);

  return (
    <Link
      to={`/posts/${post._id}`}
      className="card card-interactive group flex h-full flex-col border-ink-400 shadow-[0_2px_4px_rgba(20,26,36,.10),0_12px_28px_-10px_rgba(20,26,36,.30)] hover:border-brand-500 hover:shadow-lift"
    >
      {/* الصورة */}
      <div
        ref={boxRef}
        onMouseEnter={() => setArmed(true)}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative aspect-[4/3] overflow-hidden border-b border-ink-200 bg-ink-100"
      >
        {images.length ? (
          images.map((im, i) => (i === 0 || armed) && (
            <img
              key={im.url || i}
              src={img(im.url, 600)}
              alt={i === 0 ? post.title : ''}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105
                ${i === idx ? 'opacity-100' : 'opacity-0'} ${inactive ? 'grayscale' : ''}`}
            />
          ))
        ) : (
          <div className="pattern-dark flex h-full w-full items-center justify-center bg-brand-50 text-brand-300"><FiImage size={40} /></div>
        )}

        {/* شارات علوية */}
        <span className="absolute start-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-ink-800 shadow-soft backdrop-blur">
          <FiMapPin className="text-brand-600" /> {post.cityName}
        </span>
        {isNew && !inactive && (
          <span className="absolute end-3 top-3 animate-pop rounded-full bg-gradient-to-b from-accent-400 to-accent-600 px-2.5 py-1 text-xs font-bold text-white shadow-glow-warm">
            جديد
          </span>
        )}

        {/* عدد الصور */}
        {multi && (
          <span className="absolute bottom-3 end-3 flex items-center gap-1 rounded-full bg-ink-900/65 px-2 py-0.5 text-xs font-bold text-white backdrop-blur transition group-hover:opacity-0">
            <FiCamera size={12} /> {images.length}
          </span>
        )}

        {/* طبقة التمرير: نقاط الصور + زر العرض */}
        {!inactive && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between gap-2 bg-gradient-to-t from-ink-900/70 via-ink-900/20 to-transparent p-3 pt-10 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-brand-700 shadow-soft">
              عرض الإعلان <FiArrowLeft size={13} />
            </span>
            {multi && (
              <span className="flex items-center gap-1 pb-1.5">
                {images.map((_, i) => (
                  <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`} />
                ))}
              </span>
            )}
          </div>
        )}

        {inactive && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink-900/55">
            <span className="rounded-lg bg-white px-4 py-1.5 font-bold text-ink-900 shadow-lift">{post.status === 'sold' ? 'تم البيع' : 'محجوز'}</span>
          </div>
        )}
      </div>

      {/* المحتوى */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="mb-1.5 line-clamp-2 min-h-[2.75rem] font-bold leading-snug text-ink-900 transition-colors group-hover:text-brand-700">
          {post.title}
        </h3>
        <div className="mb-2 text-xl font-extrabold text-brand-700">{formatPrice(post.price, post.currency)}</div>
        <div className="mb-3 flex items-center gap-1 text-xs text-ink-500">
          <FiClock /> {timeAgo(post.createdAt)}{post.district && <span>· {post.district}</span>}
        </div>

        <div className="mt-auto flex items-center gap-2 border-t border-ink-200 pt-3">
          <Avatar name={seller?.name} src={seller?.avatar} size="h-8 w-8" text="text-sm" />          <span className="flex-1 truncate text-sm font-bold text-ink-700">{seller?.name}</span>
          {seller?.isPhoneVerified && <FiCheckCircle className="shrink-0 text-brand-600" title="حساب موثّق" />}
          {seller?.rating > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-xs font-extrabold text-ink-700" title="تقييم البائع">
              <span className="text-accent-400">★</span>{Number(seller.rating).toFixed(1)}
              {seller.ratingCount > 0 && <span className="font-normal text-ink-400">({seller.ratingCount})</span>}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}