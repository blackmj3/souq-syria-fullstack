import { Link } from 'react-router-dom';
import { CATEGORIES } from '../config/constants';
import LogoMark from './LogoMark';

export default function Footer() {
  return (
    <footer className="pattern-light mt-20 bg-ink-900 text-ink-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="mb-3 flex items-center gap-2.5">
            <LogoMark />
            <span className="text-xl font-extrabold text-white">سوق سوريا</span>
          </div>
          <p className="max-w-md leading-relaxed">
            منصة بتوصّل البائع بالمشتري بكل المحافظات. نحن نتيح التواصل فقط، والاتفاق على الدفع والشحن يتم بين الطرفين.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-extrabold text-white">التصنيفات</h4>
          <ul className="space-y-2 text-sm">
            {Object.entries(CATEGORIES).slice(0, 5).map(([k, n]) => (
              <li key={k}><Link to={`/posts?category=${k}`} className="hover:text-white">{n}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-extrabold text-white">روابط</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/posts" className="hover:text-white">كل الإعلانات</Link></li>
            <li><Link to="/create-post" className="hover:text-white">أضف إعلان</Link></li>
            <li><Link to="/requests" className="hover:text-white">طلبات التواصل</Link></li>
            <li><Link to="/terms" className="hover:text-white">شروط الاستخدام</Link></li>
            <li><Link to="/privacy" className="hover:text-white">سياسة الخصوصية</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-ink-400">
        تأكد من المنتج قبل أي دفع، ولا ترسل مبالغ مقدّماً لشخص لا تعرفه.
      </div>
    </footer>
  );
}