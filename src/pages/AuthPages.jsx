import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequired,
} from '../utils/validators';
import { MedITLogo } from '../assets/ProductIllustrations';

export function LoginPage() {
  const { loginCustomer } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    if (newErrors.email || newErrors.password) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    const res = await loginCustomer({ email, password });
    setSubmitting(false);

    if (res.ok) {
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      navigate('/account');
    } else {
      setErrors({ form: res.error });
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm w-full max-w-md p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <MedITLogo />
          </div>
          <h1 className="text-2xl font-extrabold text-[#183D30]">Customer Sign In</h1>
          <p className="text-sm text-[#4B6B5F]">
            Sign in with your MedIT email and password to access your account and orders.
          </p>
        </div>

        {errors.form && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errors.form}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#183D30] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((p) => ({ ...p, email: '', form: '' }));
                }}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
              />
            </div>
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-[#183D30]">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#087C50] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((p) => ({ ...p, password: '', form: '' }));
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B6B5F] hover:text-[#183D30] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#087C50] hover:bg-[#066340] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Sign In <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[#4B6B5F]">
          New to MedIT?{' '}
          <Link to="/signup" className="font-bold text-[#087C50] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function SignupPage() {
  const { signupCustomer } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Bengaluru',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {
      name: validateRequired(form.name, 'Full name'),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      password: validatePassword(form.password),
    };

    if (Object.values(newErrors).some(Boolean)) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    const res = await signupCustomer(form);
    setSubmitting(false);

    if (res.ok) {
      showToast('Account created! Welcome to MedIT.', 'success');
      navigate('/account');
    } else {
      setErrors({ form: res.error });
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm w-full max-w-md p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <MedITLogo />
          </div>
          <h1 className="text-2xl font-extrabold text-[#183D30]">Create Your Account</h1>
          <p className="text-sm text-[#4B6B5F]">
            Register with your real credentials for saved addresses and prescription order history.
          </p>
        </div>

        {errors.form && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errors.form}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#183D30] mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  setErrors((p) => ({ ...p, name: '', form: '' }));
                }}
                placeholder="Enter your full name"
                autoComplete="name"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
              />
            </div>
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#183D30] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setErrors((p) => ({ ...p, email: '', form: '' }));
                }}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
              />
            </div>
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">Mobile Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    setErrors((p) => ({ ...p, phone: '', form: '' }));
                  }}
                  placeholder="10-digit mobile"
                  autoComplete="tel"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                />
              </div>
              {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">City</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Your city"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#183D30] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => {
                  setForm({ ...form, password: e.target.value });
                  setErrors((p) => ({ ...p, password: '', form: '' }));
                }}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B6B5F] hover:text-[#183D30] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#087C50] hover:bg-[#066340] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Create Account <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[#4B6B5F]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#087C50] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateEmail(email) || validatePassword(newPassword);
    if (err) {
      setError(err);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.resetPassword({ email, newPassword });
      setSent(true);
    } catch (apiErr) {
      setError(apiErr.message || 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm w-full max-w-md p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <MedITLogo />
          </div>
          <h1 className="text-2xl font-extrabold text-[#183D30]">Reset Password</h1>
          <p className="text-sm text-[#4B6B5F]">
            Enter your registered MedIT email and choose a new password.
          </p>
        </div>

        {sent ? (
          <div className="p-5 rounded-2xl bg-[#E6F4EE] border border-emerald-200 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#087C50] mx-auto" />
            <h3 className="text-base font-bold text-[#183D30]">Password Updated</h3>
            <p className="text-xs text-[#4B6B5F]">
              Your password for <strong>{email}</strong> has been updated. You can now sign in with your new password.
            </p>
            <Link
              to="/login"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#087C50] text-white text-xs font-bold"
            >
              Sign In Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                Registered Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 pr-10 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B6B5F] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-rose-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#087C50] hover:bg-[#066340] disabled:opacity-60 text-white text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>

            <div className="text-center">
              <Link to="/login" className="text-xs font-bold text-[#087C50] hover:underline">
                Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
