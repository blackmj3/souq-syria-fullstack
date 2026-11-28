const { CITIES, CATEGORIES, SUBCATEGORIES } = require('../config/constants');

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

// توحيد النص: تشكيل، همزات، ياء/ألف مقصورة، تاء مربوطة، أرقام عربية
const normalize = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ئ/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// تبسيط خفيف: "ال" + جمع/مؤنث
const stem = (t) => {
  let s = t;
  if (s.startsWith('ال') && s.length > 4) s = s.slice(2);
  if (s.length >= 6 && /(ات|ون|ين)$/.test(s)) s = s.slice(0, -2);
  else if (s.length >= 4 && s.endsWith('ه')) s = s.slice(0, -1);
  return s;
};

// مرادفات شائعة (المفاتيح والقيم بعد normalize)
const SYNONYMS = {
  iphone: ['ايفون'], ايفون: ['iphone'],
  samsung: ['سامسونج', 'سامسونغ'], سامسونج: ['samsung', 'سامسونغ'], سامسونغ: ['samsung', 'سامسونج'],
  huawei: ['هواوي'], هواوي: ['huawei'],
  xiaomi: ['شاومي'], شاومي: ['xiaomi'],
  laptop: ['لابتوب', 'حاسوب'], لابتوب: ['laptop', 'حاسوب', 'لاب'], حاسوب: ['لابتوب', 'laptop'],
  موبايل: ['هاتف', 'جوال', 'تلفون'], هاتف: ['موبايل', 'جوال'], جوال: ['موبايل', 'هاتف'], تلفون: ['موبايل', 'هاتف'],
  سياره: ['car', 'سيارات'], car: ['سياره'],
  كنب: ['كنبايه', 'صالون'], صالون: ['كنب'],
  براد: ['ثلاجه'], ثلاجه: ['براد'],
  غسالة: ['غساله'], غساله: ['غسالات']
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// أخطاء إملائية بسيطة: استبدال أو حذف حرف واحد
const fuzzyVariants = (t) => {
  const chars = [...t];
  const out = [];
  chars.forEach((_, i) => {
    out.push(chars.map((c, j) => (j === i ? '.' : esc(c))).join(''));
    if (chars.length >= 5) out.push(chars.filter((_, j) => j !== i).map(esc).join(''));
  });
  return out;
};

const tokenize = (q) => {
  const toks = normalize(q).split(' ').filter(Boolean).map((t) => ({ raw: t, stem: stem(t) })).filter((t) => t.stem.length >= 1);
  const seen = new Set();
  return toks.filter((t) => !seen.has(t.stem) && seen.add(t.stem)).slice(0, 6);
};

const alternatives = ({ raw, stem: st }, fuzzy) => {
  const set = new Set([st]);
  [...(SYNONYMS[raw] || []), ...(SYNONYMS[st] || [])].forEach((x) => set.add(stem(normalize(x))));
  const parts = [];
  set.forEach((t) => {
    parts.push(esc(t));
    if (fuzzy && t.length >= 4 && t.length <= 14) parts.push(...fuzzyVariants(t));
  });
  return new RegExp(parts.join('|'));
};

// strict: كل الكلمات لازم تظهر (جزئياً). any: أي كلمة مع تسامح بالأخطاء
const buildSearchFilter = (q, mode = 'strict') => {
  const tokens = tokenize(q);
  if (!tokens.length) return null;
  if (mode === 'strict') return { $and: tokens.map((t) => ({ searchText: alternatives(t, false) })) };
  return { $or: tokens.map((t) => ({ searchText: alternatives(t, true) })) };
};

// النص المفهرس لكل إعلان
const buildSearchText = (p) =>
  normalize(
    [
      p.title, p.description, CATEGORIES[p.category],
      SUBCATEGORIES[p.category]?.[p.subcategory], CITIES[p.city], p.district
    ].filter(Boolean).join(' ')
  );

module.exports = { normalize, buildSearchFilter, buildSearchText };