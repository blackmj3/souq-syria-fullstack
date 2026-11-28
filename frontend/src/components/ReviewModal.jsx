import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Modal from './Modal';
import { StarInput } from './Stars';
import { DEAL_TYPES } from '../config/constants';

const LABELS = ['', 'سيء', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز'];

export default function ReviewModal({ postId, userId, userName, onClose }) {
  const [rating, setRating] = useState(5);
  const [dealType, setDealType] = useState(DEAL_TYPES[0]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/reviews', { postId, reviewedUserId: userId, rating, dealType, comment: comment || undefined });
      toast.success('شكراً، تم إضافة تقييمك');
      onClose();
    } catch { /* الرسالة من الـ interceptor */ }
    finally { setLoading(false); }
  };

  return (
    <Modal title={`قيّم ${userName}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <StarInput value={rating} onChange={setRating} />
          <p className="mt-1 text-center text-sm font-bold text-accent-600">{LABELS[rating]}</p>
        </div>
        <div>
          <label className="label">كيف تمّ التعامل؟</label>
          <select className="input" value={dealType} onChange={(e) => setDealType(e.target.value)}>
            {DEAL_TYPES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <textarea className="input h-24 resize-none" maxLength={500} placeholder="تعليقك (اختياري)"
          value={comment} onChange={(e) => setComment(e.target.value)} />
        <button className="btn-accent w-full" disabled={loading}>{loading ? 'جاري الإرسال...' : 'إرسال التقييم'}</button>
      </form>
    </Modal>
  );
}