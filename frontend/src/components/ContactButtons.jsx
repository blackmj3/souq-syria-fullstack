import { FiPhone, FiMessageCircle } from 'react-icons/fi';
import { waLink } from '../utils/format';

export default function ContactButtons({ phone, text }) {
  if (!phone) return <p className="text-sm text-ink-500">لا يوجد رقم هاتف لهذا المستخدم (سجّل بالإيميل).</p>;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <a href={waLink(phone, text)} target="_blank" rel="noopener noreferrer"
        className="btn bg-[#25D366] text-white hover:brightness-95"><FiMessageCircle /> واتساب</a>
      <a href={`tel:${phone}`} className="btn-outline"><FiPhone /> <span dir="ltr">{phone}</span></a>
    </div>
  );
}