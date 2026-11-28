export const CITIES = {
  damascus: 'دمشق', aleppo: 'حلب', homs: 'حمص', hama: 'حماة', latakia: 'اللاذقية',
  'deir-ez-zor': 'دير الزور', raqqa: 'الرقة', hasakah: 'الحسكة', daraa: 'درعا',
  suwayda: 'السويداء', quneitra: 'القنيطرة', idlib: 'إدلب', tartus: 'طرطوس'
};

export const CATEGORIES = {
  electronics: 'إلكترونيات', vehicles: 'سيارات ومركبات', 'real-estate': 'عقارات',
  furniture: 'أثاث وديكور', clothes: 'ملابس وأزياء', services: 'خدمات',
  agriculture: 'زراعة', industrial: 'صناعي', other: 'أخرى'
};

export const CATEGORY_ICONS = {
  electronics: '📱', vehicles: '🚗', 'real-estate': '🏠', furniture: '🛋️',
  clothes: '👕', services: '🛠️', agriculture: '🌾', industrial: '🏭', other: '📦'
};

export const SUBCATEGORIES = {
  electronics: { phones: 'هواتف محمولة', laptops: 'حواسيب محمولة', tablets: 'أجهزة لوحية', tvs: 'شاشات تلفزيون', cameras: 'كاميرات', audio: 'أجهزة صوت', accessories: 'إكسسوارات', other: 'أخرى' },
  vehicles: { cars: 'سيارات', motorcycles: 'دراجات نارية', trucks: 'شاحنات', buses: 'باصات', parts: 'قطع غيار', other: 'أخرى' },
  'real-estate': { apartments: 'شقق', houses: 'بيوت', land: 'أراضي', shops: 'محلات تجارية', offices: 'مكاتب', other: 'أخرى' },
  furniture: { beds: 'أسرّة', sofas: 'كنب', tables: 'طاولات', chairs: 'كراسي', cabinets: 'خزائن', kitchen: 'مطبخ', other: 'أخرى' },
  clothes: { men: 'رجالي', women: 'نسائي', kids: 'أطفال', shoes: 'أحذية', bags: 'حقائب', other: 'أخرى' },
  services: { repair: 'صيانة', cleaning: 'تنظيف', transport: 'نقل', education: 'تعليم', health: 'صحة', other: 'أخرى' }
};

export const POST_STATUS = { active: 'نشط', reserved: 'محجوز', sold: 'مُباع', expired: 'منتهي', deleted: 'محذوف' };
export const CONTACT_STATUS = { pending: 'قيد الانتظار', accepted: 'مقبول', rejected: 'مرفوض', expired: 'منتهي' };

export const REPORT_REASONS = {
  scam: 'احتيال', harassment: 'إزعاج', wrong_info: 'معلومات خاطئة',
  prohibited_item: 'سلعة محظورة', other: 'أخرى'
};

export const DEAL_TYPES = ['استلام مباشر', 'شحن', 'لم تتم الصفقة'];
