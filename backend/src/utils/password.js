const COMMON = new Set([
  '12345678', '123456789', '1234567890', '11111111', '00000000', '87654321', '987654321',
  'password', 'password1', 'qwertyui', 'qwerty123', 'abc12345', 'iloveyou', '12341234',
  '11223344', 'a1234567', '12345678a', 'aa123456', '1q2w3e4r', '1qaz2wsx', 'asdf1234',
  'admin123', 'welcome1', 'syria123', 'souq1234', 'sy123456'
]);

// بيرجّع نص الخطأ، أو null إذا كلمة السر مقبولة
const checkPassword = (pw, ctx = []) => {
  if (typeof pw !== 'string' || !pw) return 'كلمة السر مطلوبة';
  if (pw.length < 8) return 'كلمة السر يجب أن تكون 8 أحرف على الأقل';
  if (Buffer.byteLength(pw, 'utf8') > 72) return 'كلمة السر طويلة جداً، الحد الأقصى 72 بايت (حرف العربية يحسب بايتين)';
  if (!/\p{L}/u.test(pw) || !/[0-9٠-٩]/.test(pw)) return 'كلمة السر يجب أن تحتوي على حرف ورقم على الأقل';

  const low = pw.toLowerCase();
  if (COMMON.has(low)) return 'كلمة السر شائعة وسهلة التخمين، اختر غيرها';

  const personal = ctx
    .filter(Boolean)
    .flatMap((c) => {
      const s = String(c).toLowerCase();
      return [s, s.split('@')[0], s.replace(/\D/g, '')];
    })
    .filter((x) => x.length >= 4);
  if (personal.includes(low)) return 'كلمة السر يجب ألا تطابق إيميلك أو رقمك';

  return null;
};

module.exports = { checkPassword };