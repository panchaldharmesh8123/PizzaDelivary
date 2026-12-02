import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { Mail, Pizza, ArrowRight, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [responseInfo, setResponseInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please provide your account email.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.auth.forgotPassword(email);
      setResponseInfo(res);
    } catch (err) {
      setError(err.message || 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 py-16 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        
        {/* Brand header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md">
              <Pizza className="w-7 h-7" />
            </div>
          </Link>
          <h1 className="font-display font-black text-3xl text-stone-900">Forgot Password</h1>
          <p className="text-xs text-stone-500 mt-1">We'll dispatch a secure password reset link to your email</p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-stone-200/90 shadow-sm space-y-5">
          
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {responseInfo ? (
            <div className="space-y-4 text-center animate-in zoom-in-95">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-lg text-stone-900">Reset Email Dispatched</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                If an account with <strong>{email}</strong> exists, an email with a 1-hour reset link has been dispatched via Nodemailer.
              </p>

              {/* Dev/Test direct reset link helper */}
              {responseInfo.resetUrl && (
                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-left text-xs space-y-2 mt-4 font-mono text-stone-700">
                  <p className="font-bold text-orange-600">⚡ Test Mode Direct Reset Link:</p>
                  <a
                    href={responseInfo.resetUrl}
                    className="block text-center py-2 px-3 rounded-xl bg-orange-600 text-white font-bold hover:bg-orange-700 transition-colors shadow-2xs font-sans text-xs"
                  >
                    Open Password Reset Page
                  </a>
                </div>
              )}

              <div className="pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Account Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm uppercase tracking-wider shadow-md shadow-orange-600/20 transition-all hover:shadow-lg disabled:opacity-50"
              >
                {loading ? 'Sending Link...' : 'Send Reset Link'}
              </button>

              <div className="pt-3 text-center">
                <Link
                  to="/login"
                  className="text-xs font-bold text-stone-500 hover:text-stone-800"
                >
                  Remember password? Sign In
                </Link>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
