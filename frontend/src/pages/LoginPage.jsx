import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { Pizza, Lock, Mail, ArrowRight, AlertCircle, CheckCircle, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [resendSuccess, setResendSuccess] = useState('');

  const returnTo = location.state?.returnTo || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setUnverifiedEmail('');
    setResendSuccess('');

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.success) {
        navigate(returnTo);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed.');
      if (err.message?.toLowerCase().includes('not verified') || err.message?.toLowerCase().includes('verify')) {
        setUnverifiedEmail(email);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      const res = await api.auth.resendVerification(unverifiedEmail);
      if (res.success) {
        setResendSuccess(
          res.verifyUrl 
            ? `Verification email resent! Test link: ${res.verifyUrl}`
            : 'Verification link resent to your email.'
        );
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const fillDemoCustomer = () => {
    setEmail('user@slicehaven.com');
    setPassword('user123');
  };

  return (
    <div className="min-h-screen bg-stone-50 py-16 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        
        {/* Brand header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/25">
              <Pizza className="w-7 h-7" />
            </div>
          </Link>
          <h1 className="font-display font-black text-3xl text-stone-900">Welcome Back</h1>
          <p className="text-xs text-stone-500 mt-1">Sign in to your SliceHaven customer account</p>
        </div>

        {/* Demo Credentials Quick-Fill Banner */}
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between gap-3 shadow-2xs">
          <div className="text-xs">
            <p className="font-bold">Demo Customer Credentials</p>
            <p className="text-[11px] text-amber-800 font-mono">user@slicehaven.com / user123</p>
          </div>
          <button
            type="button"
            onClick={fillDemoCustomer}
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0 transition-colors"
          >
            Fill Demo
          </button>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-8 border border-stone-200/90 shadow-sm space-y-5">
          
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span>{error}</span>
                {unverifiedEmail && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="block font-bold text-rose-900 underline mt-1"
                  >
                    Click here to resend verification email
                  </button>
                )}
              </div>
            </div>
          )}

          {resendSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{resendSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-stone-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm uppercase tracking-wider shadow-md shadow-orange-600/20 transition-all hover:shadow-lg disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-stone-100 text-center">
            <p className="text-xs text-stone-500">
              Don't have an account yet?{' '}
              <Link to="/register" className="font-bold text-orange-600 hover:underline">
                Register here
              </Link>
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
