const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const sanitize = require('./middlewares/sanitize');
const errorHandler = require('./middlewares/errorHandler');
const { globalLimiter, shareLimiter } = require('./middlewares/rateLimiters');

const prod = process.env.NODE_ENV === 'production';
const app = express();

// خلف بروكسي (Render/Railway/Nginx/Cloudflare) اضبط TRUST_PROXY=1 (أو 2 مع Cloudflare)
const hops = parseInt(process.env.TRUST_PROXY, 10);
app.set('trust proxy', Number.isNaN(hops) ? false : hops);
app.disable('x-powered-by');

app.use(helmet());

// CORS: قائمة بيضاء فقط، بدون *
const allowed = (process.env.CLIENT_URL || '')
  .split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
if (!prod) allowed.push('http://localhost:3000', 'http://127.0.0.1:3000');

app.use(cors({
  origin: (origin, cb) => cb(null, !origin || allowed.includes(origin)),
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400
}));

if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// حجم صغير للـ JSON (الصور بتنرفع عبر multipart بحدود خاصة فيها)
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb', parameterLimit: 100 }));
app.use(sanitize);

// بيانات شخصية: ما تنخزّن بذاكرة المتصفح المؤقتة
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use('/api', globalLimiter);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api/contact-requests', require('./routes/contactRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/share', shareLimiter, require('./routes/shareRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/health', (req, res) =>
  res.json({ status: 'OK', timestamp: new Date().toISOString(), message: 'سوق سوريا يعمل بنجاح' }));

app.use((req, res) => res.status(404).json({ success: false, message: 'المسار غير موجود' }));
app.use(errorHandler);
module.exports = app;