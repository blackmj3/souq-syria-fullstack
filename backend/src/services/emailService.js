const bridgeUrl = () => process.env.EMAIL_BRIDGE_URL;
const bridgeSecret = () => process.env.EMAIL_BRIDGE_SECRET;
const emailConfigured = () => !!(bridgeUrl() && bridgeSecret());

const explain = (e) => {
  const m = String(e.message || '');
  if (/unauthorized/.test(m)) return 'كلمة EMAIL_BRIDGE_SECRET ما بتطابق SECRET بالسكربت.';
  if (/not json|Unexpected token/i.test(m)) return 'السكربت رد بصفحة غير متوقعة: تأكد إنو منشور كـ Web app وبصلاحية "Anyone"، وإنك نشرت نسخة جديدة بعد أي تعديل.';
  if (/Service invoked too many times|Email quota|Limit exceeded/i.test(m)) return 'وصلت للحد اليومي للإرسال من Gmail (100).';
  if (/TimeoutError|fetch failed/i.test(m)) return 'ما قدرنا نوصل لـ script.google.com، تأكد من الإنترنت.';
  return m;
};

async function callBridge(init) {
  const res = await fetch(bridgeUrl(), { redirect: 'follow', signal: AbortSignal.timeout(20000), ...init });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('not json'); }
  if (!data.ok) throw new Error(data.error || 'failed');
  return data;
}

async function verifyEmailSetup() {
  if (!emailConfigured()) {
    console.log('ℹ️ الإيميل غير مضبوط (EMAIL_BRIDGE_URL و EMAIL_BRIDGE_SECRET). الرمز رح يطلع بالكونسول فقط');
    return;
  }
  try {
    await callBridge({ method: 'GET' });
    console.log('📧 جسر الإيميل جاهز (Google Apps Script)');
  } catch (e) {
    console.error(`❌ الإيميل: ${explain(e)}`);
  }
}

async function sendOtpEmail(to, code) {
  if (!emailConfigured()) {
    if (process.env.NODE_ENV === 'production') throw new Error('خدمة الإيميل غير مضبوطة');
    console.log(`📧 (dev) الإيميل غير مضبوط، ما انبعت شي. الرمز ${code} لـ ${to}`);
    return;
  }
  try {
    await callBridge({
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ secret: bridgeSecret(), to, code })
    });
    console.log(`📧 انبعت الرمز إلى ${to}`);
  } catch (e) {
    console.error(`❌ فشل إرسال الإيميل إلى ${to}: ${explain(e)}`);
    throw e;
  }
}

module.exports = { sendOtpEmail, emailConfigured, verifyEmailSetup };