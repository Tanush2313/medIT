import React, { useState, useEffect } from 'react';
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
  KeyRound,
  ShieldCheck,
  ArrowLeft,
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

function useCooldown(initial = 0) {
  const [seconds, setSeconds] = useState(initial);
  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);
  return [seconds, setSeconds];
}

export function LoginPage() {
  const { loginCustomer, loginWithOtp, sendOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [authMode, setAuthMode] = useState('otp'); // 'otp' | 'password'
  const [otpChannel, setOtpChannel] = useState('email'); // 'email' | 'phone'
  const [target, setTarget] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState('');
  const [cooldown, setCooldown] = useCooldown(0);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSendLoginOtp = async (e) => {
    e?.preventDefault();
    const err =
      otpChannel === 'phone' ? validatePhone(target) : validateEmail(target);
    if (err) {
      setErrors({ target: err });
      return;
    }

    setSubmitting(true);
    setErrors({});
    const res = await sendOtp({ target, targetType: otpChannel, purpose: 'login' });
    setSubmitting(false);

    if (!res.ok) {
      setErrors({ form: res.error });
      return;
    }

    setOtpSent(true);
    setCooldown(res.cooldownSeconds || 60);
    setDeliveryMsg(res.message);
    showToast(`Verification code sent to your ${otpChannel}!`, 'success');
  };

  const handleVerifyLoginOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrors({ otp: 'Enter the 6-digit OTP code.' });
      return;
    }

    setSubmitting(true);
    setErrors({});
    const res = await loginWithOtp({
      target,
      targetType: otpChannel,
      otp: otpCode.trim(),
    });
    setSubmitting(false);

    if (res.ok) {
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      navigate('/account');
    } else {
      setErrors({ form: res.error });
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    const newErrors = {
      identifier: validateRequired(identifier, 'Email or 10-digit mobile number'),
      password: validatePassword(password),
    };
    if (newErrors.identifier || newErrors.password) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    const res = await loginCustomer({ identifier, password });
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
            Verify via 6-digit OTP or sign in with your password.
          </p>
        </div>

        {/* Auth Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F0F8F3] border border-emerald-100">
          <button
            type="button"
            onClick={() => {
              setAuthMode('otp');
              setErrors({});
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              authMode === 'otp'
                ? 'bg-white text-[#087C50] shadow-2xs'
                : 'text-[#4B6B5F] hover:text-[#183D30]'
            }`}
          >
            Sign in with OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('password');
              setErrors({});
            }}
            className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              authMode === 'password'
                ? 'bg-white text-[#087C50] shadow-2xs'
                : 'text-[#4B6B5F] hover:text-[#183D30]'
            }`}
          >
            Password Login
          </button>
        </div>

        {errors.form && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errors.form}</span>
          </div>
        )}

        {authMode === 'otp' ? (
          !otpSent ? (
            <form onSubmit={handleSendLoginOtp} className="space-y-4">
              <div className="flex gap-2">
                {[
                  { id: 'email', label: 'Email OTP', icon: Mail },
                  { id: 'phone', label: 'Mobile OTP', icon: Phone },
                ].map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setOtpChannel(ch.id);
                        setTarget('');
                        setErrors({});
                      }}
                      className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                        otpChannel === ch.id
                          ? 'border-[#087C50] bg-[#E6F4EE]/70 text-[#087C50]'
                          : 'border-emerald-100 text-[#4B6B5F]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {ch.label}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                  {otpChannel === 'phone'
                    ? 'Registered 10-Digit Mobile Number'
                    : 'Registered Email Address'}
                </label>
                <div className="relative">
                  {otpChannel === 'phone' ? (
                    <Phone className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  ) : (
                    <Mail className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  )}
                  <input
                    type={otpChannel === 'phone' ? 'tel' : 'email'}
                    value={target}
                    onChange={(e) => {
                      setTarget(e.target.value);
                      setErrors({});
                    }}
                    placeholder={otpChannel === 'phone' ? '9876543210' : 'you@example.com'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                  />
                </div>
                {errors.target && <p className="text-xs text-rose-600 mt-1">{errors.target}</p>}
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
                    Send 6-Digit OTP <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyLoginOtp} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#F0F8F3] border border-emerald-200 text-xs space-y-1">
                <p className="font-bold text-[#183D30]">
                  Verifying {otpChannel === 'phone' ? `+91 ${target}` : target}
                </p>
                <p className="text-[#4B6B5F]">{deliveryMsg}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                  Enter 6-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value.replace(/\D/g, ''));
                      setErrors({});
                    }}
                    placeholder="••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-base font-bold tracking-[0.35em] focus:outline-none focus:bg-white focus:border-[#087C50]"
                  />
                </div>
                {errors.otp && <p className="text-xs text-rose-600 mt-1">{errors.otp}</p>}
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
                    Verify &amp; Sign In <ShieldCheck className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setErrors({});
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#4B6B5F] hover:text-[#183D30] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Change {otpChannel}
                </button>

                <button
                  type="button"
                  disabled={cooldown > 0 || submitting}
                  onClick={handleSendLoginOtp}
                  className="font-bold text-[#087C50] disabled:text-slate-400 hover:underline cursor-pointer"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                Email or Mobile Number
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setErrors((p) => ({ ...p, identifier: '', form: '' }));
                  }}
                  placeholder="you@example.com or 9876543210"
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
                />
              </div>
              {errors.identifier && (
                <p className="text-xs text-rose-600 mt-1">{errors.identifier}</p>
              )}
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
        )}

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
  const { signupCustomer, sendOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: details, 2: OTP verify
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Bengaluru',
    password: '',
  });
  const [verifyChannel, setVerifyChannel] = useState('email'); // 'email' | 'phone'
  const [otpCode, setOtpCode] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState('');
  const [cooldown, setCooldown] = useCooldown(0);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleRequestSignupOtp = async (e) => {
    e?.preventDefault();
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

    const target = verifyChannel === 'phone' ? form.phone : form.email;
    setSubmitting(true);
    setErrors({});
    const res = await sendOtp({ target, targetType: verifyChannel, purpose: 'signup' });
    setSubmitting(false);

    if (!res.ok) {
      setErrors({ form: res.error });
      return;
    }

    setStep(2);
    setCooldown(res.cooldownSeconds || 60);
    setDeliveryMsg(res.message);
    showToast(`Verification code sent to your ${verifyChannel}!`, 'success');
  };

  const handleCompleteSignup = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrors({ otp: 'Enter the 6-digit OTP.' });
      return;
    }

    setSubmitting(true);
    setErrors({});
    const res = await signupCustomer({
      ...form,
      verifyChannel,
      otp: otpCode.trim(),
    });
    setSubmitting(false);

    if (res.ok) {
      showToast('Verified & account created! Welcome to MedIT.', 'success');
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
          <h1 className="text-2xl font-extrabold text-[#183D30]">
            {step === 1 ? 'Create Your Account' : 'Verify Your Identity'}
          </h1>
          <p className="text-sm text-[#4B6B5F]">
            {step === 1
              ? 'Enter your details and verify with a 6-digit OTP.'
              : `Enter the 6-digit OTP sent to your ${verifyChannel}.`}
          </p>
        </div>

        {errors.form && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errors.form}</span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestSignupOtp} className="space-y-4">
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
                <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                  Mobile Number
                </label>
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

            {/* Choose OTP Verification Channel */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#183D30]">
                Verify Account Via OTP
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVerifyChannel('email')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    verifyChannel === 'email'
                      ? 'border-[#087C50] bg-[#E6F4EE]/70 text-[#087C50]'
                      : 'border-emerald-100 text-[#4B6B5F]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" /> Email OTP
                </button>
                <button
                  type="button"
                  onClick={() => setVerifyChannel('phone')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    verifyChannel === 'phone'
                      ? 'border-[#087C50] bg-[#E6F4EE]/70 text-[#087C50]'
                      : 'border-emerald-100 text-[#4B6B5F]'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Phone SMS OTP
                </button>
              </div>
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
                  Send Verification OTP <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCompleteSignup} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-[#F0F8F3] border border-emerald-200 text-xs space-y-1">
              <p className="font-bold text-[#183D30]">
                Target:{' '}
                {verifyChannel === 'phone' ? `+91 ${form.phone}` : form.email}
              </p>
              <p className="text-[#4B6B5F]">{deliveryMsg}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                6-Digit Verification OTP
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#4B6B5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, ''));
                    setErrors({});
                  }}
                  placeholder="••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-base font-bold tracking-[0.35em] focus:outline-none focus:bg-white focus:border-[#087C50]"
                />
              </div>
              {errors.otp && <p className="text-xs text-rose-600 mt-1">{errors.otp}</p>}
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
                  Verify &amp; Create Account <ShieldCheck className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtpCode('');
                  setErrors({});
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#4B6B5F] hover:text-[#183D30] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Edit Details
              </button>

              <button
                type="button"
                disabled={cooldown > 0 || submitting}
                onClick={handleRequestSignupOtp}
                className="font-bold text-[#087C50] disabled:text-slate-400 hover:underline cursor-pointer"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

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
  const { sendOtp } = useAuth();
  const { showToast } = useToast();

  const [channel, setChannel] = useState('email');
  const [target, setTarget] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [deliveryMsg, setDeliveryMsg] = useState('');
  const [cooldown, setCooldown] = useCooldown(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendResetOtp = async (e) => {
    e?.preventDefault();
    const err = channel === 'phone' ? validatePhone(target) : validateEmail(target);
    if (err) {
      setError(err);
      return;
    }

    setSubmitting(true);
    setError('');
    const res = await sendOtp({ target, targetType: channel, purpose: 'reset' });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setStep(2);
    setCooldown(res.cooldownSeconds || 60);
    setDeliveryMsg(res.message);
    showToast('Reset OTP sent!', 'success');
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    const passErr = validatePassword(newPassword);
    if (passErr) {
      setError(passErr);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await api.resetPassword({
        target,
        targetType: channel,
        otp: otpCode.trim(),
        newPassword,
      });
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
            Verify your email or mobile number with an OTP to set a new password.
          </p>
        </div>

        {sent ? (
          <div className="p-5 rounded-2xl bg-[#E6F4EE] border border-emerald-200 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#087C50] mx-auto" />
            <h3 className="text-base font-bold text-[#183D30]">Password Updated</h3>
            <p className="text-xs text-[#4B6B5F]">
              Your password has been updated. You can now sign in with your new password.
            </p>
            <Link
              to="/login"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#087C50] text-white text-xs font-bold"
            >
              Sign In Now
            </Link>
          </div>
        ) : step === 1 ? (
          <form onSubmit={handleSendResetOtp} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setChannel('email');
                  setTarget('');
                  setError('');
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                  channel === 'email'
                    ? 'border-[#087C50] bg-[#E6F4EE]/70 text-[#087C50]'
                    : 'border-emerald-100 text-[#4B6B5F]'
                }`}
              >
                Via Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setChannel('phone');
                  setTarget('');
                  setError('');
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                  channel === 'phone'
                    ? 'border-[#087C50] bg-[#E6F4EE]/70 text-[#087C50]'
                    : 'border-emerald-100 text-[#4B6B5F]'
                }`}
              >
                Via Mobile
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">
                {channel === 'phone' ? 'Registered Mobile Number' : 'Registered Email Address'}
              </label>
              <input
                type={channel === 'phone' ? 'tel' : 'email'}
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value);
                  setError('');
                }}
                placeholder={channel === 'phone' ? '9876543210' : 'you@example.com'}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm focus:outline-none focus:bg-white focus:border-[#087C50]"
              />
            </div>

            {error && <p className="text-xs text-rose-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#087C50] hover:bg-[#066340] disabled:opacity-60 text-white text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Send Reset OTP
            </button>

            <div className="text-center">
              <Link to="/login" className="text-xs font-bold text-[#087C50] hover:underline">
                Back to Sign In
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            <div className="p-3 rounded-2xl bg-[#F0F8F3] border border-emerald-200 text-xs space-y-1">
              <p className="text-[#4B6B5F]">{deliveryMsg}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">6-Digit OTP</label>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => {
                  setOtpCode(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-base font-bold tracking-[0.35em]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#183D30] mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 pr-10 py-2.5 rounded-xl border border-emerald-200 bg-[#F0F8F3]/40 text-sm"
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
              Verify OTP &amp; Update Password
            </button>

            <div className="flex justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-[#4B6B5F] font-semibold cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={cooldown > 0}
                onClick={handleSendResetOtp}
                className="font-bold text-[#087C50] disabled:text-slate-400 cursor-pointer"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
