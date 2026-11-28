import { useState } from 'react';
import { FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

// نفس قواعد السيرفر الأساسية (السيرفر بيطبّق كمان قائمة كلمات السر الشائعة)
export const passwordProblem = (pw) => {
  if (!pw || pw.length < 8) return 'كلمة السر يجب أن تكون 8 أحرف على الأقل';
  if (!/\p{L}/u.test(pw) || !/[0-9٠-٩]/.test(pw)) return 'كلمة السر يجب أن تحتوي على حرف ورقم على الأقل';
  return null;
};

const LEVELS = [
  ['ضعيفة', 'bg-red-500', 'text-red-600'],
  ['مقبولة', 'bg-accent-400', 'text-accent-600'],
  ['جيدة', 'bg-brand-400', 'text-brand-600'],
  ['قوية', 'bg-brand-600', 'text-brand-700']
];

const levelOf = (pw) => {
  let n = 0;
  if (pw.length >= 8) n++;
  if (pw.length >= 12) n++;
  if (/\p{L}/u.test(pw) && /[0-9٠-٩]/.test(pw)) n++;
  if (/[^\p{L}\d\s]/u.test(pw) || (/\p{Lu}/u.test(pw) && /\p{Ll}/u.test(pw))) n++;
  return Math.max(0, Math.min(3, n - 1));
};

export default function PasswordInput({
  value, onChange, placeholder = 'كلمة السر', autoComplete = 'current-password', meter = false, autoFocus = false
}) {
  const [show, setShow] = useState(false);
  const lvl = value ? levelOf(value) : -1;

  return (
    <div>
      <div className="relative">
        <FiLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={20} />
        <input
          className="input pl-12 pr-12 text-start" dir="ltr"
          type={show ? 'text' : 'password'} autoComplete={autoComplete} autoFocus={autoFocus}
          placeholder={placeholder} value={value} onChange={onChange}
        />
        <button type="button" onClick={() => setShow(!show)} tabIndex={-1}
          aria-label={show ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700">
          {show ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </button>
      </div>

      {meter && value && (
        <div className="mt-2 animate-fade-in">
          <div className="flex gap-1.5">
            {LEVELS.map(([, bg], i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= lvl ? bg : 'bg-ink-200'}`} />
            ))}
          </div>
          <p className={`mt-1 text-xs font-bold ${LEVELS[lvl][2]}`}>كلمة السر {LEVELS[lvl][0]}</p>
        </div>
      )}
    </div>
  );
}