const MIN_SECRET = 32;

// بيوقف السيرفر إذا الإعدادات خطيرة، بدل ما يشتغل بثغرة
function validateEnv() {
  const prod = process.env.NODE_ENV === 'production';
  const errors = [];
  const warns = [];

  if (!process.env.MONGODB_URI) errors.push('MONGODB_URI ناقص');

  const secret = process.env.JWT_SECRET || '';
  if (!secret) errors.push('JWT_SECRET ناقص');
  else if (prod && secret.length < MIN_SECRET) errors.push(`JWT_SECRET قصير: لازم ${MIN_SECRET} حرف على الأقل`);
  else if (prod && /change|secret|example|your-|test/i.test(secret)) errors.push('JWT_SECRET لسا القيمة التجريبية، ولّد قيمة عشوائية جديدة');
  else if (secret.length < MIN_SECRET) warns.push('JWT_SECRET قصير (مقبول بالتطوير فقط)');

  if (prod) {
    if (!process.env.CLIENT_URL) errors.push('CLIENT_URL ناقص (لازم لـ CORS وروابط المشاركة)');
    if (!process.env.TRUST_PROXY) warns.push('TRUST_PROXY غير مضبوط. إذا الموقع وراء بروكسي (Render/Railway/Nginx/Cloudflare) اضبطه على 1، وإلا كل الزوار رح يظهروا بنفس الـ IP');
  } else {
    // وضع التطوير بيرجّع رموز الدخول بالرد: ممنوع على سيرفر عام
    const client = process.env.CLIENT_URL || '';
    if (client && !/localhost|127\.0\.0\.1/.test(client)) {
      errors.push('NODE_ENV ليس production لكن CLIENT_URL عام. بوضع التطوير رموز الدخول بترجع بالرد وأي حدا بيدخل أي حساب. اضبط NODE_ENV=production');
    }
    warns.push('وضع التطوير: رموز الدخول بترجع بالرد. لا تستخدمه على سيرفر عام');
  }

  warns.forEach((w) => console.warn('⚠️ ', w));
  if (errors.length) {
    errors.forEach((e) => console.error('❌', e));
    console.error('تم إيقاف السيرفر بسبب إعدادات غير آمنة.');
    process.exit(1);
  }
}

module.exports = { validateEnv };