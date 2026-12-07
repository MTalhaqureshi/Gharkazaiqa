import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  DollarSign, Utensils, TrendingUp, Package, Star, MessageSquare,
  Users, Trash2, ShieldCheck, ShieldOff, ChefHat, UserCheck, UserX,
  UserPlus, X, Plus, Edit2, CheckCircle, XCircle, Image as ImageIcon,
  LogOut, Shield, ExternalLink, Lock, Mail, Tag, Gift, Building2, User,
  Globe, Loader2, Eye, EyeOff
} from 'lucide-react';
import '../../src/index.css';
import { useModalFocus } from '../../src/hooks/useModalFocus';
import BrandMark from '../../src/components/BrandMark';
import { useSlidingIndicator } from '../../src/components/MotionPrimitives';

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

const INPUT_CLS =
  'w-full px-3 py-2 bg-white border border-[#0F172A]/15 rounded-lg text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#C2410C] focus:ring-1 focus:ring-[#C2410C] transition-colors duration-150';

const LABEL_CLS = 'block text-xs font-medium text-[#475569] mb-1.5';

const ConfirmModal = ({ isOpen, title, message, confirmText = 'Delete', loading = false, onClose, onConfirm }) => {
  const dialogRef = useRef(null);
  useModalFocus(isOpen, onClose, dialogRef, loading);
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-white rounded-xl border border-[#0F172A]/[0.08] shadow-lg max-w-md w-full p-6 relative animate-in zoom-in-95 duration-200 focus:outline-none">
        {!loading && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 text-[#64748B] hover:text-[#0F172A] transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[#F1F5F9]"
            aria-label="Close dialog"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
        <div className="flex items-start gap-3.5 mb-5">
          <div aria-hidden="true" className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-red-50 border border-red-200/70 text-red-600">
            <Trash2 size={18} strokeWidth={1.5} />
          </div>
          <div className="flex-1 pr-6">
            <h3 id="admin-confirm-title" className="text-base font-medium text-[#0F172A] leading-snug">{title}</h3>
            <p className="text-sm text-[#475569] mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#0F172A]/[0.08]">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#475569] bg-[#F1F5F9] hover:bg-[#E2E8F0] transition-colors duration-150 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition-colors duration-150 flex items-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const SAMPLE_IMAGES = [
  { label: 'Biryani', url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop' },
  { label: 'Daal Chawal', url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop' },
  { label: 'Chicken Qeema', url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=800&auto=format&fit=crop' },
  { label: 'Chicken Karahi', url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=800&auto=format&fit=crop' },
  { label: 'Pulao & Raita', url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=800&auto=format&fit=crop' },
];

const RoleBadge = ({ role }) => (
  <span className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize ${
    role === 'admin'
      ? 'bg-[#F1F5F9] text-[#0F172A] border border-[#0F172A]/15'
      : 'bg-[#DCFCE7] text-[#166534]'
  }`}>
    {role}
  </span>
);

const StatusBadge = ({ isActive }) => isActive
  ? <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-[#DCFCE7] text-[#166534]">Active</span>
  : <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700">Suspended</span>;

// ─── Modal to Add/Edit Dish (Daily Menu) ──────────────────────────────────────
const MealModal = ({ isOpen, onClose, onSuccess, chefs, editingMeal }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 300,
    imageUrl: SAMPLE_IMAGES[0].url,
    cook: '',
    isAvailable: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  useModalFocus(isOpen, onClose, dialogRef, loading);

  useEffect(() => {
    if (editingMeal) {
      setFormData({
        title: editingMeal.title || '',
        description: editingMeal.description || '',
        price: editingMeal.price || 300,
        imageUrl: editingMeal.imageUrl || '',
        cook: editingMeal.cook?._id || editingMeal.cook || (chefs[0]?._id || ''),
        isAvailable: editingMeal.isAvailable !== undefined ? editingMeal.isAvailable : true
      });
    } else {
      setFormData({
        title: '',
        description: '',
        price: 300,
        imageUrl: SAMPLE_IMAGES[0].url,
        cook: chefs[0]?._id || '',
        isAvailable: true
      });
    }
  }, [editingMeal, chefs, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.cook) return setError('Please select an assigned chef for this dish.');
    setError('');
    setLoading(true);

    try {
      if (editingMeal) {
        await axios.put(`${API}/api/meals/${editingMeal._id}`, formData, { withCredentials: true });
        onSuccess(`"${formData.title}" updated`);
      } else {
        await axios.post(`${API}/api/meals`, formData, { withCredentials: true });
        onSuccess(`"${formData.title}" added to daily menu`);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save dish');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="meal-modal-title"
      className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={(e) => { if (e.target === e.currentTarget && !loading) onClose(); }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-white rounded-xl border border-[#0F172A]/[0.08] shadow-lg w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 focus:outline-none">
        <div className="flex justify-between items-center px-6 py-4 border-b border-[#0F172A]/[0.08] bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <Utensils className="text-[#475569]" size={18} strokeWidth={1.5} aria-hidden="true" />
            <h2 id="meal-modal-title" className="text-base font-medium text-[#0F172A]">
              {editingMeal ? 'Edit daily menu dish' : 'Add dish to menu'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close meal dialog"
            className="text-[#64748B] hover:text-[#0F172A] transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[#F1F5F9]"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && <div role="alert" className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-sm">{error}</div>}

          <div>
            <label htmlFor="meal-title" className={LABEL_CLS}>Dish title *</label>
            <input
              id="meal-title"
              type="text"
              placeholder="e.g. Chicken Biryani with Raita"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="meal-desc" className={LABEL_CLS}>Description *</label>
            <textarea
              id="meal-desc"
              rows="2"
              placeholder="e.g. Long-grain basmati rice with spiced chicken, mint raita, and fresh salad."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              className={INPUT_CLS}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="meal-price" className={LABEL_CLS}>Price (Rs.) *</label>
              <input
                id="meal-price"
                type="number"
                min="0"
                step="10"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                required
                className={`${INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="meal-cook" className={LABEL_CLS}>Assigned chef *</label>
              <select
                id="meal-cook"
                value={formData.cook}
                onChange={(e) => setFormData({ ...formData, cook: e.target.value })}
                required
                className={INPUT_CLS}
              >
                <option value="">Select chef</option>
                {chefs.map(c => (
                  <option key={c._id} value={c._id}>{c.name} ({c.specialty})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="meal-image-url" className={LABEL_CLS}>Dish image URL</label>
            <input
              id="meal-image-url"
              type="url"
              placeholder="https://..."
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              required
              className={INPUT_CLS}
            />
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-xs text-[#64748B]">Quick photos:</span>
              {SAMPLE_IMAGES.map((img) => (
                <button
                  key={img.label}
                  type="button"
                  onClick={() => setFormData({ ...formData, imageUrl: img.url })}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-colors duration-150 ${
                    formData.imageUrl === img.url
                      ? 'bg-[#FFF7ED] text-[#C2410C] border-[#C2410C]/40 font-medium'
                      : 'bg-[#F1F5F9] text-[#475569] border-transparent hover:border-[#0F172A]/15'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          </div>

          {formData.imageUrl && (
            <div className="rounded-lg overflow-hidden border border-[#0F172A]/[0.08] bg-[#F8FAFC] p-2">
              <p className="text-xs text-[#64748B] mb-1.5 flex items-center gap-1.5">
                <ImageIcon size={14} strokeWidth={1.5} /> Preview
              </p>
              <img
                src={formData.imageUrl}
                alt="Preview"
                className="w-full h-36 object-cover rounded-md"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <input
              type="checkbox"
              id="isAvailableCheckboxAdmin"
              checked={formData.isAvailable}
              onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
              className="w-4 h-4 accent-[#C2410C] rounded"
            />
            <label htmlFor="isAvailableCheckboxAdmin" className="text-sm text-[#0F172A] cursor-pointer">
              Available on today’s menu (visible to customers)
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#0F172A]/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#0F172A]/15 rounded-lg text-[#475569] hover:bg-[#F1F5F9] transition-colors duration-150 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#C2410C] hover:bg-[#9A3412] text-white rounded-lg transition-colors duration-150 text-sm font-medium disabled:opacity-60"
            >
              {loading ? 'Saving…' : (editingMeal ? 'Update dish' : 'Add to menu')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Modal to Add User ─────────────────────────────────────────────────────────
const AddUserModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'customer',
    hostelName: '',
    roomNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const dialogRef = useRef(null);
  useModalFocus(isOpen, onClose, dialogRef, loading);

  if (!isOpen) return null;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axios.post(`${API}/api/admin/users`, formData, { withCredentials: true });
      setFormData({ name: '', email: '', phone: '', password: '', role: 'customer', hostelName: '', roomNumber: '' });
      onSuccess(`User ${formData.name} created`);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-user-title"
      className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={(e) => { if (e.target === e.currentTarget && !loading) onClose(); }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-white rounded-xl border border-[#0F172A]/[0.08] shadow-lg w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 focus:outline-none">
        <div className="flex justify-between items-center px-6 py-4 border-b border-[#0F172A]/[0.08] bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <UserPlus className="text-[#475569]" size={18} strokeWidth={1.5} aria-hidden="true" />
            <h2 id="add-user-title" className="text-base font-medium text-[#0F172A]">Add user</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add user dialog"
            className="text-[#64748B] hover:text-[#0F172A] transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[#F1F5F9]"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && <div role="alert" className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-sm">{error}</div>}

          <div>
            <label htmlFor="add-user-name" className={LABEL_CLS}>Full name *</label>
            <input
              id="add-user-name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="e.g. Ali Khan"
              value={formData.name}
              onChange={handleChange}
              required
              className={INPUT_CLS}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="add-user-email" className={LABEL_CLS}>Email *</label>
              <input
                id="add-user-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="ali@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="add-user-phone" className={LABEL_CLS}>Phone number *</label>
              <input
                id="add-user-phone"
                type="tel"
                inputMode="tel"
                name="phone"
                autoComplete="tel"
                placeholder="03001234567"
                value={formData.phone}
                onChange={handleChange}
                required
                className={`${INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="add-user-pw" className={LABEL_CLS}>Password *</label>
              <div className="relative">
                <input
                  id="add-user-pw"
                  type={showPw ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className={`${INPUT_CLS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  aria-pressed={showPw}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md"
                >
                  {showPw ? <EyeOff size={15} strokeWidth={1.5} aria-hidden="true" /> : <Eye size={15} strokeWidth={1.5} aria-hidden="true" />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="add-user-role" className={LABEL_CLS}>Account role *</label>
              <select
                id="add-user-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={INPUT_CLS}
              >
                <option value="customer">Customer (Student)</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>

          {formData.role === 'customer' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#0F172A]/[0.08]">
              <div>
                <label htmlFor="add-user-hostel" className={LABEL_CLS}>Hostel name</label>
                <input
                  id="add-user-hostel"
                  type="text"
                  name="hostelName"
                  placeholder="e.g. Hostel 30"
                  value={formData.hostelName}
                  onChange={handleChange}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label htmlFor="add-user-room" className={LABEL_CLS}>Room number</label>
                <input
                  id="add-user-room"
                  type="text"
                  name="roomNumber"
                  placeholder="e.g. B-12"
                  value={formData.roomNumber}
                  onChange={handleChange}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#0F172A]/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#0F172A]/15 rounded-lg text-[#475569] hover:bg-[#F1F5F9] transition-colors duration-150 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#C2410C] hover:bg-[#9A3412] text-white rounded-lg transition-colors duration-150 text-sm font-medium disabled:opacity-60"
            >
              {loading ? 'Creating…' : 'Create user'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Modal to Add Chef Profile ────────────────────────────────────────────────
const AddChefModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    bio: '',
    hygieneRating: 5
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  useModalFocus(isOpen, onClose, dialogRef, loading);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await axios.post(`${API}/api/cooks`, formData, { withCredentials: true });
      onSuccess(`Chef profile for ${formData.name} created`);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create chef profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-chef-title"
      className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={(e) => { if (e.target === e.currentTarget && !loading) onClose(); }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-white rounded-xl border border-[#0F172A]/[0.08] shadow-lg w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 focus:outline-none">
        <div className="flex justify-between items-center px-6 py-4 border-b border-[#0F172A]/[0.08] bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <ChefHat className="text-[#475569]" size={18} strokeWidth={1.5} aria-hidden="true" />
            <h2 id="add-chef-title" className="text-base font-medium text-[#0F172A]">Add chef profile</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chef dialog"
            className="text-[#64748B] hover:text-[#0F172A] transition-colors duration-150 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[#F1F5F9]"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div role="alert" className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-sm">{error}</div>}

          <div>
            <label htmlFor="chef-name" className={LABEL_CLS}>Chef name *</label>
            <input
              id="chef-name"
              type="text"
              placeholder="e.g. Aunty Fatima"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="chef-specialty" className={LABEL_CLS}>Specialty *</label>
            <input
              id="chef-specialty"
              type="text"
              placeholder="e.g. Sindhi Biryani, Chicken Qorma"
              value={formData.specialty}
              onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="chef-bio" className={LABEL_CLS}>Bio & experience *</label>
            <textarea
              id="chef-bio"
              rows="3"
              placeholder="Cooking background and kitchen standards."
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="chef-hygiene" className={LABEL_CLS}>Hygiene rating (1–5)</label>
            <input
              id="chef-hygiene"
              type="number"
              step="0.1"
              min="1"
              max="5"
              value={formData.hygieneRating}
              onChange={(e) => setFormData({ ...formData, hygieneRating: Number(e.target.value) })}
              className={`${INPUT_CLS} font-mono tabular-nums`}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#0F172A]/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#0F172A]/15 rounded-lg text-[#475569] hover:bg-[#F1F5F9] transition-colors duration-150 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#C2410C] hover:bg-[#9A3412] text-white rounded-lg transition-colors duration-150 text-sm font-medium disabled:opacity-60"
            >
              {loading ? 'Saving…' : 'Save chef profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Daily Menu Tab ───────────────────────────────────────────────────────────
const MealsTab = () => {
  const [meals, setMeals]                   = useState([]);
  const [chefs, setChefs]                   = useState([]);
  const [loading, setLoading]               = useState(true);
  const [search, setSearch]                 = useState('');
  const [statusFilter, setStatusFilter]     = useState('all');
  const [toast, setToast]                   = useState('');
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [editingMeal, setEditingMeal]       = useState(null);

  const config = { withCredentials: true };

  const [mealToDelete, setMealToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadData = async () => {
    try {
      const [mealsRes, cooksRes] = await Promise.all([
        axios.get(`${API}/api/meals?all=true`, config),
        axios.get(`${API}/api/cooks`)
      ]);
      setMeals(mealsRes.data);
      setChefs(cooksRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const toggleAvailability = async (meal) => {
    try {
      const updatedStatus = !meal.isAvailable;
      await axios.put(`${API}/api/meals/${meal._id}`, { isAvailable: updatedStatus }, config);
      showToast(`"${meal.title}" is now ${updatedStatus ? 'available' : 'unavailable'}`);
      loadData();
    } catch {
      showToast('Error changing dish availability');
    }
  };

  const confirmDeleteMeal = async () => {
    if (!mealToDelete) return;
    try {
      setDeleteLoading(true);
      await axios.delete(`${API}/api/meals/${mealToDelete._id}`, config);
      showToast(`"${mealToDelete.title}" deleted`);
      setMealToDelete(null);
      loadData();
    } catch {
      showToast('Error deleting meal');
    } finally {
      setDeleteLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingMeal(null);
    setIsModalOpen(true);
  };

  const openEditModal = (meal) => {
    setEditingMeal(meal);
    setIsModalOpen(true);
  };

  const filtered = meals.filter(m => {
    const matchStatus = statusFilter === 'all'
      ? true
      : statusFilter === 'available' ? m.isAvailable : !m.isAvailable;
    const matchSearch = m.title?.toLowerCase().includes(search.toLowerCase()) ||
                        m.cook?.name?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const availableCount = meals.filter(m => m.isAvailable).length;

  if (loading) return <div className="text-center py-20 text-sm text-[#64748B]">Loading daily menu…</div>;

  return (
    <div>
      {toast && (
        <div role="status" aria-live="polite" className="fixed top-20 right-4 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-md text-sm transition-opacity duration-150">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-medium text-[#0F172A]">Daily menu dishes</h2>
          <p className="text-sm text-[#64748B] mt-0.5 tabular-nums">
            {meals.length} total dishes · <span className="text-[#15803D] font-medium">{availableCount} active today</span>
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-[#C2410C] hover:bg-[#9A3412] text-white px-4 py-2 rounded-lg font-medium transition-colors duration-150 text-sm"
        >
          <Plus size={16} strokeWidth={1.5} /> Add dish
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#0F172A]/[0.08] p-4 mb-6 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center flex-1">
          <input
            type="text"
            placeholder="Search dish by name or chef…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-[#0F172A]/15 rounded-lg px-3.5 py-2 flex-1 min-w-[200px] focus:outline-none focus:border-[#C2410C] text-sm text-[#0F172A]"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-[#0F172A]/15 rounded-lg px-3.5 py-2 focus:outline-none focus:border-[#C2410C] text-sm text-[#0F172A] bg-white"
          >
            <option value="all">All dishes</option>
            <option value="available">Available only</option>
            <option value="unavailable">Unavailable only</option>
          </select>
          <span className="text-xs font-mono tabular-nums text-[#64748B]">{filtered.length} dish{filtered.length !== 1 ? 'es' : ''}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-[#0F172A]/[0.08] text-sm text-[#64748B]">
            No dishes match your filter. Use “Add dish” above to create one.
          </div>
        )}

        {filtered.map((meal) => (
          <div
            key={meal._id}
            className={`bg-white rounded-xl border border-[#0F172A]/[0.08] overflow-hidden flex flex-col justify-between transition-colors duration-150 ${
              !meal.isAvailable ? 'opacity-65' : ''
            }`}
          >
            <div>
              <div className="relative h-44 w-full bg-[#F1F5F9]">
                <img
                  src={meal.imageUrl}
                  alt={meal.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = SAMPLE_IMAGES[0].url; }}
                />
                <div className="absolute top-3 right-3">
                  <span className="bg-white/95 text-[#0F172A] font-mono font-medium tabular-nums px-2.5 py-1 rounded-md text-xs border border-[#0F172A]/[0.08]">
                    Rs. {meal.price}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3">
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      meal.isAvailable
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[#0F172A]/80 text-white'
                    }`}
                  >
                    {meal.isAvailable ? 'Available' : 'Out of stock'}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-base font-medium text-[#0F172A] mb-1">{meal.title}</h3>
                <p className="text-xs text-[#64748B] mb-2 flex items-center gap-1.5">
                  <ChefHat size={14} strokeWidth={1.5} /> {meal.cook?.name || 'Assigned chef'}
                </p>
                <p className="text-sm text-[#475569] line-clamp-2 leading-relaxed">{meal.description}</p>
              </div>
            </div>

            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#0F172A]/[0.08] flex items-center justify-between text-sm">
              <button
                onClick={() => toggleAvailability(meal)}
                className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors duration-150 ${
                  meal.isAvailable
                    ? 'border-[#0F172A]/15 text-[#475569] hover:bg-white'
                    : 'border-[#15803D]/30 text-[#15803D] hover:bg-[#DCFCE7]/60'
                }`}
                title={meal.isAvailable ? 'Mark out of stock' : 'Mark available'}
              >
                {meal.isAvailable ? <XCircle size={14} strokeWidth={1.5} /> : <CheckCircle size={14} strokeWidth={1.5} />}
                {meal.isAvailable ? 'Hide from menu' : 'Show on menu'}
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(meal)}
                  className="p-2 text-[#475569] hover:text-[#0F172A] hover:bg-white rounded-lg transition-colors duration-150"
                  title="Edit dish"
                >
                  <Edit2 size={15} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => setMealToDelete(meal)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150"
                  title="Delete dish"
                >
                  <Trash2 size={15} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <MealModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(msg) => { showToast(msg); loadData(); }}
        chefs={chefs}
        editingMeal={editingMeal}
      />

      <ConfirmModal
        isOpen={!!mealToDelete}
        title="Delete menu item?"
        message={`Are you sure you want to delete "${mealToDelete?.title}" from today’s menu? Students will no longer see or order this dish.`}
        confirmText="Delete meal"
        loading={deleteLoading}
        onConfirm={confirmDeleteMeal}
        onClose={() => setMealToDelete(null)}
      />
    </div>
  );
};

// ─── Overview tab ─────────────────────────────────────────────────────────────
const OverviewTab = ({ user }) => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0, totalMealsSold: 0, estimatedProfit: 0 });
  const [feedbackStats, setFeedbackStats] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [orderToast, setOrderToast] = useState('');

  useEffect(() => {
    const config = { withCredentials: true };
    Promise.all([
      axios.get(`${API}/api/orders`, config),
      axios.get(`${API}/api/orders/stats`, config),
      axios.get(`${API}/api/feedback/stats`, config),
    ]).then(([o, s, f]) => { setOrders(o.data); setStats(s.data); setFeedbackStats(f.data); });
  }, [user._id]);

  const updateStatus = async (id, status) => {
    await axios.put(`${API}/api/orders/${id}/status`, { status }, { withCredentials: true });
    const { data } = await axios.get(`${API}/api/orders`, { withCredentials: true });
    setOrders(data);
  };

  const confirmDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      setDeleteLoading(true);
      await axios.delete(`${API}/api/orders/${orderToDelete._id || orderToDelete}`, { withCredentials: true });
      const config = { withCredentials: true };
      const [o, s] = await Promise.all([
        axios.get(`${API}/api/orders`, config),
        axios.get(`${API}/api/orders/stats`, config)
      ]);
      setOrders(o.data);
      setStats(s.data);
      setOrderToast('Order removed from history');
      setTimeout(() => setOrderToast(''), 3000);
      setOrderToDelete(null);
    } catch (err) {
      setOrderToast(err.response?.data?.message || 'Failed to delete order');
      setTimeout(() => setOrderToast(''), 3000);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Revenue',     value: `Rs. ${stats.totalRevenue}`,    icon: DollarSign },
          { label: 'Meals sold',  value: stats.totalMealsSold,           icon: Utensils   },
          { label: 'Orders',      value: stats.totalOrders,              icon: Package    },
          { label: 'Est. profit', value: `Rs. ${stats.estimatedProfit}`, icon: TrendingUp },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white p-5 rounded-xl border border-[#0F172A]/[0.08]">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-medium text-[#64748B]">{label}</h3>
              <Icon className="text-[#64748B]" size={16} strokeWidth={1.5} />
            </div>
            <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-2">{value}</p>
          </div>
        ))}
      </div>

      {feedbackStats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-[#0F172A]/[0.08]">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-medium text-[#64748B]">Average taste</h3>
              <Star className="text-[#D97706] fill-[#F59E0B]" size={16} strokeWidth={1.5} />
            </div>
            <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-2">
              {feedbackStats.avgTaste} <span className="text-xs font-sans font-normal text-[#64748B]">/ 5</span>
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#0F172A]/[0.08]">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-medium text-[#64748B]">Average hygiene</h3>
              <Star className="text-[#15803D] fill-[#15803D]" size={16} strokeWidth={1.5} />
            </div>
            <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-2">
              {feedbackStats.avgHygiene} <span className="text-xs font-sans font-normal text-[#64748B]">/ 5</span>
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#0F172A]/[0.08]">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-medium text-[#64748B]">Would order again</h3>
              <TrendingUp className="text-[#C2410C]" size={16} strokeWidth={1.5} />
            </div>
            <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-2">{feedbackStats.wouldOrderAgainPercent}%</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#0F172A]/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#0F172A]/[0.08] bg-[#F8FAFC] flex items-center justify-between">
          <h2 className="text-base font-medium text-[#0F172A]">Recent orders</h2>
          <span className="text-xs font-mono tabular-nums text-[#64748B]">{orders.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#0F172A]/[0.08] text-xs font-medium text-[#64748B]">
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Items</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Status & action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F172A]/[0.06]">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                  <td className="px-5 py-3.5 text-xs font-mono tabular-nums text-[#64748B]">#{o._id.slice(-6)}</td>
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-[#0F172A]">{o.customer?.name}</span>
                    <span className="block text-xs text-[#64748B]">{o.deliveryAddress?.hostelName}</span>
                  </td>
                  <td className="px-5 py-3.5 text-[#475569]">
                    {o.items.map((i, idx) => <div key={idx}>{i.meal?.title} <span className="font-mono text-xs text-[#64748B]">x{i.quantity}</span></div>)}
                  </td>
                  <td className="px-5 py-3.5 font-mono font-medium tabular-nums text-[#0F172A]">Rs. {o.totalAmount}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o._id, e.target.value)}
                        className="bg-[#F1F5F9] border border-[#0F172A]/15 px-2.5 py-1 rounded-md text-xs text-[#0F172A] focus:outline-none focus:border-[#C2410C]"
                      >
                        {['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'].map(s => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      {(o.status === 'Delivered' || o.status === 'Cancelled') && (
                        <button
                          onClick={() => setOrderToDelete(o)}
                          title="Delete completed or cancelled order"
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150"
                        >
                          <Trash2 size={15} strokeWidth={1.5} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!orderToDelete}
        title="Delete order record?"
        message={`Are you sure you want to delete order #${orderToDelete?._id?.slice(-6)?.toUpperCase()}? This removes it from system order history.`}
        confirmText="Delete order"
        loading={deleteLoading}
        onConfirm={confirmDeleteOrder}
        onClose={() => setOrderToDelete(null)}
      />

      {orderToast && (
        <div role="status" aria-live="polite" className="fixed top-20 right-4 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-md text-sm">
          {orderToast}
        </div>
      )}

      {feedbackStats?.recentFeedbacks?.length > 0 && (
        <div className="bg-white rounded-xl border border-[#0F172A]/[0.08] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#0F172A]/[0.08] bg-[#F8FAFC] flex items-center gap-2.5">
            <MessageSquare className="text-[#475569]" size={16} strokeWidth={1.5} />
            <h2 className="text-base font-medium text-[#0F172A]">Recent feedback</h2>
          </div>
          <div className="divide-y divide-[#0F172A]/[0.06]">
            {feedbackStats.recentFeedbacks.map((fb, idx) => (
              <div key={idx} className="px-6 py-4 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">{fb.customer?.name}</p>
                  <p className="text-sm text-[#475569] mt-0.5">“{fb.comments || 'No comment'}”</p>
                </div>
                <div className="flex gap-4 text-xs font-mono tabular-nums">
                  <span className="text-[#D97706]">Taste {fb.tasteRating}/5</span>
                  <span className="text-[#15803D]">Hygiene {fb.hygieneRating}/5</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Users tab ────────────────────────────────────────────────────────────────
const UsersTab = ({ currentUser }) => {
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [toast, setToast]           = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const config = { withCredentials: true };

  const fetchUsers = async () => {
    const { data } = await axios.get(`${API}/api/admin/users`, config);
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const toggleStatus = async (u) => {
    await axios.put(`${API}/api/admin/users/${u._id}`, { isActive: !u.isActive }, config);
    showToast(`${u.name} ${!u.isActive ? 'activated' : 'suspended'}`);
    fetchUsers();
  };

  const changeRole = async (u, role) => {
    await axios.put(`${API}/api/admin/users/${u._id}`, { role }, config);
    showToast(`${u.name} role updated to ${role}`);
    fetchUsers();
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      setDeleteLoading(true);
      await axios.delete(`${API}/api/admin/users/${userToDelete._id}`, config);
      showToast(`${userToDelete.name} deleted`);
      setUserToDelete(null);
      fetchUsers();
    } catch {
      showToast('Error deleting user');
    } finally {
      setDeleteLoading(false);
    }
  };

  const filtered = users.filter(u => {
    const matchRole   = roleFilter === 'all' || u.role === roleFilter;
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                        u.email.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const counts = {
    total:    users.length,
    customer: users.filter(u => u.role === 'customer').length,
    admin:    users.filter(u => u.role === 'admin').length,
    active:   users.filter(u => u.isActive).length,
    inactive: users.filter(u => !u.isActive).length,
  };

  if (loading) return <div className="text-center py-20 text-sm text-[#64748B]">Loading users…</div>;

  return (
    <div>
      {toast && (
        <div role="status" aria-live="polite" className="fixed top-20 right-4 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-md text-sm">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total users', value: counts.total,    icon: Users       },
          { label: 'Customers',   value: counts.customer, icon: UserCheck   },
          { label: 'Admins',      value: counts.admin,    icon: ShieldCheck },
          { label: 'Active',      value: counts.active,   icon: UserCheck   },
          { label: 'Suspended',   value: counts.inactive, icon: UserX       },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white p-4 rounded-xl border border-[#0F172A]/[0.08]">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#64748B]">{label}</p>
              <Icon size={15} strokeWidth={1.5} className="text-[#64748B]" />
            </div>
            <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-1.5">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#0F172A]/[0.08] p-4 mb-6 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center flex-1">
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-[#0F172A]/15 rounded-lg px-3.5 py-2 flex-1 min-w-[200px] focus:outline-none focus:border-[#C2410C] text-sm"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-[#0F172A]/15 rounded-lg px-3.5 py-2 focus:outline-none focus:border-[#C2410C] text-sm bg-white"
          >
            <option value="all">All roles</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>
          <span className="text-xs font-mono tabular-nums text-[#64748B]">{filtered.length} user{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-[#C2410C] hover:bg-[#9A3412] text-white px-4 py-2 rounded-lg font-medium transition-colors duration-150 text-sm"
        >
          <UserPlus size={16} strokeWidth={1.5} /> Add user
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#0F172A]/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#0F172A]/[0.08] bg-[#F8FAFC] text-xs text-[#64748B]">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F172A]/[0.06]">
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center py-10 text-[#64748B]">No users found.</td></tr>
              )}
              {filtered.map((u) => {
                const isSelf = u._id === currentUser._id;
                return (
                  <tr key={u._id} className={`hover:bg-[#F8FAFC] transition-colors duration-150 ${!u.isActive ? 'opacity-60' : ''}`}>
                    <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                      {u.name}
                      {isSelf && <span className="ml-2 text-xs text-[#64748B] font-normal">(you)</span>}
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">{u.email}</td>
                    <td className="px-5 py-3.5 text-[#475569] font-mono tabular-nums text-xs">{u.phone}</td>
                    <td className="px-5 py-3.5">
                      {isSelf ? (
                        <RoleBadge role={u.role} />
                      ) : (
                        <select
                          value={u.role}
                          onChange={(e) => changeRole(u, e.target.value)}
                          className="border border-[#0F172A]/15 rounded-md px-2 py-1 text-xs bg-white focus:outline-none focus:border-[#C2410C]"
                        >
                          <option value="customer">customer</option>
                          <option value="admin">admin</option>
                        </select>
                      )}
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge isActive={u.isActive} /></td>
                    <td className="px-5 py-3.5 text-[#64748B] font-mono tabular-nums text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isSelf ? (
                          <>
                            <button
                              onClick={() => toggleStatus(u)}
                              title={u.isActive ? 'Suspend user' : 'Activate user'}
                              className={`p-1.5 rounded-lg transition-colors duration-150 ${
                                u.isActive
                                  ? 'text-[#475569] hover:bg-[#F1F5F9]'
                                  : 'text-[#15803D] hover:bg-[#DCFCE7]'
                              }`}
                            >
                              {u.isActive ? <ShieldOff size={15} strokeWidth={1.5} /> : <ShieldCheck size={15} strokeWidth={1.5} />}
                            </button>
                            <button
                              onClick={() => setUserToDelete(u)}
                              title="Delete user"
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors duration-150"
                            >
                              <Trash2 size={15} strokeWidth={1.5} />
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-[#94A3B8]">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={(msg) => { showToast(msg); fetchUsers(); }}
      />

      <ConfirmModal
        isOpen={!!userToDelete}
        title="Delete user account?"
        message={`Are you sure you want to delete ${userToDelete?.name} (${userToDelete?.email})? This action cannot be undone.`}
        confirmText="Delete user"
        loading={deleteLoading}
        onConfirm={confirmDeleteUser}
        onClose={() => setUserToDelete(null)}
      />
    </div>
  );
};

// ─── Chefs Tab ────────────────────────────────────────────────────────────────
const ChefsTab = () => {
  const [chefs, setChefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [chefToDelete, setChefToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchChefs = async () => {
    try {
      const { data } = await axios.get(`${API}/api/cooks`);
      setChefs(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchChefs(); }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const confirmDeleteChef = async () => {
    if (!chefToDelete) return;
    try {
      setDeleteLoading(true);
      await axios.delete(`${API}/api/cooks/${chefToDelete._id}`, { withCredentials: true });
      showToast(`Chef profile for ${chefToDelete.name} deleted`);
      setChefToDelete(null);
      fetchChefs();
    } catch {
      showToast('Error deleting chef profile');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-sm text-[#64748B]">Loading chefs…</div>;

  return (
    <div>
      {toast && (
        <div role="status" aria-live="polite" className="fixed top-20 right-4 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-md text-sm">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-medium text-[#0F172A]">Chef profiles</h2>
          <p className="text-sm text-[#64748B] mt-0.5">
            Shown publicly on Our Cooks and menu dishes. Chefs do not have login accounts.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-[#C2410C] hover:bg-[#9A3412] text-white px-4 py-2 rounded-lg font-medium transition-colors duration-150 text-sm"
        >
          <Plus size={16} strokeWidth={1.5} /> Add chef profile
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {chefs.length === 0 && (
          <div className="col-span-2 text-center py-12 bg-white rounded-xl border border-[#0F172A]/[0.08] text-sm text-[#64748B]">
            No chef profiles yet. Use “Add chef profile” above to add one.
          </div>
        )}
        {chefs.map((chef) => (
          <div key={chef._id} className="bg-white rounded-xl border border-[#0F172A]/[0.08] p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#F1F5F9] rounded-lg flex items-center justify-center text-[#475569]">
                    <ChefHat size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-[#0F172A]">{chef.name}</h3>
                    <p className="text-xs text-[#C2410C] mt-0.5">{chef.specialty}</p>
                  </div>
                </div>
                <button
                  onClick={() => setChefToDelete(chef)}
                  title="Delete chef"
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors duration-150"
                >
                  <Trash2 size={15} strokeWidth={1.5} />
                </button>
              </div>
              <p className="text-[#475569] text-sm mb-4 leading-relaxed">{chef.bio}</p>
            </div>
            <div className="flex items-center justify-between text-xs text-[#64748B] pt-3 border-t border-[#0F172A]/[0.08]">
              <span className="flex items-center gap-1.5 font-mono tabular-nums text-[#15803D]">
                <Star size={14} strokeWidth={1.5} className="fill-[#15803D]" /> Hygiene {chef.hygieneRating}/5
              </span>
              <span className="font-mono tabular-nums">Added {new Date(chef.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

      <AddChefModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={(msg) => { showToast(msg); fetchChefs(); }}
      />

      <ConfirmModal
        isOpen={!!chefToDelete}
        title="Delete chef profile?"
        message={`Are you sure you want to delete "${chefToDelete?.name}"? Dishes assigned to this chef will need reassignment.`}
        confirmText="Delete chef"
        loading={deleteLoading}
        onConfirm={confirmDeleteChef}
        onClose={() => setChefToDelete(null)}
      />
    </div>
  );
};

// ─── Modal to Add/Edit Discount Offer ─────────────────────────────────────────
const OfferModal = ({ isOpen, onClose, onSuccess, editingOffer }) => {
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'flat',
    discountValue: 50,
    minOrderAmount: 300,
    maxDiscount: '',
    endDate: '',
    isActive: true,
    targetType: 'all',
    targetHostel: '',
    targetUserEmails: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  useModalFocus(isOpen, onClose, dialogRef, loading);

  useEffect(() => {
    if (editingOffer) {
      setFormData({
        code: editingOffer.code || '',
        title: editingOffer.title || '',
        description: editingOffer.description || '',
        discountType: editingOffer.discountType || 'flat',
        discountValue: editingOffer.discountValue || 50,
        minOrderAmount: editingOffer.minOrderAmount || 0,
        maxDiscount: editingOffer.maxDiscount || '',
        endDate: editingOffer.endDate ? editingOffer.endDate.slice(0, 10) : '',
        isActive: editingOffer.isActive !== undefined ? editingOffer.isActive : true,
        targetType: editingOffer.targetType || 'all',
        targetHostel: editingOffer.targetHostel || '',
        targetUserEmails: editingOffer.targetUserEmails ? editingOffer.targetUserEmails.join(', ') : ''
      });
    } else {
      setFormData({
        code: '',
        title: '',
        description: '',
        discountType: 'flat',
        discountValue: 50,
        minOrderAmount: 300,
        maxDiscount: '',
        endDate: '',
        isActive: true,
        targetType: 'all',
        targetHostel: '',
        targetUserEmails: ''
      });
    }
    setError('');
  }, [editingOffer, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        code: formData.code.toUpperCase().trim(),
        title: formData.title.trim(),
        description: formData.description.trim(),
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        minOrderAmount: Number(formData.minOrderAmount) || 0,
        maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : null,
        endDate: formData.endDate ? new Date(formData.endDate) : null,
        isActive: formData.isActive,
        targetType: formData.targetType,
        targetHostel: formData.targetHostel.trim(),
        targetUserEmails: formData.targetUserEmails
      };

      const config = { withCredentials: true };

      if (editingOffer) {
        await axios.put(`${API}/api/offers/${editingOffer._id}`, payload, config);
        onSuccess('Offer updated');
      } else {
        await axios.post(`${API}/api/offers`, payload, config);
        onSuccess('Discount offer created');
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={(e) => { if (e.target === e.currentTarget && !loading) onClose(); }}
    >
      <div ref={dialogRef} tabIndex={-1} className="bg-white rounded-xl border border-[#0F172A]/[0.08] shadow-lg w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 focus:outline-none">
        <div className="bg-[#F8FAFC] border-b border-[#0F172A]/[0.08] px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <Tag size={18} strokeWidth={1.5} className="text-[#475569]" aria-hidden="true" />
            <h2 id="offer-modal-title" className="text-base font-medium text-[#0F172A]">
              {editingOffer ? 'Edit discount offer' : 'Create discount offer'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer dialog"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors duration-150"
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && <div role="alert" className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-sm">{error}</div>}

          {!editingOffer && (
            <div className="bg-[#F8FAFC] border border-[#0F172A]/[0.08] rounded-lg p-3">
              <span className="text-xs font-medium text-[#475569] block mb-2">Quick presets</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, code: 'WELCOME50', title: 'Welcome Rs. 50 off', discountType: 'flat', discountValue: 50, minOrderAmount: 300, targetType: 'all' })}
                  className="text-xs bg-white border border-[#0F172A]/15 text-[#0F172A] px-2.5 py-1 rounded-md hover:bg-[#F1F5F9] font-medium transition-colors duration-150"
                >
                  Flat Rs. 50 (All)
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, code: 'HOSTEL30', title: 'Hostel 30 Rs. 50 off', discountType: 'flat', discountValue: 50, minOrderAmount: 300, targetType: 'hostel', targetHostel: 'Hostel 30' })}
                  className="inline-flex items-center gap-1.5 text-xs bg-white border border-[#0F172A]/15 text-[#0F172A] px-2.5 py-1 rounded-md hover:bg-[#F1F5F9] font-medium transition-colors duration-150"
                >
                  <Building2 size={12} strokeWidth={1.5} /> Hostel 30 only
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, code: 'VIP20', title: 'VIP student 20% off', discountType: 'percentage', discountValue: 20, minOrderAmount: 300, targetType: 'user', targetUserEmails: 'hamza@student.com' })}
                  className="inline-flex items-center gap-1.5 text-xs bg-white border border-[#0F172A]/15 text-[#0F172A] px-2.5 py-1 rounded-md hover:bg-[#F1F5F9] font-medium transition-colors duration-150"
                >
                  <User size={12} strokeWidth={1.5} /> Specific student
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Promo code *</label>
              <input
                type="text"
                placeholder="e.g. WELCOME50"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                required
                className={`${INPUT_CLS} font-mono font-medium`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Discount type *</label>
              <select
                value={formData.discountType}
                onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                className={INPUT_CLS}
              >
                <option value="flat">Flat amount (Rs.)</option>
                <option value="percentage">Percentage (%)</option>
              </select>
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Offer title *</label>
            <input
              type="text"
              placeholder="e.g. Flat Rs. 50 off for Hostel 30 students"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label className={LABEL_CLS}>Description / terms</label>
            <textarea
              rows="2"
              placeholder="e.g. Valid on orders above Rs. 300 for students in Hostel 30."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          {/* Target Audience Controls */}
          <div className="bg-[#F8FAFC] border border-[#0F172A]/[0.08] rounded-lg p-4 space-y-3">
            <label className={LABEL_CLS}>
              Target audience *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'all', label: 'All students', desc: 'Visible to everyone' },
                { id: 'hostel', label: 'Specific hostel', desc: 'e.g. Hostel 30 only' },
                { id: 'user', label: 'Specific students', desc: 'Selected emails' }
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, targetType: t.id })}
                  className={`p-2.5 rounded-lg border text-left transition-colors duration-150 ${
                    formData.targetType === t.id
                      ? 'border-[#C2410C] bg-[#FFF7ED] text-[#0F172A]'
                      : 'border-[#0F172A]/15 bg-white text-[#475569] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <p className="text-xs font-medium">{t.label}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">{t.desc}</p>
                </button>
              ))}
            </div>

            {formData.targetType === 'hostel' && (
              <div className="pt-2">
                <label className={LABEL_CLS}>Target hostel name *</label>
                <input
                  type="text"
                  placeholder="e.g. Hostel 30, Jinnah Hall"
                  value={formData.targetHostel}
                  onChange={(e) => setFormData({ ...formData, targetHostel: e.target.value })}
                  required={formData.targetType === 'hostel'}
                  className={INPUT_CLS}
                />
                <p className="text-xs text-[#64748B] mt-1.5">
                  Only students registered under this hostel can view and apply this code.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-xs text-[#64748B]">Quick fill:</span>
                  {['Hostel 30', 'Jinnah Hostel', 'Hostel 23', 'Sir Syed Hall'].map(h => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setFormData({ ...formData, targetHostel: h })}
                      className="text-xs bg-white text-[#475569] border border-[#0F172A]/15 px-2 py-0.5 rounded-md hover:bg-[#F1F5F9] transition-colors duration-150"
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {formData.targetType === 'user' && (
              <div className="pt-2">
                <label className={LABEL_CLS}>Target student email(s) *</label>
                <input
                  type="text"
                  placeholder="e.g. hamza@student.com, talha123@gmail.com"
                  value={formData.targetUserEmails}
                  onChange={(e) => setFormData({ ...formData, targetUserEmails: e.target.value })}
                  required={formData.targetType === 'user'}
                  className={INPUT_CLS}
                />
                <p className="text-xs text-[#64748B] mt-1.5">
                  Only students with these email addresses can view and apply this offer. Separate multiple emails with commas.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLS}>
                {formData.discountType === 'percentage' ? 'Percentage (%) *' : 'Discount (Rs.) *'}
              </label>
              <input
                type="number"
                min="1"
                max={formData.discountType === 'percentage' ? '100' : '5000'}
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                required
                className={`${INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Min order (Rs.)</label>
              <input
                type="number"
                min="0"
                step="10"
                value={formData.minOrderAmount}
                onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                className={`${INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            {formData.discountType === 'percentage' && (
              <div>
                <label className={LABEL_CLS}>Max cap (Rs.)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 150"
                  value={formData.maxDiscount}
                  onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                  className={`${INPUT_CLS} font-mono tabular-nums`}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Expiry date (optional)</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#C2410C] rounded"
                />
                <span>Active and visible</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#0F172A]/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#0F172A]/15 text-[#475569] hover:bg-[#F1F5F9] font-medium text-sm transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white font-medium text-sm transition-colors duration-150 disabled:opacity-50"
            >
              {loading ? 'Saving…' : editingOffer ? 'Update offer' : 'Create offer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Offers tab ───────────────────────────────────────────────────────────────
const OffersTab = ({ currentUser }) => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [offerToDelete, setOfferToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchOffers = async () => {
    try {
      const { data } = await axios.get(`${API}/api/offers/all`, { withCredentials: true });
      setOffers(data);
    } catch (err) {
      console.error('Failed to fetch offers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, [currentUser._id]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const toggleStatus = async (offer) => {
    try {
      await axios.put(
        `${API}/api/offers/${offer._id}`,
        { isActive: !offer.isActive },
        { withCredentials: true }
      );
      showToast(`Offer ${offer.code} is now ${!offer.isActive ? 'active' : 'inactive'}`);
      fetchOffers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update offer status');
    }
  };

  const confirmDeleteOffer = async () => {
    if (!offerToDelete) return;
    try {
      setDeleteLoading(true);
      await axios.delete(`${API}/api/offers/${offerToDelete._id}`, { withCredentials: true });
      showToast(`Discount offer ${offerToDelete.code} deleted`);
      setOfferToDelete(null);
      fetchOffers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete offer');
    } finally {
      setDeleteLoading(false);
    }
  };

  const activeCount = offers.filter(o => o.isActive).length;
  const totalClaims = offers.reduce((acc, o) => acc + (o.timesUsed || 0), 0);

  return (
    <div>
      {toast && (
        <div role="status" aria-live="polite" className="fixed top-20 right-4 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-md text-sm">
          {toast}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-[#0F172A]/[0.08]">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-medium text-[#64748B]">Total offers</h3>
            <Tag size={16} strokeWidth={1.5} className="text-[#64748B]" />
          </div>
          <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-2">{offers.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-[#0F172A]/[0.08]">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-medium text-[#64748B]">Active offers</h3>
            <CheckCircle size={16} strokeWidth={1.5} className="text-[#15803D]" />
          </div>
          <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-2">{activeCount}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-[#0F172A]/[0.08]">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-medium text-[#64748B]">Total claims</h3>
            <Gift size={16} strokeWidth={1.5} className="text-[#64748B]" />
          </div>
          <p className="text-2xl font-medium font-mono tabular-nums text-[#0F172A] mt-2">{totalClaims}</p>
        </div>
      </div>

      {/* Table Header & Add Button */}
      <div className="bg-white rounded-xl border border-[#0F172A]/[0.08] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#0F172A]/[0.08] bg-[#F8FAFC] flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-base font-medium text-[#0F172A]">Discount offers & coupons</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Promotions visible to eligible students across Home, Menu, and Checkout.
            </p>
          </div>
          <button
            onClick={() => { setEditingOffer(null); setIsModalOpen(true); }}
            className="flex items-center gap-2 bg-[#C2410C] hover:bg-[#9A3412] text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors duration-150"
          >
            <Plus size={16} strokeWidth={1.5} />
            Create offer
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-sm text-[#64748B]">Loading offers…</div>
        ) : offers.length === 0 ? (
          <div className="text-center py-16 p-6">
            <Tag size={28} strokeWidth={1.5} className="mx-auto text-[#94A3B8] mb-2" />
            <h3 className="font-medium text-[#0F172A] text-sm">No discount offers yet</h3>
            <p className="text-xs text-[#64748B] mt-1">Click “Create offer” above to launch a student discount.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#0F172A]/[0.08] bg-[#F8FAFC] text-xs text-[#64748B]">
                  <th className="px-5 py-3 font-medium">Promo code</th>
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Audience</th>
                  <th className="px-5 py-3 font-medium">Discount</th>
                  <th className="px-5 py-3 font-medium">Min order</th>
                  <th className="px-5 py-3 font-medium">Claims</th>
                  <th className="px-5 py-3 font-medium">Expiry</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F172A]/[0.06]">
                {offers.map((offer) => (
                  <tr key={offer._id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium">
                      <span className="bg-[#FEF3C7] text-[#92400E] px-2.5 py-1 rounded-md border border-[#F59E0B]/30">
                        {offer.code}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#0F172A]">{offer.title}</p>
                      {offer.description && <p className="text-xs text-[#64748B] mt-0.5">{offer.description}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {offer.targetType === 'hostel' ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] bg-[#F1F5F9] border border-[#0F172A]/15 px-2.5 py-1 rounded-md">
                          <Building2 size={12} strokeWidth={1.5} /> {offer.targetHostel || 'Hostel'}
                        </span>
                      ) : offer.targetType === 'user' ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#9A3412] bg-[#FFF7ED] border border-[#C2410C]/25 px-2.5 py-1 rounded-md" title={offer.targetUserEmails?.join(', ')}>
                          <User size={12} strokeWidth={1.5} />
                          {offer.targetUserEmails?.length > 1 ? `${offer.targetUserEmails.length} students` : (offer.targetUserEmails?.[0] || 'Specific user')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#475569] bg-[#F1F5F9] px-2.5 py-1 rounded-md">
                          <Globe size={12} strokeWidth={1.5} /> All students
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums font-medium text-[#15803D]">
                      {offer.discountType === 'percentage' ? `${offer.discountValue}% off` : `Rs. ${offer.discountValue} off`}
                      {offer.maxDiscount && <span className="block text-[11px] text-[#64748B] font-normal">Cap Rs. {offer.maxDiscount}</span>}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-xs text-[#475569]">
                      {offer.minOrderAmount > 0 ? `Rs. ${offer.minOrderAmount}` : 'None'}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-xs text-[#475569]">
                      {offer.timesUsed || 0} uses
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-xs text-[#64748B]">
                      {offer.endDate ? new Date(offer.endDate).toLocaleDateString() : 'No expiry'}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => toggleStatus(offer)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors duration-150 ${
                          offer.isActive
                            ? 'bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0]'
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {offer.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setEditingOffer(offer); setIsModalOpen(true); }}
                          title="Edit offer"
                          className="p-1.5 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-colors duration-150"
                        >
                          <Edit2 size={15} strokeWidth={1.5} />
                        </button>
                        <button
                          onClick={() => setOfferToDelete(offer)}
                          title="Delete offer"
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150"
                        >
                          <Trash2 size={15} strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <OfferModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(msg) => { showToast(msg); fetchOffers(); }}
        editingOffer={editingOffer}
      />

      <ConfirmModal
        isOpen={!!offerToDelete}
        title="Delete discount offer?"
        message={`Are you sure you want to delete discount code "${offerToDelete?.code}"? Students will no longer be able to view or apply it.`}
        confirmText="Delete offer"
        loading={deleteLoading}
        onConfirm={confirmDeleteOffer}
        onClose={() => setOfferToDelete(null)}
      />
    </div>
  );
};

// ─── Main Admin Portal App ────────────────────────────────────────────────────
export default function AdminApp() {
  const [admin, setAdmin] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [tab, setTab] = useState('overview');
  const { containerRef: tablistRef, setItemRef: setTabRef, indicator: tabIndicator } = useSlidingIndicator(tab, [!!admin]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const loginErrorRef = useRef(null);

  useEffect(() => {
    const verifyAdminSession = async () => {
      let cached = null;
      try {
        cached = JSON.parse(localStorage.getItem('adminPortalUser'));
      } catch {
        localStorage.removeItem('adminPortalUser');
      }
      if (!cached) {
        setAuthChecking(false);
        return;
      }
      try {
        const { data } = await axios.get(`${API}/api/auth/me`, { withCredentials: true });
        if (data.role !== 'admin') {
          localStorage.removeItem('adminPortalUser');
          setAdmin(null);
        } else {
          const safeAdmin = { _id: data._id, name: data.name, email: data.email, role: data.role };
          localStorage.setItem('adminPortalUser', JSON.stringify(safeAdmin));
          setAdmin(safeAdmin);
        }
      } catch {
        localStorage.removeItem('adminPortalUser');
        setAdmin(null);
      } finally {
        setAuthChecking(false);
      }
    };
    verifyAdminSession();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/auth/login`, { email, password }, { withCredentials: true });
      if (data.role !== 'admin') {
        setLoginError('Access denied. This portal is strictly for administrators.');
        return;
      }
      const safeAdmin = { _id: data._id, name: data.name, email: data.email, role: data.role };
      localStorage.setItem('adminPortalUser', JSON.stringify(safeAdmin));
      setAdmin(safeAdmin);
      setPassword('');
    } catch (err) {
      const msg = !err.response
        ? 'Cannot reach the deployed backend server. Please try again.'
        : err.response.data?.message || 'Login failed. Check your credentials.';
      setLoginError(msg);
      requestAnimationFrame(() => loginErrorRef.current?.focus());
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/api/auth/logout`, {}, { withCredentials: true });
    } catch {
      // Ignore network errors during logout cleanup
    }
    localStorage.removeItem('adminPortalUser');
    setAdmin(null);
  };

  const tabs = [
    { id: 'overview', label: 'Overview',       icon: TrendingUp },
    { id: 'menu',     label: 'Daily menu',     icon: Utensils   },
    { id: 'offers',   label: 'Offers',         icon: Tag        },
    { id: 'users',    label: 'Users',          icon: Users      },
    { id: 'chefs',    label: 'Chef profiles',  icon: ChefHat    },
  ];

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center font-sans text-sm text-[#64748B]">
        Verifying admin session…
      </div>
    );
  }

  // ── Render: Not Logged In ──
  if (!admin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center px-4 font-sans text-[#0F172A]">
        <div className="w-full max-w-md bg-white rounded-xl border border-[#0F172A]/[0.08] overflow-hidden shadow-xs">
          <div className="px-8 pt-8 pb-6 border-b border-[#0F172A]/[0.08]">
            <div className="flex items-center gap-2.5 mb-3">
              <BrandMark size={28} />
              <span className="text-xs font-medium text-[#64748B]">Admin Portal</span>
            </div>
            <h1 className="text-xl font-medium text-[#0F172A]">Ghar Ka Zaiqa</h1>
            <p className="text-sm text-[#64748B] mt-1">Sign in to manage daily menus, orders, users, and coupons.</p>
          </div>

          <form onSubmit={handleLogin} className="p-8 space-y-4">
            {loginError && (
              <div
                ref={loginErrorRef}
                role="alert"
                tabIndex={-1}
                className="bg-red-50 text-red-700 border border-red-200 p-3 rounded-lg text-sm focus:outline-none"
              >
                {loginError}
              </div>
            )}

            <div>
              <label htmlFor="admin-login-email" className={LABEL_CLS}>Admin email</label>
              <div className="relative">
                <Mail size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  id="admin-login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@gharkazaiqa.com"
                  className="w-full h-11 pl-9 pr-3.5 border border-[#0F172A]/15 rounded-lg focus:outline-none focus:border-[#C2410C] text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-login-password" className={LABEL_CLS}>Password</label>
              <div className="relative">
                <Lock size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  id="admin-login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full h-11 pl-9 pr-10 border border-[#0F172A]/15 rounded-lg focus:outline-none focus:border-[#C2410C] text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-[#64748B] hover:text-[#0F172A]"
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.5} aria-hidden="true" /> : <Eye size={16} strokeWidth={1.5} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full min-h-[44px] bg-[#C2410C] hover:bg-[#9A3412] text-white py-2.5 rounded-lg font-medium text-sm transition-colors duration-150 disabled:opacity-60"
            >
              {loginLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="px-8 py-4 bg-[#F8FAFC] text-center border-t border-[#0F172A]/[0.08]">
            <a
              href="https://gharkazaiqa-customer.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1.5 font-medium transition-colors duration-150"
            >
              Open customer site <ExternalLink size={12} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ── Render: Logged In Admin ──
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[150] focus:bg-[#0F172A] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-xs focus:font-medium"
      >
        Skip to dashboard content
      </a>
      <header className="bg-white border-b border-[#0F172A]/[0.08] sticky top-0 z-40">
        <div className="container mx-auto px-6 h-14 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="font-medium text-base text-[#0F172A]">Ghar Ka Zaiqa</span>
            <span className="hidden sm:inline-block text-[11px] font-medium text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded-md">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://gharkazaiqa-customer.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 text-xs text-[#475569] hover:text-[#0F172A] px-2.5 py-1.5 rounded-lg hover:bg-[#F1F5F9] transition-colors duration-150"
            >
              <span>Customer site</span>
              <ExternalLink size={13} strokeWidth={1.5} />
            </a>

            <div className="flex items-center gap-3 border-l border-[#0F172A]/[0.08] pl-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-medium text-[#0F172A]">{admin.name}</p>
                <p className="text-[11px] text-[#64748B] capitalize">{admin.role}</p>
              </div>
              <button
                onClick={handleLogout}
                title="Log out from Admin Portal"
                className="flex items-center gap-1.5 text-[#475569] hover:text-[#0F172A] border border-[#0F172A]/15 hover:bg-[#F1F5F9] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150"
              >
                <LogOut size={14} strokeWidth={1.5} />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="admin-main" tabIndex={-1} className="container mx-auto px-6 py-8 flex-grow focus:outline-none">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Admin dashboard sections"
          className="relative flex flex-wrap gap-1 mb-8 border-b border-[#0F172A]/[0.08]"
        >
          <span
            aria-hidden="true"
            style={{
              width: `${tabIndicator.width}px`,
              transform: `translate3d(${tabIndicator.x}px, ${Math.max(0, tabIndicator.y + tabIndicator.height - 2)}px, 0)`,
              opacity: tabIndicator.ready ? 1 : 0,
            }}
            className="absolute left-0 top-0 h-[2px] bg-[#C2410C] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
          />
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              ref={setTabRef(id)}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-colors duration-200 ${
                tab === id
                  ? 'text-[#C2410C] font-medium'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Icon size={15} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div key={tab} className="animate-page-enter">
          {tab === 'overview' && <OverviewTab user={admin} />}
          {tab === 'menu'     && <MealsTab />}
          {tab === 'offers'   && <OffersTab currentUser={admin} />}
          {tab === 'users'    && <UsersTab currentUser={admin} />}
          {tab === 'chefs'    && <ChefsTab />}
        </div>
      </main>

      <footer className="bg-white border-t border-[#0F172A]/[0.08] py-4 text-center text-xs text-[#64748B]">
        Ghar Ka Zaiqa Admin Portal
      </footer>
    </div>
  );
}
