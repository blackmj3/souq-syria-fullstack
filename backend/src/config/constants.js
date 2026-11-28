// المدن السورية
const CITIES = {
  'damascus': 'دمشق',
  'aleppo': 'حلب',
  'homs': 'حمص',
  'hama': 'حماة',
  'latakia': 'اللاذقية',
  'deir-ez-zor': 'دير الزور',
  'raqqa': 'الرقة',
  'hasakah': 'الحسكة',
  'daraa': 'درعا',
  'suwayda': 'السويداء',
  'quneitra': 'القنيطرة',
  'idlib': 'إدلب',
  'tartus': 'طرطوس'
};

// التصنيفات الرئيسية
const CATEGORIES = {
  'electronics': 'إلكترونيات',
  'vehicles': 'سيارات ومركبات',
  'real-estate': 'عقارات',
  'furniture': 'أثاث وديكور',
  'clothes': 'ملابس وأزياء',
  'services': 'خدمات',
  'agriculture': 'زراعة',
  'industrial': 'صناعي',
  'other': 'أخرى'
};

// التصنيفات الفرعية (اختيارية)
const SUBCATEGORIES = {
  'electronics': {
    'phones': 'هواتف محمولة',
    'laptops': 'حواسيب محمولة',
    'tablets': 'أجهزة لوحية',
    'tvs': 'شاشات تلفزيون',
    'cameras': 'كاميرات',
    'audio': 'أجهزة صوت',
    'accessories': 'إكسسوارات',
    'other': 'أخرى'
  },
  'vehicles': {
    'cars': 'سيارات',
    'motorcycles': 'دراجات نارية',
    'trucks': 'شاحنات',
    'buses': 'باصات',
    'parts': 'قطع غيار',
    'other': 'أخرى'
  },
  'real-estate': {
    'apartments': 'شقق',
    'houses': 'بيوت',
    'land': 'أراضي',
    'shops': 'محلات تجارية',
    'offices': 'مكاتب',
    'other': 'أخرى'
  },
  'furniture': {
    'beds': 'أسرّة',
    'sofas': 'كنب',
    'tables': 'طاولات',
    'chairs': 'كراسي',
    'cabinets': 'خزائن',
    'kitchen': 'مطبخ',
    'other': 'أخرى'
  },
  'clothes': {
    'men': 'رجالي',
    'women': 'نسائي',
    'kids': 'أطفال',
    'shoes': 'أحذية',
    'bags': 'حقائب',
    'other': 'أخرى'
  },
  'services': {
    'repair': 'صيانة',
    'cleaning': 'تنظيف',
    'transport': 'نقل',
    'education': 'تعليم',
    'health': 'صحة',
    'other': 'أخرى'
  }
};

// حالات الإعلان
const POST_STATUS = {
  'active': 'نشط',
  'reserved': 'محجوز',
  'sold': 'مُباع',
  'expired': 'منتهي الصلاحية',
  'deleted': 'محذوف'
};

// حالات طلبات التواصل
const CONTACT_STATUS = {
  'pending': 'قيد الانتظار',
  'accepted': 'مقبول',
  'rejected': 'مرفوض',
  'expired': 'منتهي الصلاحية'
};

module.exports = {
  CITIES,
  CATEGORIES,
  SUBCATEGORIES,
  POST_STATUS,
  CONTACT_STATUS
};