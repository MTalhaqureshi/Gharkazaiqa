import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmationModal from '../components/ConfirmationModal';
import {
  Trash2, ArrowRight, Minus, Plus, ShoppingBag, ArrowLeft,
  ShieldCheck, Clock, Tag, Building2, User, Check
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

const Cart = () => {
  const { user } = useContext(AuthContext);
  const {
    cartItems,
    totalItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalPrice,
    appliedCoupon,
    discountAmount,
    finalPrice,
    applyCoupon,
    removeCoupon
  } = useContext(CartContext);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [validating, setValidating] = useState(false);
  const [availableOffers, setAvailableOffers] = useState([]);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  useEffect(() => {
    axios.get(`${API}/api/offers`, { withCredentials: true })
      .then((res) => setAvailableOffers(res.data))
      .catch((err) => console.error('Error fetching offers:', err));
  }, [user]);

  const handleApplyCoupon = async (codeToApply) => {
    const code = (codeToApply || couponInput).trim();
    if (!code) {
      setCouponError('Please enter a promo code');
      return;
    }

    setValidating(true);
    setCouponError('');
    setCouponSuccess('');

    try {
      const { data } = await axios.post(
        `${API}/api/offers/validate`,
        { code, orderAmount: totalPrice },
        { withCredentials: true }
      );

      if (data.valid) {
        applyCoupon(data.offer);
        setCouponSuccess(data.message || `Code ${data.offer.code} applied`);
        setCouponInput('');
      } else {
        setCouponError(data.message || 'Invalid coupon');
      }
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Could not validate promo code');
    } finally {
      setValidating(false);
    }
  };

  const handleConfirmClear = () => {
    clearCart();
    setIsClearModalOpen(false);
    showToast('Cart cleared', 'info');
  };

  return (
    <div className="py-8 sm:py-10 max-w-5xl mx-auto animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-medium text-paper-ink leading-tight tracking-tight">
            Your meal cart
          </h1>
          <p className="text-xs sm:text-sm text-paper-muted mt-1 font-mono tabular-nums">
            {totalItems} item{totalItems !== 1 ? 's' : ''} • Freshly prepared
          </p>
        </div>

        {cartItems.length > 0 && (
          <button
            onClick={() => setIsClearModalOpen(true)}
            className="text-xs text-[#DC2626] hover:bg-[#DC2626]/5 font-medium px-3 py-1.5 rounded-lg border border-[#DC2626]/20 transition-colors duration-150"
          >
            Clear cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="paper-card text-center py-14 max-w-md mx-auto p-8">
          <div className="w-12 h-12 bg-paper-raised rounded-xl flex items-center justify-center mx-auto mb-4 text-paper-secondary">
            <ShoppingBag size={22} strokeWidth={1.5} />
          </div>
          <h2 className="text-lg font-medium text-paper-ink mb-1.5">Your cart is empty</h2>
          <p className="text-paper-secondary text-sm mb-6">
            Add home-cooked dishes from today's menu to place an order.
          </p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 bg-brand-saffron text-white px-5 py-2.5 rounded-xl font-medium hover:bg-brand-saffronHover transition-colors duration-150 text-sm shadow-xs"
          >
            <span>Browse daily menu</span>
            <ArrowRight size={15} strokeWidth={1.5} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="paper-card divide-y divide-[#1F140E]/[0.08] overflow-hidden">
              {cartItems.map((item) => (
                <div key={item.meal} className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-[200px]">
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop'}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-16 h-16 object-cover rounded-lg border border-[#1F140E]/[0.08] shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-medium text-paper-ink text-base">{item.title}</h3>
                      <p className="font-mono text-xs text-paper-muted tabular-nums mt-0.5">
                        Rs. {item.price} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-[#1F140E]/[0.12] rounded-lg overflow-hidden bg-paper-bg">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.title} quantity`}
                        onClick={() => updateQuantity(item.meal, item.quantity - 1)}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center hover:bg-paper-raised text-paper-secondary transition-colors duration-150"
                      >
                        <Minus size={14} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                      <span className="px-2.5 font-mono text-sm font-medium text-paper-ink min-w-[24px] text-center tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.title} quantity`}
                        onClick={() => updateQuantity(item.meal, item.quantity + 1)}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center hover:bg-paper-raised text-paper-secondary transition-colors duration-150"
                      >
                        <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>

                    <span className="font-mono font-medium text-paper-ink min-w-[74px] text-right text-sm tabular-nums">
                      Rs. {item.price * item.quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => removeFromCart(item.meal)}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-paper-muted hover:text-[#DC2626] hover:bg-[#DC2626]/5 transition-colors duration-150"
                      title="Remove item"
                    >
                      <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm text-brand-saffron font-medium hover:underline pt-1"
            >
              <ArrowLeft size={15} strokeWidth={1.5} />
              <span>Add more dishes</span>
            </Link>
          </div>

          {/* Coupon & Summary Column */}
          <div className="lg:col-span-1 space-y-4">
            <div className="paper-card p-5">
              <div className="flex items-center gap-2 text-paper-ink font-medium text-sm mb-3">
                <Tag size={16} strokeWidth={1.5} className="text-brand-saffron" />
                <span>Discount code</span>
              </div>

              {appliedCoupon ? (
                <div className="bg-brand-basilSoft/50 border border-brand-basil/20 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-brand-basil text-white flex items-center justify-center shrink-0">
                      <Check size={14} strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-xs font-mono font-medium text-paper-ink">{appliedCoupon.code}</p>
                      <p className="text-[11px] text-brand-basilInk font-mono tabular-nums">
                        Saving Rs. {discountAmount}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-medium text-[#DC2626] hover:underline px-2 py-1"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <label htmlFor="coupon-input" className="sr-only">
                    Promo code
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="coupon-input"
                      type="text"
                      placeholder="Code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      aria-invalid={Boolean(couponError)}
                      className="flex-1 h-10 px-3 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg font-mono text-sm text-paper-ink focus:outline-none focus:border-brand-saffron"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      disabled={validating || !couponInput.trim()}
                      className="bg-brand-saffron text-white px-4 h-10 rounded-lg text-xs font-medium hover:bg-brand-saffronHover transition-colors duration-150 disabled:opacity-50"
                    >
                      {validating ? 'Checking…' : 'Apply'}
                    </button>
                  </div>

                  {couponError && <p role="alert" className="text-xs text-[#DC2626]">{couponError}</p>}
                  {couponSuccess && <p role="status" className="text-xs text-brand-basilInk">{couponSuccess}</p>}
                </div>
              )}

              {availableOffers.length > 0 && !appliedCoupon && (
                <div className="mt-4 pt-3 tiffin-divider">
                  <p className="text-xs text-paper-muted mb-2">Available offers</p>
                  <div className="space-y-2">
                    {availableOffers.map((off) => (
                      <button
                        key={off._id}
                        type="button"
                        onClick={() => handleApplyCoupon(off.code)}
                        className="w-full text-left cursor-pointer p-2.5 rounded-xl border border-dashed border-brand-saffron/30 bg-paper-bg hover:bg-paper-raised transition-colors duration-150 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono font-medium text-xs bg-brand-goldSoft text-brand-goldInk px-2 py-0.5 rounded border border-brand-gold/30">
                              {off.code}
                            </span>
                            <span className="font-mono text-xs text-brand-saffron tabular-nums">
                              {off.discountType === 'percentage' ? `${off.discountValue}% off` : `Rs. ${off.discountValue} off`}
                            </span>
                            {off.targetType === 'hostel' && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-paper-secondary bg-paper-raised px-1.5 py-0.5 rounded">
                                <Building2 size={11} strokeWidth={1.5} aria-hidden="true" />
                                {off.targetHostel}
                              </span>
                            )}
                            {off.targetType === 'user' && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-paper-secondary bg-paper-raised px-1.5 py-0.5 rounded">
                                <User size={11} strokeWidth={1.5} aria-hidden="true" />
                                Personal
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-paper-muted mt-1 font-mono tabular-nums">
                            {off.minOrderAmount > 0 ? `Min order Rs. ${off.minOrderAmount}` : 'No minimum order'}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-brand-saffron shrink-0">Apply</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="paper-card p-5 sticky top-24">
              <h2 className="text-base font-medium text-paper-ink mb-4 pb-3 border-b border-[#1F140E]/[0.08]">
                Order summary
              </h2>

              <div className="space-y-2.5 text-sm text-paper-secondary mb-5">
                <div className="flex justify-between">
                  <span>Subtotal ({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
                  <span className="font-mono text-paper-ink tabular-nums">Rs. {totalPrice}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-brand-basilInk">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-mono tabular-nums">-Rs. {discountAmount}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Hostel delivery</span>
                  <span className="font-mono text-xs text-brand-basil font-medium">Free</span>
                </div>

                <div className="flex justify-between pt-3 tiffin-divider text-base font-medium text-paper-ink">
                  <span>Total amount</span>
                  <span className="font-mono text-lg text-paper-ink tabular-nums">Rs. {finalPrice}</span>
                </div>
              </div>

              <div className="bg-paper-raised/70 rounded-xl p-3 mb-5 space-y-1.5 text-xs text-paper-secondary">
                <p className="flex items-center gap-2 text-brand-basilInk">
                  <ShieldCheck size={15} strokeWidth={1.5} className="text-brand-basil shrink-0" />
                  <span>Cash on delivery</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock size={15} strokeWidth={1.5} className="text-brand-saffron shrink-0" />
                  <span>Delivered hot in 30–45 minutes</span>
                </p>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="group w-full flex items-center justify-center gap-2 bg-brand-saffron hover:bg-brand-saffronHover text-white py-3 rounded-xl font-medium transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] text-sm active:scale-[0.98] shadow-xs"
              >
                <span className="tabular-nums">Proceed to checkout (Rs. {finalPrice})</span>
                <ArrowRight size={16} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={handleConfirmClear}
        title="Clear meal cart"
        message="All selected home-cooked meals will be removed from your cart."
        confirmText="Clear cart"
        cancelText="Keep items"
        type="warning"
      />
    </div>
  );
};

export default Cart;
