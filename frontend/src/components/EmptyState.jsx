import { LuSearch, LuPackageOpen, LuMailOpen, LuCompass, LuPartyPopper, LuSprout, LuStar } from 'react-icons/lu';

const ICONS = {
  '🔍': LuSearch,
  '📭': LuPackageOpen,
  '📬': LuMailOpen,
  '🧭': LuCompass,
  '🎉': LuPartyPopper,
  '🌱': LuSprout,
  '⭐': LuStar
};

export default function EmptyState({ icon = '📭', title, text, children }) {
  const Icon = ICONS[icon];
  return (
    <div className="pattern-dark rounded-3xl border border-dashed border-brand-200 bg-white/80 px-6 py-14 text-center">
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-accent-100 text-4xl text-brand-700 shadow-soft">
        {Icon ? <Icon size={36} strokeWidth={1.6} aria-hidden="true" /> : icon}
      </div>
      <h3 className="mb-1.5 text-xl font-extrabold text-ink-900">{title}</h3>
      {text && <p className="mx-auto mb-6 max-w-sm text-ink-600">{text}</p>}
      {children && <div className="flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  );
}