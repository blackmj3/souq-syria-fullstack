const AR = '٠١٢٣٤٥٦٧٨٩';
const FA = '۰۱۲۳۴۵۶۷۸۹';

const toLatinDigits = (s) =>
  String(s ?? '').replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/[۰-۹]/g, (d) => FA.indexOf(d));

// يوحّد صيغ الرقم السوري: 0991234567 = +963991234567 = 00963991234567 = 991234567
const normalizePhone = (raw) => {
  let d = toLatinDigits(raw).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('9630') && d.length === 13) d = '0' + d.slice(4);
  else if (d.startsWith('963') && d.length === 12) d = '0' + d.slice(3);
  else if (d.length === 9 && d.startsWith('9')) d = '0' + d;
  return d;
};

const isValidPhone = (v) => typeof v === 'string' && /^\d{8,15}$/.test(normalizePhone(v));

// كل الصيغ المحتملة المخزّنة (لحسابات قديمة انحفظ رقمها بصيغة مختلفة)
const phoneVariants = (raw) => {
  const n = normalizePhone(raw);
  if (!/^\d{8,15}$/.test(n)) return [];
  const set = new Set([n]);
  const compact = toLatinDigits(raw).replace(/[\s\-().]/g, '');
  if (compact) set.add(compact);
  if (n.startsWith('0')) { set.add(`+963${n.slice(1)}`); set.add(`963${n.slice(1)}`); }
  return [...set];
};

module.exports = { normalizePhone, isValidPhone, phoneVariants, toLatinDigits };