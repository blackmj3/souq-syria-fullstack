require('dotenv').config();
const { validateEnv } = require('./src/config/env');
validateEnv(); // بيوقف السيرفر إذا الإعدادات خطيرة

const app = require('./src/app');
const connectDB = require('./src/config/db');
const { start: startTelegramBot } = require('./src/services/telegramBot');
const { verifyEmailSetup } = require('./src/services/emailService');

const PORT = process.env.PORT || 5000;
connectDB();

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV}`);
});

// مهل الاتصال (حماية من الطلبات البطيئة المتعمّدة)
server.keepAliveTimeout = 65 * 1000;
server.headersTimeout = 66 * 1000;
server.requestTimeout = 120 * 1000;

startTelegramBot().catch((e) => console.error('telegram start:', e.message));
verifyEmailSetup().catch((e) => console.error('email verify:', e.message));

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err?.message || err);
  server.close(() => process.exit(1));
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});