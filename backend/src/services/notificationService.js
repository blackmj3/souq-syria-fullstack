const Notification = require('../models/Notification');

// إشعار داخل التطبيق (يظهر بالجرس). لاحقاً ممكن نضيف FCM/SMS هون.
const sendPushNotification = async (userId, title, body, extra = {}) => {
  try {
    await Notification.create({
      userId, title, body,
      type: extra.type || 'info',
      link: extra.link || '/requests'
    });
  } catch (e) {
    console.error('Notification error:', e.message);
  }
  return { success: true };
};

const sendSMSNotification = async (phone, message) => {
  console.log(`📱 SMS to ${phone}: ${message}`);
  return { success: true };
};

module.exports = { sendPushNotification, sendSMSNotification };