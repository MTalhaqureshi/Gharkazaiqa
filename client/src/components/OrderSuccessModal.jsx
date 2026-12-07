import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, MessageCircle, ArrowRight, Home, Clock, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useModalFocus } from '../hooks/useModalFocus';

const OrderSuccessModal = ({ isOpen, orderId, deliveryAddress, totalAmount, discountAmount, onClose }) => {
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  useModalFocus(isOpen, onClose, dialogRef);
  if (!isOpen) return null;

  const shortOrderId = orderId ? orderId.slice(-6).toUpperCase() : 'PENDING';

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Assalam-o-Alaikum, I placed order #${shortOrderId} for ${deliveryAddress?.hostelName || 'Hostel'} Room ${deliveryAddress?.roomNumber || ''}.`
    );
    window.open(`https://wa.me/923001234567?text=${text}`, '_blank');
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-success-title"
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#1F140E]/50 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-paper-card rounded-2xl shadow-lg border border-[#1F140E]/[0.12] max-w-md w-full p-6 sm:p-8 text-center relative animate-in zoom-in-95 focus:outline-none">
        <div aria-hidden="true" className="w-12 h-12 bg-brand-basilSoft text-brand-basil rounded-xl flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={24} strokeWidth={1.5} />
        </div>

        <h2 id="order-success-title" className="text-xl font-medium text-paper-ink tracking-tight mb-1.5">
          Order confirmed
        </h2>

        <p className="text-[13px] text-paper-secondary mb-6 leading-relaxed">
          Your order is with our home chef. Cash on delivery will be collected at your room.
        </p>

        <div className="bg-paper-bg border border-[#1F140E]/[0.08] rounded-xl p-4 text-left space-y-2.5 mb-6 text-xs sm:text-sm">
          <div className="flex items-center justify-between pb-2 border-b border-[#1F140E]/[0.08]">
            <span className="text-paper-muted">Order reference</span>
            <span className="font-mono font-medium text-paper-ink">#{shortOrderId}</span>
          </div>

          {deliveryAddress && (
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#1F140E]/[0.08]">
              <span className="text-paper-muted inline-flex items-center gap-1.5 shrink-0">
                <MapPin size={14} strokeWidth={1.5} />
                <span>Delivering to</span>
              </span>
              <span className="font-medium text-paper-ink text-right">
                {deliveryAddress.hostelName}, Room {deliveryAddress.roomNumber}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pb-2 border-b border-[#1F140E]/[0.08]">
            <span className="text-paper-muted inline-flex items-center gap-1.5">
              <Clock size={14} strokeWidth={1.5} />
              <span>Estimated delivery</span>
            </span>
            <span className="font-mono text-paper-ink tabular-nums">35–45 mins</span>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-paper-muted">Cash to pay</span>
            <span className="font-mono font-medium text-paper-ink tabular-nums">
              Rs. {totalAmount}
              {discountAmount > 0 && (
                <span className="text-[11px] text-brand-basil ml-1.5">
                  (-Rs. {discountAmount})
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            onClick={() => {
              if (onClose) onClose();
              navigate('/myorders');
            }}
            className="w-full bg-brand-saffron hover:bg-brand-saffronHover text-white font-medium py-3 px-4 rounded-xl transition-colors duration-150 flex items-center justify-center gap-2 text-sm shadow-xs"
          >
            <span>Track in my orders</span>
            <ArrowRight size={15} strokeWidth={1.5} />
          </button>

          <button
            onClick={handleWhatsApp}
            className="w-full bg-paper-bg hover:bg-paper-raised text-paper-ink border border-[#1F140E]/[0.12] font-medium py-2.5 px-4 rounded-xl transition-colors duration-150 flex items-center justify-center gap-2 text-xs"
          >
            <MessageCircle size={15} strokeWidth={1.5} className="text-brand-basil" />
            <span>Message on WhatsApp</span>
          </button>

          <button
            onClick={() => {
              if (onClose) onClose();
              navigate('/');
            }}
            className="w-full text-xs text-paper-muted hover:text-paper-ink py-1.5 transition-colors duration-150 inline-flex items-center justify-center gap-1"
          >
            <Home size={13} strokeWidth={1.5} />
            <span>Back to home</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default OrderSuccessModal;
