/**
 * Register Page — DAB Enterprise BWS
 */

import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';
import {
  MdVisibility, MdVisibilityOff,
  MdArrowForward, MdArrowBack, MdStorefront,
  MdCheckCircle, MdCancel,
} from 'react-icons/md';

/* ─── Password strength ─────────────────────────────────────────────────────── */
const calcStrength = (pw) => {
  const checks = {
    length:    pw.length >= 8,
    uppercase: /[A-Z]/.test(pw),
    number:    /[0-9]/.test(pw),
    special:   /[^a-zA-Z0-9]/.test(pw),
    long:      pw.length >= 12,
  };
  const score = Object.values(checks).filter(Boolean).length;
  const levels = [
    { label: 'Too short',   color: 'bg-slate-300',  text: 'text-slate-400',  width: '0%'   },
    { label: 'Very weak',   color: 'bg-red-500',    text: 'text-red-500',    width: '20%'  },
    { label: 'Weak',        color: 'bg-orange-400', text: 'text-orange-500', width: '40%'  },
    { label: 'Fair',        color: 'bg-yellow-400', text: 'text-yellow-600', width: '60%'  },
    { label: 'Strong',      color: 'bg-blue-500',   text: 'text-blue-600',   width: '80%'  },
    { label: 'Very strong', color: 'bg-green-500',  text: 'text-green-600',  width: '100%' },
  ];
  return { score, checks, level: levels[score] };
};

/* ─── Field wrapper ─────────────────────────────────────────────────────────── */
const Field = ({ label, error, hint, children }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-semibold text-slate-700">{label}</label>
    {children}
    {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
    {error && (
      <p className="flex items-center gap-1 text-xs text-red-500">
        <MdCancel size={13} /> {error}
      </p>
    )}
  </div>
);

/* ─── Password rule ─────────────────────────────────────────────────────────── */
const Rule = ({ ok, text }) => (
  <li className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? 'text-green-600' : 'text-slate-400'}`}>
    {ok ? <MdCheckCircle size={13} className="shrink-0" /> : <MdCancel size={13} className="shrink-0 opacity-40" />}
    {text}
  </li>
);

const ROLES = [
  { value: 'admin',         label: 'Administrator', icon: '🛡️' },
  { value: 'sales_manager', label: 'Sales Manager', icon: '📊' },
  { value: 'store_manager', label: 'Store Manager', icon: '🏪' },
];

const Register = () => {
  const { isAuthenticated, checkAuth } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '', fullName: '', email: '',
    password: '', confirmPassword: '', role: 'sales_manager',
  });
  const [showPw,    setShowPw]    = useState(false);
  const [showCpw,   setShowCpw]   = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [errors,    setErrors]    = useState({});
  const [pwFocused, setPwFocused] = useState(false);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const strength = calcStrength(form.password);

  const set = (field) => (ev) => {
    setForm(f => ({ ...f, [field]: ev.target.value }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.username.trim())                    e.username = 'Username is required';
    else if (form.username.length < 3)            e.username = 'At least 3 characters';
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) e.username = 'Letters, numbers and underscores only';
    if (!form.password)                           e.password = 'Password is required';
    else if (form.password.length < 8)            e.password = 'At least 8 characters';
    else if (!/[A-Z]/.test(form.password))        e.password = 'Must contain an uppercase letter';
    else if (!/[0-9]/.test(form.password))        e.password = 'Must contain a number';
    else if (!/[^a-zA-Z0-9]/.test(form.password)) e.password = 'Must contain a special character';
    if (!form.confirmPassword)                    e.confirmPassword = 'Please confirm your password';
    else if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      const res = await authService.register(form);
      if (res.data.success) {
        await checkAuth();
        toast.success(`Account created! Welcome, ${res.data.user.username} 🎉`);
        const redirectMap = { admin: '/dashboard', store_manager: '/products', sales_manager: '/sales' };
        navigate(res.data.redirectTo || redirectMap[res.data.user.role] || '/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      if (err.response?.data?.errors) {
        const se = {};
        err.response.data.errors.forEach(({ field, message }) => { se[field] = message; });
        setErrors(se);
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (field) => `input-base ${errors[field] ? 'error' : ''}`;

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4
                    bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950">

      {/* Blobs */}
      <div className="auth-blob w-[28rem] h-[28rem] bg-indigo-500 -top-24 -right-24 float" style={{ animationDelay: '0s' }} />
      <div className="auth-blob w-80 h-80 bg-purple-600 bottom-0 -left-20 float" style={{ animationDelay: '1.2s' }} />
      <div className="absolute inset-0 opacity-[0.03]"
           style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="relative z-10 w-full max-w-lg scale-pop">

        {/* Brand */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center mb-4 relative">
            <div className="absolute inset-0 bg-purple-500 rounded-2xl opacity-20 blur-xl" />
            <div className="relative w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600
                            rounded-2xl shadow-2xl flex items-center justify-center">
              <MdStorefront className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Create Account</h1>
          <p className="text-indigo-300/80 text-sm mt-1">Join DAB Enterprise BWS</p>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl shadow-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

          <div className="p-7 sm:p-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">

              {/* Username + Full Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Username *" error={errors.username} hint="Letters, numbers, underscores only">
                  <input type="text" value={form.username} onChange={set('username')}
                    placeholder="e.g. john_doe" autoComplete="username"
                    className={inputCls('username')} />
                </Field>

                <Field label="Full Name" error={errors.fullName}>
                  <input type="text" value={form.fullName} onChange={set('fullName')}
                    placeholder="John Doe" autoComplete="name"
                    className={inputCls('fullName')} />
                </Field>
              </div>

              {/* Email */}
              <Field label="Email Address" error={errors.email} hint="Optional — used for password reset">
                <input type="email" value={form.email} onChange={set('email')}
                  placeholder="john@example.com" autoComplete="email"
                  className={inputCls('email')} />
              </Field>

              {/* Role selector */}
              <Field label="Role *" error={errors.role}>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map(({ value, label, icon }) => (
                    <button key={value} type="button"
                      onClick={() => setForm(f => ({ ...f, role: value }))}
                      className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border-2
                                  text-xs font-medium transition-all duration-200
                                  ${form.role === value
                                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                                    : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}>
                      <span className="text-lg">{icon}</span>
                      <span className="leading-tight text-center">{label}</span>
                    </button>
                  ))}
                </div>
              </Field>

              {/* Password */}
              <Field label="Password *" error={errors.password}>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')}
                    onFocus={() => setPwFocused(true)} onBlur={() => setPwFocused(false)}
                    placeholder="Min 8 chars, uppercase, number, symbol"
                    autoComplete="new-password"
                    className={`${inputCls('password')} pr-11`}
                  />
                  <button type="button" tabIndex={-1} onClick={() => setShowPw(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPw ? <MdVisibilityOff size={17} /> : <MdVisibility size={17} />}
                  </button>
                </div>

                {/* Strength meter */}
                {form.password.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div className={`strength-bar h-full ${strength.level.color}`}
                             style={{ width: strength.level.width }} />
                      </div>
                      <span className={`text-xs font-semibold ${strength.level.text}`}>
                        {strength.level.label}
                      </span>
                    </div>
                    {(pwFocused || strength.score < 4) && (
                      <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 pt-0.5">
                        <Rule ok={strength.checks.length}    text="8+ characters" />
                        <Rule ok={strength.checks.uppercase} text="Uppercase letter" />
                        <Rule ok={strength.checks.number}    text="Number (0–9)" />
                        <Rule ok={strength.checks.special}   text="Special character" />
                      </ul>
                    )}
                  </div>
                )}
              </Field>

              {/* Confirm Password */}
              <Field label="Confirm Password *" error={errors.confirmPassword}>
                <div className="relative">
                  <input
                    type={showCpw ? 'text' : 'password'} value={form.confirmPassword} onChange={set('confirmPassword')}
                    placeholder="Re-enter your password" autoComplete="new-password"
                    className={`${inputCls('confirmPassword')} pr-20`}
                  />
                  {/* Match indicator */}
                  {form.confirmPassword.length > 0 && (
                    <span className="absolute right-10 top-1/2 -translate-y-1/2">
                      {form.confirmPassword === form.password
                        ? <MdCheckCircle size={16} className="text-green-500" />
                        : <MdCancel size={16} className="text-red-400" />}
                    </span>
                  )}
                  <button type="button" tabIndex={-1} onClick={() => setShowCpw(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showCpw ? <MdVisibilityOff size={17} /> : <MdVisibility size={17} />}
                  </button>
                </div>
              </Field>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="group w-full relative overflow-hidden mt-1
                           bg-gradient-to-r from-indigo-600 to-purple-600
                           hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60
                           text-white font-semibold py-3 rounded-xl
                           shadow-lg shadow-indigo-500/30 transition-all duration-300
                           flex items-center justify-center gap-2 text-sm">
                <span className="absolute inset-0 bg-white/10 translate-x-[-100%]
                                 group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12" />
                {loading
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account…</>
                  : <>Create Account <MdArrowForward size={18} className="group-hover:translate-x-1 transition-transform duration-200" /></>
                }
              </button>
            </form>

            <div className="divider-text my-5">already have an account?</div>

            <Link to="/login"
              className="group flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
                         border-2 border-slate-200 text-slate-600 text-sm font-medium
                         hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50
                         transition-all duration-200">
              <MdArrowBack size={16} className="group-hover:-translate-x-1 transition-transform duration-200" />
              Back to Sign In
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500/50 mt-5">
          © {new Date().getFullYear()} DAB Enterprise Ltd · Kigali, Rwanda
        </p>
      </div>
    </div>
  );
};

export default Register;
