import { useState, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    hostelName: '',
    roomNumber: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const errorRef = useRef(null);

  const redirectTarget = location.state?.from || '/';

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: 'customer',
        hostelDetails: {
          hostelName: formData.hostelName,
          roomNumber: formData.roomNumber
        }
      };
      await register(payload);
      navigate(redirectTarget);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center py-10 px-4">
      <div className="paper-card p-8 w-full max-w-md">
        <h1 className="text-2xl font-medium text-paper-ink mb-1.5">Create account</h1>
        <p className="text-xs text-paper-muted mb-6">Join as a student to order home-cooked meals</p>

        {error && (
          <div
            ref={errorRef}
            role="alert"
            tabIndex={-1}
            className="bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20 p-3 rounded-xl mb-4 text-xs focus:outline-none"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-paper-secondary mb-1">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Ali Khan"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-paper-secondary mb-1">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="student@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-paper-secondary mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="new-password"
                aria-describedby="reg-password-hint"
                placeholder="At least 8 characters"
                minLength={8}
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full h-11 px-3.5 pr-11 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-paper-muted hover:text-paper-ink transition-colors duration-150"
              >
                {showPassword ? <EyeOff size={16} strokeWidth={1.5} aria-hidden="true" /> : <Eye size={16} strokeWidth={1.5} aria-hidden="true" />}
              </button>
            </div>
            <p id="reg-password-hint" className="text-[11px] text-paper-muted mt-1">
              Minimum 8 characters. Password managers are supported.
            </p>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-medium text-paper-secondary mb-1">
              Phone number
            </label>
            <input
              id="reg-phone"
              type="tel"
              inputMode="tel"
              name="phone"
              autoComplete="tel"
              placeholder="03001234567"
              value={formData.phone}
              onChange={handleChange}
              required
              className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink font-mono tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-hostel" className="block text-xs font-medium text-paper-secondary mb-1">
                Hostel name
              </label>
              <input
                id="reg-hostel"
                type="text"
                name="hostelName"
                placeholder="Hostel 30"
                value={formData.hostelName}
                onChange={handleChange}
                required
                className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
              />
            </div>
            <div>
              <label htmlFor="reg-room" className="block text-xs font-medium text-paper-secondary mb-1">
                Room no
              </label>
              <input
                id="reg-room"
                type="text"
                name="roomNumber"
                placeholder="204"
                value={formData.roomNumber}
                onChange={handleChange}
                required
                className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full min-h-[44px] bg-brand-saffron text-white py-2.5 rounded-xl font-medium text-sm hover:bg-brand-saffronHover transition-colors duration-150 disabled:opacity-60 shadow-xs">
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-center mt-5 text-xs text-paper-secondary">
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="text-brand-saffron font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
