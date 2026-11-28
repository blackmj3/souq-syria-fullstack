import { LuSmartphone, LuCar, LuBuilding2, LuSofa, LuShirt, LuWrench, LuWheat, LuFactory, LuPackage } from 'react-icons/lu';

// لكل تصنيف أيقونة ولون خاص فيه
const MAP = {
  electronics: [LuSmartphone, 'bg-sky-50 text-sky-600'],
  vehicles: [LuCar, 'bg-rose-50 text-rose-600'],
  'real-estate': [LuBuilding2, 'bg-brand-50 text-brand-600'],
  furniture: [LuSofa, 'bg-accent-50 text-accent-600'],
  clothes: [LuShirt, 'bg-violet-50 text-violet-600'],
  services: [LuWrench, 'bg-amber-50 text-amber-600'],
  agriculture: [LuWheat, 'bg-lime-50 text-lime-600'],
  industrial: [LuFactory, 'bg-slate-100 text-slate-600'],
  other: [LuPackage, 'bg-ink-100 text-ink-600']
};

/* tile=true: مربع ملوّن (للتصنيفات الكبيرة). بدونها: أيقونة صغيرة بلون النص (للشارات) */
export default function CategoryIcon({ k, size = 18, tile = false, className = '' }) {
  const [Icon, tone] = MAP[k] || MAP.other;
  if (!tile) return <Icon size={size} className={className} aria-hidden="true" />;
  return (
    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 ${tone} ${className}`}>
      <Icon size={size} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}