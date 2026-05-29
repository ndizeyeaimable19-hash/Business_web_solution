/**
 * Login Page — DAB Enterprise BWS
 */

import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { MdVisibility, MdVisibilityOff, MdArrowForward, MdStorefront } from 'react-icons/md';

const Field = ({ label, error, children }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-semibold text-slate-700">{label}</label>
    {children}
    {error && <p className="text-xs text-red-500 mt-1">⚠ {error}</p>}
  </div>
);

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form,    setForm]    = useState({ username: '', password: '' });
  const [showPw,  setShowPw]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState({});

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const validate = () => {
    const e = {};
    if (!form.username.trim())         e.username = 'Username is required';
    else if (form.username.length < 3) e.username = 'At least 3 characters';
    if (!form.password)                e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'At least 6 characters';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      const result = await login(form);
      if (result.success) {
        toast.success(`Welcome, ${result.user.username}! 👋`);
        navigate(result.redirectTo || '/dashboard', { replace: true });
      } else {
        toast.error(result.message || 'Login failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (ev) => {
    setForm(f => ({ ...f, [field]: ev.target.value }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }));
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4
                    bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950">

      {/* Background blobs */}
      <div className="auth-blob w-96 h-96 bg-blue-500 -top-20 -left-20 float" style={{ animationDelay: '0s' }} />
      <div className="auth-blob w-80 h-80 bg-purple-500 top-1/2 -right-16 float" style={{ animationDelay: '1.5s' }} />
      <div className="auth-blob w-64 h-64 bg-cyan-400 bottom-10 left-1/3 float" style={{ animationDelay: '0.8s' }} />
      <div className="absolute inset-0 opacity-[0.03]"
           style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="relative z-10 w-full max-w-md scale-pop">

        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4 relative">
            <div className="absolute inset-0 bg-blue-500 rounded-2xl opacity-20 blur-xl" />
            <div className="relative w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600
                            rounded-2xl shadow-2xl flex items-center justify-center">
              <MdStorefront className="text-white text-3xl" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">DAB Enterprise</h1>
          <p className="text-blue-300/80 text-sm mt-1 font-medium">
            Business Web Solution · Kigali, Rwanda
          </p>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl shadow-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

          <div className="p-8">
            <div className="mb-7">
              <h2 className="text-xl font-bold text-slate-800">Welcome back</h2>
              <p className="text-sm text-slate-500 mt-0.5">Sign in to your account to continue</p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">

              {/* Username */}
              <Field label="Username" error={errors.username}>
                <input
                  type="text" value={form.username} onChange={set('username')}
                  placeholder="Enter your username" autoComplete="username"
                  className={`input-base ${errors.username ? 'error' : ''}`}
                />
              </Field>

              {/* Password */}
              <Field label="Password" error={errors.password}>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')}
                    placeholder="Enter your password" autoComplete="current-password"
                    className={`input-base pr-11 ${errors.password ? 'error' : ''}`}
                  />
                  <button type="button" tabIndex={-1} onClick={() => setShowPw(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPw ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                  </button>
                </div>
              </Field>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="group w-full relative overflow-hidden
                           bg-gradient-to-r from-blue-600 to-indigo-600
                           hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60
                           text-white font-semibold py-3 rounded-xl
                           shadow-lg shadow-blue-500/30 transition-all duration-300
                           flex items-center justify-center gap-2 text-sm">
                <span className="absolute inset-0 bg-white/10 translate-x-[-100%]
                                 group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12" />
                {loading
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in…</>
                  : <>Sign In <MdArrowForward size={18} className="group-hover:translate-x-1 transition-transform duration-200" /></>
                }
              </button>
            </form>

            {/* Forgot password */}
            <div className="mt-4 text-center">
              <Link to="/forgot-password"
                className="text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium">
                Forgot your password?
              </Link>
            </div>

            <div className="divider-text my-6">or</div>

            <p className="text-center text-sm text-slate-600">
              Don't have an account?{' '}
              <Link to="/register"
                className="font-semibold text-blue-600 hover:text-blue-700 underline-offset-2 hover:underline transition-colors">
                Create one now
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500/60 mt-6">
          © {new Date().getFullYear()} DAB Enterprise Ltd · All rights reserved
        </p>
      </div>
    </div>
  );
};

export default Login;
