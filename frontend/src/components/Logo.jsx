// شعار: قوس شامي فوق خط الأرض (إشارة للسوق القديم)
export default function Logo({ size = 40, withText = true, dark = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect width="40" height="40" rx="11" className="fill-brand-700" />
        <path d="M11 28V19a9 9 0 0 1 18 0v9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M8 28h24" stroke="#ecb06f" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="20" cy="19" r="2.2" fill="#ecb06f" />
      </svg>
      {withText && <span className={`text-xl font-bold ${dark ? 'text-white' : 'text-ink-900'}`}>سوق سوريا</span>}
    </span>
  );
}