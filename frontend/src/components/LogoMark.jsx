// غيّر الإيموجي من هون وبيتغيّر بكل الموقع
export const LOGO_EMOJI = '🏪';

const SIZES = {
  sm: 'h-10 w-10 rounded-xl text-xl',
  md: 'h-12 w-12 rounded-2xl text-2xl'
};

export default function LogoMark({ size = 'sm', className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-500 to-brand-800 shadow-glow-brand ${SIZES[size]} ${className}`}
    >
      {LOGO_EMOJI}
    </span>
  );
}