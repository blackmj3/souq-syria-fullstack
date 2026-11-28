import { FiShare2, FiLink } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { formatPrice } from '../utils/format';

export default function ShareButton({ post }) {
  const base = import.meta.env.VITE_API_URL || `${window.location.origin}/api`;
  const link = `${base}/share/${post._id}`;
  const text = `${post.title}\n${formatPrice(post.price, post.currency)} · ${post.cityName}\n${link}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast.success('تم نسخ الرابط'); }
    catch { toast.error('تعذّر النسخ، انسخه يدوياً'); }
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"
        className="btn btn-sm bg-[#25D366] text-white hover:brightness-95"><FiShare2 /> شارك واتساب</a>
      <button type="button" onClick={copy} className="btn-outline btn-sm"><FiLink /> نسخ الرابط</button>
    </div>
  );
}