import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Plus, Minus, ShoppingBag, ShieldCheck, Clock, ChefHat } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useModalFocus } from '../hooks/useModalFocus';

const MealDetailModal = ({ meal, isOpen, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const dialogRef = useRef(null);
  const { addToCart } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    setQuantity(1);
  }, [isOpen, meal]);

  useModalFocus(isOpen && !!meal, onClose, dialogRef);

  if (!isOpen || !meal) return null;

  const handleAdd = () => {
    addToCart(meal, quantity);
    showToast(`Added ${quantity}x ${meal.title} to cart`, 'success');
    onClose();
  };

  const totalPrice = meal.price * quantity;
  const chefInfo = meal.cook || meal.chef;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="meal-detail-title"
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#1F140E]/45 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-paper-card rounded-2xl shadow-lg border border-[#1F140E]/[0.1] max-w-lg w-full overflow-hidden relative animate-in zoom-in-95 max-h-[92vh] flex flex-col focus:outline-none">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 text-white bg-[#1F140E]/65 hover:bg-[#1F140E]/85 transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg"
          aria-label="Close meal details"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="overflow-y-auto flex-1">
          <div className="relative h-56 sm:h-64 w-full bg-paper-raised">
            <img
              src={meal.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80&w=800'}
              alt={meal.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="meal-detail-title" className="text-xl font-medium text-paper-ink leading-snug">
                  {meal.title}
                </h3>
                {chefInfo && (
                  <p className="text-xs text-paper-muted flex items-center gap-1.5 mt-1">
                    <ChefHat size={14} strokeWidth={1.5} className="text-brand-saffron" />
                    <span>Prepared by {chefInfo.name || 'Local home chef'}</span>
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-lg font-medium text-brand-goldInk bg-brand-goldSoft px-2.5 py-0.5 rounded-lg tabular-nums">
                  Rs. {meal.price}
                </span>
                <span className="block text-[11px] text-paper-muted mt-0.5">Per portion</span>
              </div>
            </div>

            <div className="bg-paper-bg rounded-xl p-4 border border-[#1F140E]/[0.08]">
              <p className="text-[13px] text-paper-secondary leading-relaxed">
                {meal.description || 'Cooked in a verified home kitchen using filtered water and fresh ingredients.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-paper-bg border border-[#1F140E]/[0.08] text-paper-secondary">
                <Clock size={15} strokeWidth={1.5} className="text-brand-saffron shrink-0" />
                <span>35–45m delivery</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-brand-basilSoft/70 border border-brand-basil/15 text-brand-basilInk">
                <ShieldCheck size={15} strokeWidth={1.5} className="text-brand-basil shrink-0" />
                <span>Verified home kitchen</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 border-t border-[#1F140E]/[0.08] bg-paper-bg flex items-center justify-between gap-3">
          <div className="flex items-center border border-[#1F140E]/[0.12] rounded-xl bg-paper-card p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-paper-secondary hover:bg-paper-raised transition-colors duration-150 disabled:opacity-30"
              aria-label="Decrease quantity"
            >
              <Minus size={14} strokeWidth={1.5} />
            </button>
            <span className="w-8 text-center font-mono font-medium text-paper-ink text-sm tabular-nums">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-paper-ink hover:bg-paper-raised transition-colors duration-150"
              aria-label="Increase quantity"
            >
              <Plus size={14} strokeWidth={1.5} />
            </button>
          </div>

          <button
            onClick={handleAdd}
            className="flex-1 bg-brand-saffron hover:bg-brand-saffronHover text-white font-medium py-2.5 px-4 rounded-xl transition-[background-color,transform] duration-150 active:scale-98 flex items-center justify-between text-sm shadow-xs"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag size={15} strokeWidth={1.5} />
              <span>Add to cart</span>
            </span>
            <span className="font-mono text-xs tabular-nums">
              Rs. {totalPrice}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default MealDetailModal;
