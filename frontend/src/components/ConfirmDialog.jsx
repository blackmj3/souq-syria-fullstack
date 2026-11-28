import Modal from './Modal';

export default function ConfirmDialog({ title, text, confirmLabel = 'تأكيد', danger, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="mb-6 leading-relaxed text-ink-600">{text}</p>
      <div className="grid grid-cols-2 gap-2">
        <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
        <button className="btn-outline" onClick={onClose}>تراجع</button>
      </div>
    </Modal>
  );
}