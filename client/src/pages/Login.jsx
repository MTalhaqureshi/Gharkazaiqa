import { useState, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const errorRef = useRef(null);

  const redirectTarget = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.role === 'admin') {
        window.location.href = 'http://localhost:5174';
      } else {
        navigate(redirectTarget);
      }
    } catch (err) {
      const msg = !err.response
        ? 'Cannot reach backend server on http://localhost:5000. Please ensure the server is running.'
        : err.response.data?.message || 'Sign in failed. Check your credentials.';
      setError(msg);
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[70vh] py-10 px-4">
      <div className="paper-card p-8 w-full max-w-md">
        <h1 className="text-2xl font-medium text-paper-ink mb-1.5">Sign in</h1>
        <p className="text-xs text-paper-muted mb-6">Order daily meals and track hostel deliveries</p>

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
            <label htmlFor="login-email" className="block text-xs font-medium text-paper-secondary mb-1">
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="student@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-11 px-3.5 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="login-password" className="block text-xs font-medium text-paper-secondary">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs text-brand-saffron hover:underline font-medium py-1">
                Forgot password
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] bg-brand-saffron text-white py-2.5 rounded-xl hover:bg-brand-saffronHover font-medium text-sm transition-colors duration-150 disabled:opacity-60 shadow-xs"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-center mt-5 text-xs text-paper-secondary">
          No account yet?{' '}
          <Link to="/register" state={location.state} className="text-brand-saffron font-medium hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
