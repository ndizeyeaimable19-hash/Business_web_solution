/**
 * ForgotPassword Page — DAB Enterprise BWS
 * 3-step OTP flow: Enter Email → Verify OTP → New Password
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';
import {
  MdArrowBack, MdArrowForward, MdStorefront,
  MdCheckCircle, MdVisibility, MdVisibilityOff, MdRefresh,
} from 'react-icons/md';

/* ─── Password strength ─────────────────────────────────────────────────────── */
const calcStrength = (pw) => {
  const checks = {
    length:    pw.length >= 8,
    uppercase: /[A-Z]/.test(pw),
    number:    /[0-9]/.test(pw),
    special:   /[^a-zA-Z0-9]/.test(pw),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const levels = [
    { label: '',           color: 'bg-slate-200',  text: 'text-slate-400',  w: '0%'   },
    { label: 'Very weak',  color: 'bg-red-500',    text: 'text-red-500',    w: '25%'  },
    { label: 'Weak',       color: 'bg-orange-400', text: 'text-orange-500', w: '50%'  },
    { label: 'Good',       color: 'bg-yellow-400', text: 'text-yellow-600', w: '75%'  },
    { label: 'Strong',     color: 'bg-green-500',  text: 'text-green-600',  w: '100%' },
  ];
  return { score, checks, level: levels[score] };
};

/* ─── Step indicator ────────────────────────────────────────────────────────── */
const Steps = ({ current }) => (
  <div className="flex items-center justify-center gap-2 mb-7">
    {[1, 2, 3].map(s => (
      <div key={s} className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                         transition-all duration-300
                         ${s < current  ? 'bg-green-500 text-white'
                         : s === current ? 'bg-blue-600 text-white ring-4 ring-blue-200'
                         :                 'bg-slate-200 text-slate-400'}`}>
          {s < current ? <MdCheckCircle size={16} /> : s}
        </div>
        {s < 3 && (
          <div className={`w-10 h-0.5 rounded transition-all duration-300
                           ${s < current ? 'bg-green-500' : 'bg-slate-200'}`} />
        )}
      </div>
    ))}
  </div>
);

const STEP_LABELS = ['Enter Email', 'Verify OTP', 'New Password'];

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step,         setStep]         = useState(1);
  const [loading,      setLoading]      = useState(false);
  const [email,        setEmail]        = useState('');
  const [emailErr,     setEmailErr]     = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [maskedEmail,  setMaskedEmail]  = useState('');
  const [otpInput,     setOtpInput]     = useState(['', '', '', '', '', '']);
  const [otpErr,       setOtpErr]       = useState('');
  const [newPw,        setNewPw]        = useState('');
  const [confirmPw,    setConfirmPw]    = useState('');
  const [showPw,       setShowPw]       = useState(false);
  const [showCpw,      setShowCpw]      = useState(false);
  const [pwErr,        setPwErr]        = useState('');
  const [cpwErr,       setCpwErr]       = useState('');
  const [done,         setDone]         = useState(false);

  const strength = calcStrength(newPw);

  /* ── Step 1 ── */
  const handleRequestOtp = async (e) => {
    e?.preventDefault();
    if (!email.trim())                              { setEmailErr('Email is required'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailErr('Invalid email address'); return; }
    setEmailErr('');
    setLoading(true);
    try {
      const res = await authService.requestOtp({ email: email.trim() });
      setGeneratedOtp(res.data.otp);
      setMaskedEmail(res.data.maskedEmail);
      setStep(2);
      toast.success('OTP generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate OTP');
    } finally {
      setLoading(false);
    }
  };

  /* ── OTP box handlers ── */
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otpInput];
    updated[index] = value.slice(-1);
    setOtpInput(updated);
    setOtpErr('');
    if (value && index < 5) document.getElementById(`otp-${index + 1}`)?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpInput[index] && index > 0)
      document.getElementById(`otp-${index - 1}`)?.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const updated = [...otpInput];
    pasted.split('').forEach((ch, i) => { updated[i] = ch; });
    setOtpInput(updated);
    document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus();
  };

  /* ── Step 2 ── */
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const entered = otpInput.join('');
    if (entered.length < 6)          { setOtpErr('Please enter all 6 digits'); return; }
    if (entered !== generatedOtp)    { setOtpErr('Incorrect OTP. Please try again.'); return; }
    setOtpErr('');
    setStep(3);
  };

  /* ── Step 3 ── */
  const handleResetPassword = async (e) => {
    e.preventDefault();
    let valid = true;
    if (!newPw)                            { setPwErr('Password is required');       valid = false; }
    else if (newPw.length < 8)             { setPwErr('At least 8 characters');      valid = false; }
    else if (!/[A-Z]/.test(newPw))         { setPwErr('Add an uppercase letter');    valid = false; }
    else if (!/[0-9]/.test(newPw))         { setPwErr('Add a number');               valid = false; }
    else if (!/[^a-zA-Z0-9]/.test(newPw)) { setPwErr('Add a special character');    valid = false; }
    else setPwErr('');
    if (!confirmPw)                        { setCpwErr('Please confirm password');   valid = false; }
    else if (confirmPw !== newPw)          { setCpwErr('Passwords do not match');    valid = false; }
    else setCpwErr('');
    if (!valid) return;

    setLoading(true);
    try {
      await authService.resetPassword({
        email: email.trim(), otp: otpInput.join(''),
        newPassword: newPw, confirmPassword: confirmPw,
      });
      setDone(true);
      toast.success('Password reset successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Success screen ── */
  if (done) return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4
                    bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950">
      <div className="auth-blob w-80 h-80 bg-green-500 top-0 right-0 float" />
      <div className="relative z-10 w-full max-w-md text-center scale-pop">
        <div className="glass rounded-3xl shadow-2xl p-10">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <MdCheckCircle size={44} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800">Password Reset!</h2>
          <p className="text-slate-500 text-sm mt-2 mb-7">
            Your password has been updated. You can now sign in with your new password.
          </p>
          <button onClick={() => navigate('/login')}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700
                       text-white font-semibold py-3 rounded-xl transition-all duration-200
                       flex items-center justify-center gap-2 text-sm">
            Go to Sign In <MdArrowForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4
                    bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950">

      <div className="auth-blob w-96 h-96 bg-blue-500 -top-20 -left-20 float" style={{ animationDelay: '0s' }} />
      <div className="auth-blob w-72 h-72 bg-purple-500 bottom-0 -right-16 float" style={{ animationDelay: '1.5s' }} />
      <div className="absolute inset-0 opacity-[0.03]"
           style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="relative z-10 w-full max-w-md scale-pop">

        {/* Brand */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center mb-3 relative">
            <div className="absolute inset-0 bg-blue-500 rounded-2xl opacity-20 blur-xl" />
            <div className="relative w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600
                            rounded-2xl shadow-2xl flex items-center justify-center">
              <MdStorefront className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-2xl font-extrabold text-white">Reset Password</h1>
          <p className="text-blue-300/70 text-sm mt-1">DAB Enterprise BWS</p>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl shadow-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

          <div className="p-7">
            <Steps current={step} />
            <p className="text-center text-xs font-semibold text-slate-500 uppercase tracking-widest mb-6">
              Step {step} of 3 — {STEP_LABELS[step - 1]}
            </p>

            {/* ── STEP 1: Email ── */}
            {step === 1 && (
              <form onSubmit={handleRequestOtp} className="space-y-5">
                <p className="text-sm text-slate-600 text-center">
                  Enter the email address linked to your account.
                </p>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email" value={email}
                    onChange={e => { setEmail(e.target.value); setEmailErr(''); }}
                    placeholder="your@email.com" autoComplete="email"
                    className={`input-base ${emailErr ? 'error' : ''}`}
                  />
                  {emailErr && <p className="text-red-500 text-xs mt-1">⚠ {emailErr}</p>}
                </div>

                <button type="submit" disabled={loading}
                  className="group w-full relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600
                             hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60
                             text-white font-semibold py-3 rounded-xl shadow-lg shadow-blue-500/30
                             transition-all duration-300 flex items-center justify-center gap-2 text-sm">
                  <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%]
                                   transition-transform duration-700 skew-x-12" />
                  {loading
                    ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating OTP…</>
                    : <>Send Reset Code <MdArrowForward size={18} className="group-hover:translate-x-1 transition-transform" /></>
                  }
                </button>
              </form>
            )}

            {/* ── STEP 2: OTP ── */}
            {step === 2 && (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <p className="text-sm text-slate-600 text-center">
                  Code generated for <strong>{maskedEmail}</strong>.
                </p>

                {/* OTP display */}
                <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50
                                border-2 border-blue-200 p-5 text-center">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-3">
                    Your Reset Code
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    {generatedOtp.split('').map((digit, i) => (
                      <div key={i}
                        className="w-10 h-12 rounded-xl bg-white border-2 border-blue-300
                                   flex items-center justify-center text-2xl font-extrabold
                                   text-blue-700 shadow-sm">
                        {digit}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-blue-500 mt-3 font-medium">⏱ Expires in 10 minutes</p>
                </div>

                {/* OTP input */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3 text-center">
                    Enter the code above
                  </label>
                  <div className="flex items-center justify-center gap-2" onPaste={handleOtpPaste}>
                    {otpInput.map((digit, i) => (
                      <input
                        key={i} id={`otp-${i}`}
                        type="text" inputMode="numeric" maxLength={1} value={digit}
                        onChange={e => handleOtpChange(i, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(i, e)}
                        style={{ height: '52px', width: '44px' }}
                        className={`text-center text-xl font-bold border-2 rounded-xl
                                    focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all
                                    ${digit ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-300 bg-white text-slate-800'}
                                    ${otpErr ? 'border-red-400 bg-red-50' : ''}`}
                      />
                    ))}
                  </div>
                  {otpErr && <p className="text-red-500 text-xs mt-2 text-center">⚠ {otpErr}</p>}
                </div>

                <div className="flex gap-3">
                  <button type="button"
                    onClick={() => { setStep(1); setOtpInput(['','','','','','']); setGeneratedOtp(''); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                               border-2 border-slate-200 text-slate-600 text-sm font-semibold
                               hover:bg-slate-50 transition-colors">
                    <MdArrowBack size={16} /> Back
                  </button>
                  <button type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600
                               hover:from-blue-700 hover:to-indigo-700
                               text-white font-semibold py-2.5 rounded-xl text-sm
                               shadow-lg shadow-blue-500/30 transition-all duration-200
                               flex items-center justify-center gap-2">
                    Verify Code <MdArrowForward size={16} />
                  </button>
                </div>

                <div className="text-center">
                  <button type="button" onClick={handleRequestOtp} disabled={loading}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-500
                               hover:text-blue-600 transition-colors disabled:opacity-40">
                    <MdRefresh size={14} /> Generate a new code
                  </button>
                </div>
              </form>
            )}

            {/* ── STEP 3: New Password ── */}
            {step === 3 && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <p className="text-sm text-slate-600 text-center">
                  OTP verified ✓ — Set your new password below.
                </p>

                {/* New password */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'} value={newPw}
                      onChange={e => { setNewPw(e.target.value); setPwErr(''); }}
                      placeholder="Min 8 chars, uppercase, number, symbol"
                      autoComplete="new-password"
                      className={`input-base pr-11 ${pwErr ? 'error' : ''}`}
                    />
                    <button type="button" tabIndex={-1} onClick={() => setShowPw(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPw ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                    </button>
                  </div>
                  {pwErr && <p className="text-red-500 text-xs mt-1">⚠ {pwErr}</p>}

                  {/* Strength bar */}
                  {newPw.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`strength-bar h-full ${strength.level.color}`}
                               style={{ width: strength.level.w }} />
                        </div>
                        <span className={`text-xs font-semibold ${strength.level.text}`}>
                          {strength.level.label}
                        </span>
                      </div>
                      <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                        {[
                          { ok: strength.checks.length,    text: '8+ characters'    },
                          { ok: strength.checks.uppercase, text: 'Uppercase letter'  },
                          { ok: strength.checks.number,    text: 'Number (0–9)'      },
                          { ok: strength.checks.special,   text: 'Special character' },
                        ].map(({ ok, text }) => (
                          <li key={text} className={`flex items-center gap-1 text-xs ${ok ? 'text-green-600' : 'text-slate-400'}`}>
                            <MdCheckCircle size={12} className={ok ? 'text-green-500' : 'opacity-30'} />
                            {text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCpw ? 'text' : 'password'} value={confirmPw}
                      onChange={e => { setConfirmPw(e.target.value); setCpwErr(''); }}
                      placeholder="Re-enter new password" autoComplete="new-password"
                      className={`input-base pr-20 ${cpwErr ? 'error' : ''}`}
                    />
                    {confirmPw.length > 0 && (
                      <span className="absolute right-10 top-1/2 -translate-y-1/2">
                        {confirmPw === newPw
                          ? <MdCheckCircle size={16} className="text-green-500" />
                          : <span className="text-red-400 text-sm font-bold">✗</span>}
                      </span>
                    )}
                    <button type="button" tabIndex={-1} onClick={() => setShowCpw(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showCpw ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                    </button>
                  </div>
                  {cpwErr && <p className="text-red-500 text-xs mt-1">⚠ {cpwErr}</p>}
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setStep(2)}
                    className="p-2.5 rounded-xl border-2 border-slate-200 text-slate-600
                               hover:bg-slate-50 transition-colors">
                    <MdArrowBack size={18} />
                  </button>
                  <button type="submit" disabled={loading}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600
                               hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60
                               text-white font-semibold py-2.5 rounded-xl text-sm
                               shadow-lg shadow-indigo-500/30 transition-all duration-200
                               flex items-center justify-center gap-2">
                    {loading
                      ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Resetting…</>
                      : <>Reset Password <MdArrowForward size={16} /></>
                    }
                  </button>
                </div>
              </form>
            )}

            {/* Back to login */}
            <div className="mt-6 text-center">
              <Link to="/login"
                className="inline-flex items-center gap-1.5 text-sm text-slate-500
                           hover:text-blue-600 transition-colors font-medium">
                <MdArrowBack size={15} /> Back to Sign In
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500/50 mt-5">
          © {new Date().getFullYear()} DAB Enterprise Ltd · Kigali, Rwanda
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
