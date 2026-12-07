import { useState, useContext, useRef } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useModalFocus } from '../hooks/useModalFocus';
import { X, Star } from 'lucide-react';

const FeedbackModal = ({ order, onClose, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const dialogRef = useRef(null);
  const [formData, setFormData] = useState({
    tasteRating: 5,
    hygieneRating: 5,
    deliveryRating: 5,
    wouldOrderAgain: true,
    comments: ''
  });
  const [loading, setLoading] = useState(false);

  useModalFocus(true, onClose, dialogRef, loading);

  const StarRating = ({ label, value, onChange }) => (
    <div className="flex justify-between items-center mb-3">
      <span className="text-sm text-paper-secondary">{label}</span>
      <div role="group" aria-label={`${label} rating`} className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${star} out of 5 stars for ${label.toLowerCase()}`}
            aria-pressed={value === star}
            className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-paper-raised transition-colors duration-150"
          >
            <Star
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
              className={star <= value ? 'fill-[#F59E0B] text-[#D97706]' : 'text-[#1F140E]/20'}
            />
          </button>
        ))}
      </div>
    </div>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app'}/api/feedback`,
        { ...formData, orderId: order._id },
        { withCredentials: true }
      );
      showToast('Feedback submitted', 'success');
      onSuccess();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit feedback', 'error');
      setLoading(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 bg-[#1F140E]/45 backdrop-blur-xs flex items-center justify-center z-[120] p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-paper-card border border-[#1F140E]/[0.1] rounded-2xl shadow-lg w-full max-w-md p-6 animate-in zoom-in-95 focus:outline-none">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#1F140E]/[0.08]">
          <h2 id="feedback-modal-title" className="text-lg font-medium text-paper-ink">Rate your meal</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-paper-muted hover:text-paper-ink min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-paper-raised transition-colors duration-150"
            aria-label="Close modal"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <StarRating label="Taste" value={formData.tasteRating} onChange={(val) => setFormData({ ...formData, tasteRating: val })} />
          <StarRating label="Hygiene" value={formData.hygieneRating} onChange={(val) => setFormData({ ...formData, hygieneRating: val })} />
          <StarRating label="Delivery" value={formData.deliveryRating} onChange={(val) => setFormData({ ...formData, deliveryRating: val })} />

          <fieldset className="my-4 pt-3 tiffin-divider">
            <legend className="block text-sm text-paper-secondary mb-2">Would you order again?</legend>
            <div className="flex gap-5 text-sm text-paper-ink">
              <label className="flex items-center gap-2 cursor-pointer min-h-[36px]">
                <input type="radio" name="wouldOrderAgain" checked={formData.wouldOrderAgain} onChange={() => setFormData({ ...formData, wouldOrderAgain: true })} className="accent-brand-saffron" />
                Yes
              </label>
              <label className="flex items-center gap-2 cursor-pointer min-h-[36px]">
                <input type="radio" name="wouldOrderAgain" checked={!formData.wouldOrderAgain} onChange={() => setFormData({ ...formData, wouldOrderAgain: false })} className="accent-brand-saffron" />
                No
              </label>
            </div>
          </fieldset>

          <label htmlFor="feedback-comments" className="block text-xs font-medium text-paper-secondary mb-1.5">
            Comments (optional)
          </label>
          <textarea
            id="feedback-comments"
            className="w-full bg-paper-bg border border-[#1F140E]/[0.14] rounded-xl p-3 mb-4 text-sm text-paper-ink focus:outline-none focus:border-brand-saffron"
            rows="2"
            placeholder="Share how the meal tasted or arrived"
            value={formData.comments}
            onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-saffron text-white py-2.5 rounded-xl font-medium text-sm hover:bg-brand-saffronHover transition-colors duration-150 disabled:opacity-50"
          >
            {loading ? 'Submitting' : 'Submit feedback'}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default FeedbackModal;
