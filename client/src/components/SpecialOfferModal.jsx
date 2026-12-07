import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Check, X, ArrowRight, Tag, Building2, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useModalFocus } from '../hooks/useModalFocus';

const SpecialOfferModal = ({ offer, offers = [], isOpen, onClose }) => {
  const offerList = offers.length > 0 ? offers : (offer ? [offer] : []);
  const [selectedOffer, setSelectedOffer] = useState(offer || offerList[0] || null);
  const [copiedCode, setCopiedCode] = useState('');
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const dialogRef = useRef(null);
  const { cartItems, appliedCoupon, applyCoupon } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setDontShowAgain(false);
    }
    if (offer) {
      setSelectedOffer(offer);
    } else if (offerList.length > 0) {
      setSelectedOffer(offerList[0]);
    }
  }, [offer, isOpen]);

  const activeOffer = selectedOffer || offerList[0] || null;
  const handleClose = () => {
    if (dontShowAgain && activeOffer?.code) {
      localStorage.setItem(`dismiss_offer_${activeOffer.code}`, 'true');
    }
    onClose?.();
  };

  useModalFocus(isOpen && !!activeOffer, handleClose, dialogRef);
  if (!isOpen || !activeOffer) return null;

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Coupon code ${code} copied`, 'success');
    setTimeout(() => setCopiedCode(''), 2500);
  };

  const handleApplyAndClaim = (targetOffer = activeOffer) => {
    if (dontShowAgain) {
      localStorage.setItem(`dismiss_offer_${targetOffer.code}`, 'true');
    }

    applyCoupon(targetOffer);

    if (cartItems.length > 0) {
      showToast(`${targetOffer.code} applied to cart`, 'success');
      onClose?.();
      navigate('/cart');
    } else {
      showToast(`${targetOffer.code} activated for your order`, 'success');
      onClose?.();
    }
  };

  const isAlreadyApplied = appliedCoupon?.code === activeOffer.code;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="special-offer-title"
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#1F140E]/45 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-paper-card rounded-2xl shadow-lg border border-[#1F140E]/[0.12] max-w-md w-full max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 focus:outline-none">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3.5 right-3.5 z-20 text-paper-muted hover:text-paper-ink hover:bg-paper-raised transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg"
          aria-label="Close offer"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>

        {/* Quiet Header */}
        <div className="p-6 pb-5 border-b border-[#1F140E]/[0.08]">
          <div className="flex items-center gap-2 text-xs text-paper-muted mb-2">
            {activeOffer.targetType === 'hostel' ? (
              <span className="inline-flex items-center gap-1 text-paper-secondary">
                <Building2 size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>{activeOffer.targetHostel} exclusive</span>
              </span>
            ) : activeOffer.targetType === 'user' ? (
              <span className="inline-flex items-center gap-1 text-paper-secondary">
                <User size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>Personal student offer</span>
              </span>
            ) : (
              <span>Student discount offer</span>
            )}
          </div>

          <h2 id="special-offer-title" className="text-xl font-medium text-paper-ink leading-snug pr-6">
            {activeOffer.title || 'Student meal discount'}
          </h2>

          {activeOffer.description && (
            <p className="text-[13px] text-paper-secondary mt-1.5 leading-relaxed">
              {activeOffer.description}
            </p>
          )}

          <div className="mt-4 inline-block font-mono text-sm font-medium text-brand-goldInk bg-brand-goldSoft border border-brand-gold/30 px-3 py-1 rounded-md tabular-nums">
            {activeOffer.discountType === 'percentage'
              ? `${activeOffer.discountValue}% off`
              : `Rs. ${activeOffer.discountValue} off`}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {offerList.length > 1 && (
            <div>
              <p className="text-xs text-paper-muted mb-2">
                Eligible offers ({offerList.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {offerList.map((item) => {
                  const selected = item._id === activeOffer._id;
                  return (
                    <button
                      key={item._id || item.code}
                      type="button"
                      onClick={() => setSelectedOffer(item)}
                      className={`px-2.5 py-1 rounded-lg font-mono text-xs border transition-colors duration-150 tabular-nums ${
                        selected
                          ? 'bg-brand-saffron text-white border-brand-saffron'
                          : 'bg-paper-bg text-paper-secondary border-[#1F140E]/[0.1] hover:bg-paper-raised'
                      }`}
                    >
                      {item.code} ({item.discountType === 'percentage' ? `${item.discountValue}%` : `Rs.${item.discountValue}`})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Code Copy Box */}
          <div className="bg-paper-raised/60 border border-dashed border-brand-saffron/30 rounded-xl p-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Tag size={16} strokeWidth={1.5} className="text-brand-saffron shrink-0" />
              <div>
                <span className="text-[11px] text-paper-muted block">Promo code</span>
                <span className="font-mono text-base font-medium text-paper-ink tracking-wide">
                  {activeOffer.code}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(activeOffer.code)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-paper-card border border-[#1F140E]/[0.12] text-paper-ink rounded-lg text-xs font-medium hover:bg-paper-raised transition-colors duration-150"
            >
              {copiedCode === activeOffer.code ? (
                <Check size={14} strokeWidth={1.5} className="text-brand-basil" />
              ) : (
                <Copy size={14} strokeWidth={1.5} className="text-paper-secondary" />
              )}
              <span>{copiedCode === activeOffer.code ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="text-xs text-paper-secondary space-y-1 font-mono tabular-nums">
            {activeOffer.minOrderAmount > 0 && (
              <p>Minimum order: Rs. {activeOffer.minOrderAmount}</p>
            )}
            {activeOffer.maxDiscount > 0 && activeOffer.discountType === 'percentage' && (
              <p>Maximum discount cap: Rs. {activeOffer.maxDiscount}</p>
            )}
            {activeOffer.targetType === 'hostel' && activeOffer.targetHostel && (
              <p className="text-brand-saffronHover">Valid for {activeOffer.targetHostel} residents</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleApplyAndClaim(activeOffer)}
            className="w-full bg-brand-saffron hover:bg-brand-saffronHover text-white font-medium py-3 px-4 rounded-xl transition-[background-color,transform] duration-150 active:scale-98 flex items-center justify-center gap-2 text-sm shadow-xs"
          >
            <span>
              {isAlreadyApplied
                ? (cartItems.length > 0 ? 'Applied — view cart' : 'Coupon active — browse menu')
                : (cartItems.length > 0 ? 'Apply coupon and go to cart' : 'Activate coupon')}
            </span>
            <ArrowRight size={15} strokeWidth={1.5} />
          </button>

          <div className="flex items-center justify-between text-xs text-paper-muted pt-3 tiffin-divider">
            <label className="flex items-center gap-2 cursor-pointer select-none hover:text-paper-ink">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="rounded border-[#1F140E]/25 accent-brand-saffron"
              />
              <span>Do not show again</span>
            </label>
            <button
              type="button"
              onClick={handleClose}
              className="hover:underline text-paper-secondary font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SpecialOfferModal;
