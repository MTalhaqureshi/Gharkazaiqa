import { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ShieldCheck, CheckCircle2, MapPin, ShoppingBag, ArrowLeft, LogIn, UserPlus, Tag } from 'lucide-react';
import OrderSuccessModal from '../components/OrderSuccessModal';

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const { cartItems, totalPrice, appliedCoupon, discountAmount, finalPrice, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const errorRef = useRef(null);

  const [hostelName, setHostelName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [orderSummary, setOrderSummary] = useState(null);

  useEffect(() => {
    if (user?.hostelDetails) {
      if (user.hostelDetails.hostelName && !hostelName) {
        setHostelName(user.hostelDetails.hostelName);
      }
      if (user.hostelDetails.roomNumber && !roomNumber) {
        setRoomNumber(user.hostelDetails.roomNumber);
      }
    }
  }, [user]);

  const placeOrderHandler = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    if (!hostelName.trim() || !roomNumber.trim()) {
      setError('Please enter both your hostel name and room number');
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }

    try {
      setLoading(true);
      setError('');

      const snapshotTotal = finalPrice;
      const snapshotDiscount = discountAmount;
      const snapshotAddress = { hostelName: hostelName.trim(), roomNumber: roomNumber.trim() };

      const orderItems = cartItems.map((item) => ({
        meal: item.meal,
        quantity: Number(item.quantity) || 1
      }));

      const { data } = await axios.post(
        `${API}/api/orders`,
        {
          orderItems,
          discountCode: appliedCoupon ? appliedCoupon.code : null,
          deliveryAddress: snapshotAddress
        },
        { withCredentials: true }
      );

      setOrderSummary({
        orderId: data._id,
        deliveryAddress: snapshotAddress,
        totalAmount: snapshotTotal,
        discountAmount: snapshotDiscount
      });
      clearCart();
      setPlacedOrderId(data._id);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && !success) {
    return <Navigate to="/menu" replace />;
  }

  return (
    <div className="py-8 sm:py-10 max-w-2xl mx-auto animate-fade-up">
      {success ? (
        <div className="paper-card p-8 text-center">
          <div className="w-12 h-12 bg-brand-basilSoft rounded-xl flex items-center justify-center mx-auto mb-4 text-brand-basil">
            <CheckCircle2 size={24} strokeWidth={1.5} />
          </div>
          <h2 className="text-xl font-medium text-paper-ink mb-2">Order confirmed</h2>
          <p className="text-paper-secondary text-sm mb-4">
            Your meal is being prepared. Payment will be collected in cash upon delivery.
          </p>
          {placedOrderId && (
            <p className="text-xs text-paper-muted mb-6 font-mono">
              Order #{placedOrderId.slice(-6).toUpperCase()}
            </p>
          )}

          <div className="flex justify-center gap-3">
            <Link
              to="/myorders"
              className="bg-brand-saffron text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-brand-saffronHover transition-colors duration-150"
            >
              Track orders
            </Link>
            <Link
              to="/menu"
              className="border border-[#1F140E]/[0.14] text-paper-ink px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-paper-raised transition-colors duration-150"
            >
              Return to menu
            </Link>
          </div>
        </div>
      ) : (
        <div className="paper-card overflow-hidden">
          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1F140E]/[0.08]">
              <h1 className="text-xl font-medium text-paper-ink flex items-center gap-2">
                <ShoppingBag size={18} strokeWidth={1.5} className="text-brand-saffron" />
                <span>Checkout and delivery</span>
              </h1>
              <Link to="/cart" className="text-xs text-paper-muted hover:text-paper-ink flex items-center gap-1 font-medium">
                <ArrowLeft size={14} strokeWidth={1.5} /> Back to cart
              </Link>
            </div>

            {!user ? (
              <div className="bg-paper-raised border border-[#1F140E]/[0.1] rounded-xl p-6 mb-6 text-center">
                <h3 className="font-medium text-paper-ink text-base mb-1">Student account required</h3>
                <p className="text-sm text-paper-secondary mb-5 max-w-sm mx-auto">
                  Sign in with your student account to place your order and track delivery.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => navigate('/login', { state: { from: '/checkout' } })}
                    className="inline-flex items-center gap-1.5 bg-brand-saffron text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-brand-saffronHover transition-colors duration-150"
                  >
                    <LogIn size={16} strokeWidth={1.5} /> Sign in
                  </button>
                  <button
                    onClick={() => navigate('/register', { state: { from: '/checkout' } })}
                    className="inline-flex items-center gap-1.5 bg-paper-card border border-[#1F140E]/[0.14] text-paper-ink px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-paper-bg transition-colors duration-150"
                  >
                    <UserPlus size={16} strokeWidth={1.5} /> Create account
                  </button>
                </div>
              </div>
            ) : null}

            {error && (
              <div
                ref={errorRef}
                role="alert"
                tabIndex={-1}
                className="bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20 p-3.5 rounded-xl text-sm mb-5 focus:outline-none"
              >
                {error}
              </div>
            )}

            {/* Order Items Preview */}
            <div className="mb-6 bg-paper-bg p-4 rounded-xl border border-[#1F140E]/[0.08]">
              <h3 className="text-xs font-medium text-paper-muted mb-2.5">Order items</h3>
              <div className="space-y-2">
                {cartItems.map((item) => (
                  <div key={item.meal} className="flex justify-between items-center text-sm">
                    <span className="text-paper-ink">
                      {item.quantity}x {item.title}
                    </span>
                    <span className="font-mono text-paper-secondary tabular-nums">
                      Rs. {item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {discountAmount > 0 && (
                <div className="mt-3 pt-2.5 tiffin-divider flex justify-between items-center text-sm text-brand-basilInk">
                  <span className="flex items-center gap-1.5">
                    <Tag size={14} strokeWidth={1.5} />
                    <span>Discount ({appliedCoupon?.code})</span>
                  </span>
                  <span className="font-mono tabular-nums">-Rs. {discountAmount}</span>
                </div>
              )}

              <div className="tiffin-divider mt-3 pt-3 flex justify-between font-medium text-base text-paper-ink">
                <span>Total payable</span>
                <span className="font-mono tabular-nums">Rs. {finalPrice}</span>
              </div>
            </div>

            <form onSubmit={placeOrderHandler} className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={16} strokeWidth={1.5} className="text-brand-saffron" />
                <h2 className="font-medium text-paper-ink text-base">Hostel delivery details</h2>
              </div>

              <div>
                <label htmlFor="checkout-hostel" className="block text-xs font-medium text-paper-secondary mb-1">
                  Hostel name or building
                </label>
                <input
                  id="checkout-hostel"
                  type="text"
                  placeholder="Jinnah Hall"
                  value={hostelName}
                  onChange={(e) => setHostelName(e.target.value)}
                  required
                  className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
                />
              </div>

              <div>
                <label htmlFor="checkout-room" className="block text-xs font-medium text-paper-secondary mb-1">
                  Room number
                </label>
                <input
                  id="checkout-room"
                  type="text"
                  placeholder="Room 204"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  required
                  className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
                />
              </div>

              <div className="bg-brand-basilSoft/50 p-3 rounded-xl border border-brand-basil/20 flex items-center gap-2.5 text-xs text-brand-basilInk">
                <ShieldCheck size={16} strokeWidth={1.5} className="text-brand-basil shrink-0" />
                <span>Cash on delivery — pay in cash when your tiffin arrives at your door.</span>
              </div>

              <button
                type="submit"
                disabled={loading || !user}
                className="w-full bg-brand-saffron hover:bg-brand-saffronHover text-white py-3 rounded-xl font-medium text-sm transition-[background-color,transform] duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-98 tabular-nums shadow-xs"
              >
                {loading
                  ? 'Confirming order'
                  : !user
                  ? 'Sign in to place order'
                  : `Place cash on delivery order (Rs. ${finalPrice})`}
              </button>
            </form>
          </div>
        </div>
      )}

      <OrderSuccessModal
        isOpen={success}
        orderId={orderSummary?.orderId || placedOrderId}
        deliveryAddress={orderSummary?.deliveryAddress || { hostelName, roomNumber }}
        totalAmount={orderSummary?.totalAmount || finalPrice}
        discountAmount={orderSummary?.discountAmount || discountAmount}
        onClose={() => setSuccess(false)}
      />
    </div>
  );
};

export default Checkout;
