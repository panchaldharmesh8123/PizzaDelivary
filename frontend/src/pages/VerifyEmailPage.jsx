import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { CheckCircle, AlertCircle, ArrowRight, Pizza, RefreshCw } from 'lucide-react';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const [manualToken, setManualToken] = useState('');

  const verifyToken = async (tok) => {
    if (!tok) {
      setStatus('error');
      setMessage('No verification token found in URL.');
      return;
    }

    setStatus('verifying');
    try {
      const res = await api.auth.verifyEmail(tok);
      if (res.success) {
        setStatus('success');
        setMessage(res.message || 'Your email address has been successfully verified!');
      }
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'Verification failed. The token may be invalid or expired.');
    }
  };

  useEffect(() => {
    if (token) {
      verifyToken(token);
    } else {
      setStatus('input');
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-stone-50 py-20 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-stone-200/90 shadow-sm text-center">
        
        {/* Brand Icon */}
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md mx-auto mb-6">
          <Pizza className="w-7 h-7" />
        </div>

        {status === 'verifying' && (
          <div className="space-y-4">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="font-display font-black text-2xl text-stone-900">Verifying Email...</h2>
            <p className="text-xs text-stone-500">Please hold on while we validate your security token.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h2 className="font-display font-black text-2xl text-stone-900">Email Verified!</h2>
            <p className="text-xs text-stone-600 leading-relaxed">{message}</p>
            <div className="pt-4">
              <Link
                to="/login"
                className="w-full py-3.5 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-md shadow-orange-600/20"
              >
                <span>Proceed to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="font-display font-black text-2xl text-stone-900">Verification Issue</h2>
            <p className="text-xs text-rose-700 leading-relaxed">{message}</p>
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/login"
                className="text-xs font-bold text-orange-600 hover:underline"
              >
                Go to Sign In
              </Link>
            </div>
          </div>
        )}

        {status === 'input' && (
          <div className="space-y-4">
            <h2 className="font-display font-black text-2xl text-stone-900">Enter Verification Token</h2>
            <p className="text-xs text-stone-500">Paste the verification token received in your email:</p>
            <input
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Paste 64-character token..."
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-mono"
            />
            <button
              onClick={() => verifyToken(manualToken.trim())}
              disabled={!manualToken.trim()}
              className="w-full py-3 rounded-xl bg-orange-600 text-white font-bold text-xs uppercase disabled:opacity-50"
            >
              Verify Token
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
