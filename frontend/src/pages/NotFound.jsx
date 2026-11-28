import { Link } from 'react-router-dom';
import CategoryIcon from '../components/CategoryIcon';
import { CATEGORIES } from '../config/constants';

export default function NotFound() {
  return (
    <div className="pattern-dark flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-2 bg-gradient-to-br from-brand-600 to-accent-500 bg-clip-text text-8xl font-extrabold text-transparent">404</div>
      <h1 className="mb-2 text-2xl font-extrabold">الصفحة غير موجودة</h1>
      <p className="mb-6 max-w-sm text-ink-600">يمكن الرابط غلط أو الإعلان انحذف. جرّب تصفّح الإعلانات من هون:</p>
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {Object.entries(CATEGORIES).slice(0, 6).map(([k, n]) => (
          <Link key={k} to={`/posts?category=${k}`} className="chip"><CategoryIcon k={k} /> {n}</Link>
        ))}
      </div>
      <Link to="/" className="btn-primary">رجوع للرئيسية</Link>
    </div>
  );
}