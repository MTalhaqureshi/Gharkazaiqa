import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Trash2, XCircle, Info, X, Loader2 } from 'lucide-react';
import { useModalFocus } from '../hooks/useModalFocus';

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
  loading = false,
  children
}) => {
  const dialogRef = useRef(null);
  useModalFocus(isOpen, onClose, dialogRef, loading);

  if (!isOpen) return null;

  let iconBg = 'bg-[#DC2626]/10 text-[#DC2626]';
  let confirmBtnClass = 'bg-[#DC2626] hover:bg-[#b91c1c] text-white';
  let IconComponent = Trash2;

  if (type === 'warning') {
    iconBg = 'bg-brand-goldSoft text-brand-goldInk';
    confirmBtnClass = 'bg-brand-saffron hover:bg-brand-saffronHover text-white';
    IconComponent = AlertTriangle;
  } else if (type === 'cancel') {
    iconBg = 'bg-[#DC2626]/10 text-[#DC2626]';
    confirmBtnClass = 'bg-[#DC2626] hover:bg-[#b91c1c] text-white';
    IconComponent = XCircle;
  } else if (type === 'info') {
    iconBg = 'bg-brand-basilSoft text-brand-basilInk';
    confirmBtnClass = 'bg-brand-saffron hover:bg-brand-saffronHover text-white';
    IconComponent = Info;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-[#1F140E]/45 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-paper-card rounded-2xl shadow-lg border border-[#1F140E]/[0.1] max-w-md w-full p-6 relative animate-in zoom-in-95 focus:outline-none">
        {!loading && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 text-paper-muted hover:text-paper-ink transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-paper-raised"
            aria-label="Close dialog"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}

        <div className="flex items-start gap-3.5 mb-4">
          <div aria-hidden="true" className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
            <IconComponent size={18} strokeWidth={1.5} />
          </div>
          <div className="flex-1 pr-6">
            <h3 id="confirm-modal-title" className="text-base font-medium text-paper-ink leading-snug">{title}</h3>
            <p className="text-xs sm:text-sm text-paper-secondary mt-1 leading-relaxed">{message}</p>
          </div>
        </div>

        {children && <div className="mb-5">{children}</div>}

        <div className="flex items-center justify-end gap-2.5 mt-5 pt-4 tiffin-divider">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-paper-secondary bg-paper-raised hover:bg-[#e5ddd0] transition-colors duration-150 disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-150 inline-flex items-center gap-1.5 disabled:opacity-60 ${confirmBtnClass}`}
          >
            {loading && <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmationModal;
