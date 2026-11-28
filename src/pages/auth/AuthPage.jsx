import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Gamepad2, Mail, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

export default function AuthPage() {
  const { loginUser, registerUser, showToast } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('LOGIN'); // 'LOGIN' | 'REGISTER' | 'FORGOT'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    if (mode === 'FORGOT') {
      try {
        const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (res.ok) {
          showToast(data.message, 'info');
          setMode('LOGIN');
        } else {
          showToast(data.error || 'Could not send reset email', 'error');
        }
      } catch {
        showToast('Cannot connect to server.', 'error');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const result =
      mode === 'LOGIN'
        ? await loginUser(email, password)
        : await registerUser(username, email, password);

    setSubmitting(false);

    if (result) {
      const savedUser =
        typeof result === 'object'
          ? result
          : JSON.parse(localStorage.getItem('gw_user') || 'null');

      if (savedUser && ['ADMIN', 'REFEREE'].includes(savedUser.role)) {
        navigate('/admin-ops');
      } else {
        navigate('/');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#141923] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center text-slate-950 font-black">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">GamerWager</h1>
            <p className="text-xs text-slate-400">1v1 Skill Escrow Arena (NGN)</p>
          </div>
        </div>

        {mode !== 'FORGOT' ? (
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0B0E14] border border-slate-800">
            <button
              type="button"
              onClick={() => setMode('LOGIN')}
              className={`py-2 rounded-lg text-xs font-extrabold transition ${
                mode === 'LOGIN' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('REGISTER')}
              className={`py-2 rounded-lg text-xs font-extrabold transition ${
                mode === 'REGISTER' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setMode('LOGIN')}
              className="text-xs font-bold text-cyan-400 inline-flex items-center gap-1 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </button>
            <h2 className="text-base font-black text-white">Reset Your Password</h2>
            <p className="text-xs text-slate-400">
              Enter your registered email address (Player or Admin). We will send you a 15-minute password reset link.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'REGISTER' && (
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Platform Username</label>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Jaymo_NG"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {mode !== 'FORGOT' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-300">Password</label>
                {mode === 'LOGIN' && (
                  <button
                    type="button"
                    onClick={() => setMode('FORGOT')}
                    className="text-[11px] font-bold text-cyan-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={mode === 'LOGIN' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#0B0E14] border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2"
          >
            {mode === 'FORGOT' && <Mail className="w-4 h-4" />}
            <span>
              {submitting
                ? 'Please wait...'
                : mode === 'LOGIN'
                ? 'Sign In to Arena'
                : mode === 'REGISTER'
                ? 'Create GamerWager Account'
                : 'Send Password Reset Link'}
            </span>
          </button>
        </form>

        <div className="pt-2 border-t border-slate-800 flex items-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Passwords are encrypted and browser-autofill enabled.</span>
        </div>
      </div>
    </div>
  );
}