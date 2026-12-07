import { useState, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { KeyRound, Mail, Phone, Eye, EyeOff, CheckCircle2, ShieldCheck, Check } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'https://gharkazaiqa-api.vercel.app';

const steps = ['Verify identity', 'OTP and password', 'Done'];

const ForgotPassword = () => {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const errorRef = useRef(null);

  const reportError = (msg) => {
    setError(msg);
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    if (!email || !phone) return reportError('Please enter both email address and phone number');

    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/auth/forgot-password/request`, { email, phone });
      setInfoMessage(
        data.message || 'If your email and phone match an active student account, a 6-digit verification code has been issued.'
      );
      setStep(1);
    } catch (err) {
      reportError(err.response?.data?.message || 'Could not process request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp.trim())) return reportError('Enter the 6-digit verification code');
    if (newPassword.length < 8) return reportError('Password must be at least 8 characters');
    if (newPassword !== confirmPassword) return reportError('Passwords do not match');

    setLoading(true);
    try {
      await axios.post(`${API}/api/auth/forgot-password/reset`, {
        email,
        otp: otp.trim(),
        newPassword
      });
      setStep(2);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Could not reset password. Please try again.';
      reportError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[70vh] px-4 py-10">
      <div className="paper-card w-full max-w-md p-8">
        <div className="flex items-center justify-between mb-8">
          {steps.map((label, i) => (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-medium border transition-colors duration-150 ${
                  i < step
                    ? 'bg-brand-basil border-brand-basil text-white'
                    : i === step
                    ? 'bg-paper-card border-brand-saffron text-brand-saffron'
                    : 'bg-paper-raised border-[#1F140E]/[0.12] text-paper-muted'
                }`}
              >
                {i < step ? <Check size={14} strokeWidth={1.5} /> : i + 1}
              </div>
              <span className={`text-[11px] mt-1.5 text-center hidden sm:block ${i === step ? 'text-paper-ink font-medium' : 'text-paper-muted'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>

        {step === 0 && (
          <>
            <div className="flex items-center gap-3 mb-6">
              <KeyRound size={20} strokeWidth={1.5} className="text-brand-saffron shrink-0" />
              <div>
                <h2 className="text-xl font-medium text-paper-ink">Forgot password</h2>
                <p className="text-xs text-paper-muted">Verify email and phone to receive a 6-digit code</p>
              </div>
            </div>
            {error && <div ref={errorRef} role="alert" tabIndex={-1} className="bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20 p-3 rounded-xl mb-4 text-xs focus:outline-none">{error}</div>}
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label htmlFor="fp-email" className="block text-xs font-medium text-paper-secondary mb-1">Email address</label>
                <div className="relative">
                  <Mail size={15} strokeWidth={1.5} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-paper-muted" />
                  <input
                    id="fp-email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full h-11 pl-10 pr-4 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="fp-phone" className="block text-xs font-medium text-paper-secondary mb-1">Registered phone number</label>
                <div className="relative">
                  <Phone size={15} strokeWidth={1.5} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-paper-muted" />
                  <input
                    id="fp-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="03001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full h-11 pl-10 pr-4 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink font-mono tabular-nums"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] bg-brand-saffron text-white py-2.5 rounded-xl font-medium text-sm hover:bg-brand-saffronHover transition-colors duration-150 disabled:opacity-60 shadow-xs"
              >
                {loading ? 'Sending code…' : 'Send verification code'}
              </button>
            </form>
          </>
        )}

        {step === 1 && (
          <>
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck size={20} strokeWidth={1.5} aria-hidden="true" className="text-brand-basil shrink-0" />
              <div>
                <h2 className="text-xl font-medium text-paper-ink">Verify and reset</h2>
                <p className="text-xs text-paper-muted">Enter your 6-digit code and new password</p>
              </div>
            </div>
            {infoMessage && (
              <div role="status" className="bg-paper-raised text-paper-secondary border border-[#1F140E]/[0.1] p-3 rounded-xl mb-4 text-xs">
                {infoMessage}
              </div>
            )}
            {error && <div ref={errorRef} role="alert" tabIndex={-1} className="bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20 p-3 rounded-xl mb-4 text-xs focus:outline-none">{error}</div>}
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label htmlFor="fp-otp" className="block text-xs font-medium text-paper-secondary mb-1">6-digit code</label>
                <input
                  id="fp-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  className="w-full h-11 px-4 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg font-mono tracking-[0.3em] text-center text-base font-medium text-paper-ink focus:outline-none focus:border-brand-saffron"
                />
              </div>

              <div>
                <label htmlFor="fp-new-pw" className="block text-xs font-medium text-paper-secondary mb-1">New password</label>
                <div className="relative">
                  <input
                    id="fp-new-pw"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full h-11 px-3.5 pr-11 bg-paper-bg border border-[#1F140E]/[0.14] rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    aria-label={showPw ? 'Hide passwords' : 'Show passwords'}
                    aria-pressed={showPw}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-paper-muted hover:text-paper-ink transition-colors duration-150"
                  >
                    {showPw ? <EyeOff size={16} strokeWidth={1.5} aria-hidden="true" /> : <Eye size={16} strokeWidth={1.5} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="fp-confirm-pw" className="block text-xs font-medium text-paper-secondary mb-1">Confirm password</label>
                <input
                  id="fp-confirm-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  aria-invalid={Boolean(confirmPassword && confirmPassword !== newPassword)}
                  className={`w-full h-11 px-3.5 bg-paper-bg border rounded-lg focus:outline-none focus:border-brand-saffron text-sm text-paper-ink ${
                    confirmPassword && confirmPassword !== newPassword ? 'border-[#DC2626]' : 'border-[#1F140E]/[0.14]'
                  }`}
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setStep(0); setError(''); setOtp(''); }}
                  className="flex-1 border border-[#1F140E]/[0.14] py-2.5 rounded-xl text-paper-secondary hover:bg-paper-raised transition-colors duration-150 text-sm font-medium"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-brand-saffron text-white py-2.5 rounded-xl font-medium hover:bg-brand-saffronHover transition-colors duration-150 disabled:opacity-60 text-sm shadow-xs"
                >
                  {loading ? 'Resetting' : 'Reset password'}
                </button>
              </div>
            </form>
          </>
        )}

        {step === 2 && (
          <div className="text-center py-4">
            <CheckCircle2 size={32} strokeWidth={1.5} className="mx-auto text-brand-basil mb-3" />
            <h2 className="text-xl font-medium text-paper-ink mb-2">Password updated</h2>
            <p className="text-paper-secondary text-sm mb-6">
              Your password has been updated. Sign in with your new credentials.
            </p>
            <Link
              to="/login"
              className="inline-block bg-brand-saffron text-white px-6 py-2.5 rounded-xl font-medium text-sm hover:bg-brand-saffronHover transition-colors duration-150"
            >
              Sign in
            </Link>
          </div>
        )}

        {step < 2 && (
          <p className="text-center mt-5 text-xs text-paper-muted">
            Remembered your password?{' '}
            <Link to="/login" className="text-brand-saffron font-medium hover:underline">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
