const LoginSession = require('../models/LoginSession');

const TTL_MS = 10 * 60 * 1000;
const enabled = () => !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_BOT_USERNAME);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = (s) => !!s && Date.now() - new Date(s.createdAt).getTime() < TTL_MS;

async function tg(method, body = {}, timeoutMs = 35000) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs)
  });
  return res.json();
}

const HELP = 'أهلاً 👋\nللدخول إلى «سوق سوريا»، افتح الموقع واضغط «الدخول عبر تيليغرام».';

// وصف مختصر للجهاز اللي طلب الدخول، حتى يعرف المستخدم إذا هو فعلاً
const describeDevice = (ua = '') => {
  const os = /Windows/i.test(ua) ? 'ويندوز' : /Android/i.test(ua) ? 'أندرويد'
    : /iPhone|iPad|iOS/i.test(ua) ? 'آيفون/آيباد' : /Mac OS/i.test(ua) ? 'ماك'
    : /Linux/i.test(ua) ? 'لينكس' : 'جهاز غير معروف';
  const br = /Edg\//i.test(ua) ? 'Edge' : /OPR\//i.test(ua) ? 'Opera' : /Firefox/i.test(ua) ? 'Firefox'
    : /Chrome/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : 'متصفح';
  return `${br} على ${os}`;
};
const maskIp = (ip = '') => {
  const v = ip.replace('::ffff:', '');
  return v.includes(':') ? `${v.split(':').slice(0, 3).join(':')}:…` : `${v.split('.').slice(0, 2).join('.')}.•.•`;
};

async function onMessage(m) {
  if (m.chat?.type !== 'private') return;
  const text = (m.text || '').trim();
  const payload = text.startsWith('/start') ? text.split(/\s+/)[1] : null;
  console.log(`📩 telegram: رسالة من ${m.from?.id} → "${text.slice(0, 30)}" ${payload ? '(مع رمز دخول)' : '(بدون رمز)'}`);

  if (!payload) return tg('sendMessage', { chat_id: m.chat.id, text: HELP });

  const s = await LoginSession.findOne({ token: payload, status: 'pending' });
  if (!alive(s)) {
    console.log('⚠️ telegram: جلسة الدخول غير موجودة أو منتهية');
    return tg('sendMessage', { chat_id: m.chat.id, text: '⚠️ هالرابط منتهي أو مستخدم.\nارجع للموقع واضغط «الدخول عبر تيليغرام» من جديد.' });
  }
  // ما منسجّل الدخول فوراً: لازم المستخدم يأكد بضغطة (حماية من روابط الاحتيال)
  return tg('sendMessage', {
    chat_id: m.chat.id,
    text: `🔐 طلب تسجيل دخول إلى «سوق سوريا»\n\n📱 الجهاز: ${describeDevice(s.ua)}\n🌐 العنوان: ${maskIp(s.ip)}\n\nإذا أنت اللي طلبت الدخول الآن من هذا الجهاز، اضغط تأكيد.\n⚠️ إذا ما طلبت، أو وصلك هالرابط من شخص آخر، تجاهل الرسالة.`,    reply_markup: { inline_keyboard: [[{ text: '✅ تأكيد الدخول', callback_data: `ok:${payload}` }]] }
  });
}

async function onCallback(q) {
  const data = q.data || '';
  if (!data.startsWith('ok:')) return tg('answerCallbackQuery', { callback_query_id: q.id });

  const name = [q.from.first_name, q.from.last_name].filter(Boolean).join(' ');
  const s = await LoginSession.findOneAndUpdate(
    { token: data.slice(3), status: 'pending' },
    { $set: { status: 'confirmed', telegramId: String(q.from.id), telegramName: name } }
  );
  if (!alive(s)) {
    return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'الرابط منتهي، ابدأ من الموقع من جديد', show_alert: true });
  }
  console.log(`✅ telegram: تم تأكيد الدخول من ${q.from.id}`);
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'تم التأكيد ✅' });
  if (q.message) {
    await tg('editMessageText', {
      chat_id: q.message.chat.id, message_id: q.message.message_id,
      text: '✅ تم تأكيد الدخول.\nارجع للموقع، رح يفتح لحالو.'
    });
  }
}

let running = false;

async function start() {
  if (!enabled()) {
    console.log('ℹ️ دخول تيليغرام غير مفعّل: TELEGRAM_BOT_TOKEN أو TELEGRAM_BOT_USERNAME ناقصين بالـ .env');
    return;
  }
  if (running) return;

  let me;
  try {
    me = await tg('getMe', {}, 15000);
  } catch (e) {
    console.error(`❌ Telegram: ما قدرنا نتصل بـ api.telegram.org (${e.name === 'TimeoutError' ? 'انتهت المهلة' : e.message}).`);
    console.error('   الحل: شغّل VPN على مستوى الجهاز كامل (مو إضافة متصفح)، أو جرّب السيرفر على استضافة خارج سوريا.');
    return;
  }
  if (!me?.ok) {
    console.error(`❌ Telegram رفض التوكن: ${me?.description}`);
    console.error('   تأكد إنك حطيت التوكن الجديد بعد Revoke، بدون فراغات أو علامات اقتباس، وأعدت تشغيل السيرفر.');
    return;
  }

  const wanted = String(process.env.TELEGRAM_BOT_USERNAME).replace(/^@/, '');
  if (me.result.username.toLowerCase() !== wanted.toLowerCase()) {
    console.error(`⚠️ TELEGRAM_BOT_USERNAME=${wanted} لكن اسم البوت الفعلي للتوكن هو ${me.result.username}. صحّحه بالـ .env`);
  }

  await tg('deleteWebhook', {}, 15000).catch(() => {});
  running = true;
  console.log(`🤖 Telegram bot @${me.result.username} جاهز ويستمع للرسائل`);

  let offset = 0;
  let lastErr = '';
  (async function loop() {
    while (running) {
      try {
        const res = await tg('getUpdates', { offset, timeout: 25, allowed_updates: ['message', 'callback_query'] });
        if (!res.ok) {
          const msg = `${res.error_code} ${res.description}`;
          if (msg !== lastErr) console.error(`❌ telegram getUpdates: ${msg}${res.error_code === 409 ? ' (في نسخة تانية من السيرفر شغّالة بنفس التوكن، سكّرها)' : ''}`);
          lastErr = msg;
          await sleep(5000);
          continue;
        }
        lastErr = '';
        for (const u of res.result) {
          offset = u.update_id + 1;
          try {
            if (u.message) await onMessage(u.message);
            else if (u.callback_query) await onCallback(u.callback_query);
          } catch (e) { console.error('telegram handler:', e.message); }
        }
      } catch (e) {
        const msg = e.name === 'TimeoutError' ? 'انتهت مهلة الاتصال' : e.message;
        if (msg !== lastErr) console.error(`❌ telegram: انقطع الاتصال (${msg})`);
        lastErr = msg;
        await sleep(5000);
      }
    }
  })();
}

module.exports = { start, enabled };