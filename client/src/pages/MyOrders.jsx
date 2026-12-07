import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MessageSquare, CheckCircle, Clock, XCircle, AlertCircle, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import FeedbackModal from '../components/FeedbackModal';
import ConfirmationModal from '../components/ConfirmationModal';

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

const CancellationTimer = ({ createdAt, onExpired }) => {
  const [timeLeft, setTimeLeft] = useState(() => {
    const elapsed = Date.now() - new Date(createdAt).getTime();
    return Math.max(0, 10 * 60 * 1000 - elapsed);
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = Date.now() - new Date(createdAt).getTime();
      const rem = Math.max(0, 10 * 60 * 1000 - elapsed);
      setTimeLeft(rem);
      if (rem <= 0) {
        clearInterval(timer);
        if (onExpired) onExpired();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [createdAt, onExpired]);

  if (timeLeft <= 0) {
    return (
      <span className="text-xs text-paper-muted">
        Kitchen preparing • 10m window closed
      </span>
    );
  }

  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000);
  const formatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-brand-goldInk bg-brand-goldSoft border border-brand-gold/30 px-2.5 py-1 rounded-md tabular-nums">
      <Clock size={13} strokeWidth={1.5} />
      <span>{formatted} cancel window</span>
    </span>
  );
};

const MyOrders = () => {
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('Changed my mind');
  const [deleteModalOrder, setDeleteModalOrder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(`${API}/api/orders/myorders`, { withCredentials: true });
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const confirmCancelOrder = async () => {
    if (!cancelModalOrder) return;
    try {
      setActionLoading(true);
      const { data } = await axios.put(
        `${API}/api/orders/${cancelModalOrder._id}/cancel`,
        { reason: cancelReason },
        { withCredentials: true }
      );
      showToast(data.message || 'Order cancelled', 'success');
      setCancelModalOrder(null);
      fetchOrders();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel order', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const confirmDeleteOrder = async () => {
    if (!deleteModalOrder) return;
    try {
      setActionLoading(true);
      const { data } = await axios.delete(`${API}/api/orders/${deleteModalOrder._id}`, { withCredentials: true });
      showToast(data.message || 'Order removed from history', 'info');
      setDeleteModalOrder(null);
      fetchOrders();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete order', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-brand-basilSoft text-brand-basilInk border-brand-basil/20';
      case 'Cancelled':
        return 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20';
      case 'Preparing':
      case 'Out for Delivery':
        return 'bg-brand-goldSoft text-brand-goldInk border-brand-gold/30';
      default:
        return 'bg-paper-raised text-paper-secondary border-[#1F140E]/[0.1]';
    }
  };

  const isEligibleToCancel = (order) => {
    if (order.status === 'Cancelled' || order.status === 'Delivered') return false;
    const elapsedMs = Date.now() - new Date(order.createdAt).getTime();
    return elapsedMs < 10 * 60 * 1000;
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm font-medium text-paper-secondary">
        Loading your orders
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-10 max-w-4xl mx-auto animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] sm:text-[34px] font-medium text-paper-ink leading-tight tracking-tight">
            My orders
          </h1>
          <p className="text-sm text-paper-secondary mt-1">
            Track delivery status or cancel within 10 minutes of ordering.
          </p>
        </div>
        <Link
          to="/menu"
          className="text-xs bg-brand-saffron text-white px-4 py-2 rounded-lg font-medium hover:bg-brand-saffronHover transition-colors duration-150 shadow-xs"
        >
          Order more food
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="paper-card p-12 text-center max-w-md mx-auto">
          <ShoppingBag size={28} strokeWidth={1.5} className="mx-auto text-paper-muted mb-3" />
          <h2 className="text-lg font-medium text-paper-ink mb-1.5">No orders found</h2>
          <p className="text-paper-secondary text-sm mb-6">
            You have not placed any meal orders yet.
          </p>
          <Link
            to="/menu"
            className="inline-block bg-brand-saffron text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-brand-saffronHover transition-colors duration-150"
          >
            Explore today's menu
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const canCancel = isEligibleToCancel(order);
            const steps = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];
            const currentStepIdx = steps.indexOf(order.status);
            const progressPercent = currentStepIdx >= 0 ? (currentStepIdx / (steps.length - 1)) * 100 : 0;

            return (
              <div key={order._id} className="paper-card p-5 sm:p-6">
                <div className="flex flex-wrap justify-between items-start gap-3 mb-4 pb-4 border-b border-[#1F140E]/[0.08]">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-paper-muted">
                      <span className="font-mono">#{order._id.slice(-6).toUpperCase()}</span>
                      <span>•</span>
                      <span className="tabular-nums">
                        {new Date(order.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}{' '}
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="font-medium text-paper-ink text-base mt-1">
                      {order.deliveryAddress?.hostelName}{' '}
                      <span className="text-paper-secondary font-normal">
                        (Room {order.deliveryAddress?.roomNumber})
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-medium border ${getStatusBadge(order.status)}`}>
                      {order.status}
                    </span>
                    <p className="font-mono font-medium text-paper-ink text-base mt-1.5 tabular-nums">
                      Rs. {order.totalAmount}
                    </p>
                    {order.discountAmount > 0 && (
                      <span className="font-mono text-[11px] text-brand-basilInk block mt-0.5 tabular-nums">
                        Saved Rs. {order.discountAmount} ({order.discountCode})
                      </span>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div className="mb-4 flex flex-wrap gap-2">
                  {order.items?.map((item, idx) => (
                    <span
                      key={idx}
                      className="bg-paper-raised text-paper-ink px-2.5 py-1 rounded-md text-xs"
                    >
                      {item.quantity}x {item.meal?.title || 'Home dish'}
                    </span>
                  ))}
                </div>

                {/* Live Delivery Stepper */}
                {order.status !== 'Cancelled' && currentStepIdx >= 0 && (
                  <div
                    role="progressbar"
                    aria-valuenow={currentStepIdx + 1}
                    aria-valuemin={1}
                    aria-valuemax={steps.length}
                    aria-label={`Order status: ${order.status}`}
                    className="mb-4 pt-2 pb-1"
                  >
                    <div className="relative flex items-center justify-between">
                      <div className="absolute left-0 right-0 top-2 h-0.5 bg-[#1F140E]/[0.1] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${progressPercent}%` }}
                          className="h-full bg-brand-basil transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        />
                      </div>
                      {steps.map((stepName, sIdx) => {
                        const completed = sIdx <= currentStepIdx;
                        const active = sIdx === currentStepIdx && order.status !== 'Delivered';
                        return (
                          <div key={stepName} className="relative z-10 flex flex-col items-center">
                            <div
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
                                completed
                                  ? 'bg-brand-basil border-brand-basil text-white'
                                  : 'bg-paper-card border-[#1F140E]/[0.2] text-transparent'
                              } ${active ? 'ring-4 ring-brand-basil/20' : ''}`}
                            >
                              <span className="w-1 h-1 rounded-full bg-current" />
                            </div>
                            <span className={`text-[11px] mt-1.5 ${completed ? 'text-paper-ink font-medium' : 'text-paper-muted'}`}>
                              {stepName}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 tiffin-divider">
                  <div>
                    {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                      <CancellationTimer createdAt={order.createdAt} onExpired={fetchOrders} />
                    )}
                    {order.status === 'Cancelled' && (
                      <span className="text-xs text-[#DC2626] inline-flex items-center gap-1.5">
                        <AlertCircle size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>Order cancelled</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelModalOrder(order)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 text-xs text-[#DC2626] font-medium px-3 py-1.5 rounded-lg border border-[#DC2626]/20 hover:bg-[#DC2626]/5 transition-colors duration-150"
                      >
                        <XCircle size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>Cancel order</span>
                      </button>
                    )}

                    {order.status === 'Delivered' && !order.isFeedbackGiven && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsModalOpen(true);
                        }}
                        className="min-h-[38px] inline-flex items-center gap-1.5 bg-brand-saffron text-white px-3.5 py-1.5 rounded-lg text-xs font-medium hover:bg-brand-saffronHover transition-colors duration-150"
                      >
                        <MessageSquare size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>Leave feedback</span>
                      </button>
                    )}

                    {order.isFeedbackGiven && (
                      <span className="inline-flex items-center gap-1 text-brand-basilInk text-xs font-medium bg-brand-basilSoft px-2.5 py-1 rounded-md">
                        <CheckCircle size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>Reviewed</span>
                      </span>
                    )}

                    {(order.status === 'Cancelled' || order.status === 'Delivered') && (
                      <button
                        type="button"
                        onClick={() => setDeleteModalOrder(order)}
                        title="Delete from history"
                        aria-label={`Delete order ${order._id.slice(-6).toUpperCase()}`}
                        className="min-h-[38px] inline-flex items-center gap-1 text-xs text-paper-muted hover:text-[#DC2626] px-2.5 py-1.5 rounded-lg border border-[#1F140E]/[0.12] hover:border-[#DC2626]/30 transition-colors duration-150"
                      >
                        <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        isOpen={!!cancelModalOrder}
        onClose={() => setCancelModalOrder(null)}
        onConfirm={confirmCancelOrder}
        title="Cancel order"
        message={`Cancel order #${cancelModalOrder?._id?.slice(-6)?.toUpperCase()}? Once cancelled, the kitchen stops preparing this meal.`}
        confirmText="Cancel order"
        cancelText="Keep order"
        type="cancel"
        loading={actionLoading}
      >
        <div className="bg-paper-bg border border-[#1F140E]/[0.08] rounded-xl p-3 space-y-2">
          <label htmlFor="cancel-reason" className="block text-xs font-medium text-paper-secondary">Reason (optional)</label>
          <select
            id="cancel-reason"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            className="w-full text-xs bg-paper-card border border-[#1F140E]/[0.14] rounded-lg p-2.5 text-paper-ink focus:outline-none focus:border-brand-saffron"
          >
            <option value="Changed my mind">Changed my mind</option>
            <option value="Ordered wrong meal">Ordered wrong meal</option>
            <option value="Taking too long">Taking too long</option>
            <option value="Eating with friends">Eating outside with friends</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </ConfirmationModal>

      <ConfirmationModal
        isOpen={!!deleteModalOrder}
        onClose={() => setDeleteModalOrder(null)}
        onConfirm={confirmDeleteOrder}
        title="Delete order history"
        message={`Remove order #${deleteModalOrder?._id?.slice(-6)?.toUpperCase()} permanently from your order history?`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        loading={actionLoading}
      />

      {isModalOpen && selectedOrder && (
        <FeedbackModal
          order={selectedOrder}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchOrders();
          }}
        />
      )}
    </div>
  );
};

export default MyOrders;
