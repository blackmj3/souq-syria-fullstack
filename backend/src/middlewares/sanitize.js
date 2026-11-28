const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_DEPTH = 10;

// يحذف مفاتيح $ و . ومفاتيح تلويث الـ prototype، ويرفض التداخل العميق المشبوه
const clean = (obj, depth = 0) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (depth > MAX_DEPTH) throw new Error('too deep');
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.') || BAD_KEYS.has(key)) delete obj[key];
    else clean(obj[key], depth + 1);
  }
  return obj;
};

module.exports = (req, res, next) => {
  try {
    clean(req.body); clean(req.query); clean(req.params);
    next();
  } catch (e) {
    res.status(400).json({ success: false, message: 'طلب غير صالح' });
  }
};