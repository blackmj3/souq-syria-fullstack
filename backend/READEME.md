# سوق سوريا (Souq Syria)

منصة إعلانية سورية للتواصل المباشر بين البائع والمشتري.

## المميزات

- ✅ تسجيل الدخول برقم الهاتف أو البريد الإلكتروني (OTP)
- ✅ نشر إعلانات مع صور متعددة (حتى 5 صور)
- ✅ فلترة حسب المدينة، التصنيف، السعر
- ✅ نظام طلبات التواصل الآمنة
- ✅ نظام تقييم المستخدمين
- ✅ نظام الإبلاغ عن المخالفات
- ✅ دعم كامل للغة العربية

## التقنيات

- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **File Storage:** Cloudinary
- **Authentication:** JWT + OTP

## التثبيت

```bash
# استنساخ المشروع
git clone https://github.com/yourusername/souq-syria.git
cd souq-syria

# تثبيت التبعيات
npm install

# إعداد المتغيرات البيئية
cp .env.example .env
# عدّل ملف .env بمعلوماتك

# تشغيل المشروع
npm run dev