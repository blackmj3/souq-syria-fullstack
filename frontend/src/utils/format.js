import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

export const timeAgo = (d) => formatDistanceToNow(new Date(d), { addSuffix: true, locale: ar });
export const since = (d) => formatDistanceToNow(new Date(d), { locale: ar });

export const formatPrice = (n, cur = 'ل.س') =>
  Number(n) === 0 ? 'مجاناً' : `${Number(n).toLocaleString('en-US')} ${cur}`;

// تصغير صور Cloudinary وتحويلها لأخف صيغة (توفير نت)
export const img = (url, w = 600) =>
  url && url.includes('/upload/') ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${w}/`) : url;

// 0991234567 -> 963991234567
export const toIntl = (phone = '') => {
  let p = String(phone).replace(/[^\d]/g, '');
  if (p.startsWith('00')) p = p.slice(2);
  if (p.startsWith('0')) p = '963' + p.slice(1);
  return p;
};
export const waLink = (phone, text = '') =>
  `https://wa.me/${toIntl(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
