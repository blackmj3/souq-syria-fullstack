import { POST_STATUS, CONTACT_STATUS } from '../config/constants';

const STYLES = {
  active: 'bg-brand-100 text-brand-800', accepted: 'bg-brand-100 text-brand-800',
  reserved: 'bg-accent-100 text-accent-700', pending: 'bg-accent-100 text-accent-700',
  sold: 'bg-red-100 text-red-700', rejected: 'bg-red-100 text-red-700',
  expired: 'bg-ink-200 text-ink-700', deleted: 'bg-ink-200 text-ink-700'
};

export default function StatusBadge({ status, type = 'post' }) {
  const label = (type === 'post' ? POST_STATUS : CONTACT_STATUS)[status] || status;
  return <span className={`badge ${STYLES[status] || 'bg-ink-100 text-ink-700'}`}>{label}</span>;
}