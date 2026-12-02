import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowRight, Pizza } from 'lucide-react';

export default function AdminLoginPage() {
  const { adminLogin, isAdminAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If already logged in as admin, go to dashboard
  React.useEffect(() => {
    if (isAdminAuthenticated) {
      navigate('/admin/dashboard');
    }
  }, [isAdminAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide administrative credentials.');
      return;
    }

    setLoading(true);
    try {
      const data = await adminLogin(email, password);
      if (data.success) {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      console.error('Admin login error:', err);
      setError(err.message || 'Administrative authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillAdminCredentials = () => {
    setEmail('admin@slicehaven.com');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen bg-stone-900 py-16 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-600 to-rose-600 flex items-center justify-center text-white shadow-xl shadow-orange-500/20 mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <span className="text-[11px] font-black uppercase tracking-widest bg-stone-800 text-amber-400 border border-stone-700 px-3 py-1 rounded-full">
            Restricted System
          </span>
          <h1 className="font-display font-black text-3xl text-white mt-3">
            Administrator Portal
          </h1>
          <p className="text-xs text-stone-400 mt-1">
            Kitchen inventory management & live order orchestration console
          </p>
        </div>

        {/* Demo Admin Quick-Fill Banner */}
        <div className="mb-6 p-4 rounded-2xl bg-stone-800/90 border border-stone-700 text-stone-200 flex items-center justify-between gap-3 shadow-lg">
          <div className="text-xs">
            <p className="font-bold text-amber-400">Pre-seeded Admin Access</p>
            <p className="text-[11px] text-stone-300 font-mono">admin@slicehaven.com / admin123</p>
          </div>
          <button
            type="button"
            onClick={fillAdminCredentials}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-black text-xs shrink-0 transition-colors"
          >
            Fill Admin
          </button>
        </div>

        {/* Admin Login Card */}
        <div className="bg-stone-950 rounded-3xl p-8 border border-stone-800 shadow-2xl space-y-5">
          
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300">
            <strong>Security Notice:</strong> This portal is completely isolated from user registration flows. Only designated kitchen admins can access.
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-stone-300 block mb-1">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@slicehaven.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-800 bg-stone-900 text-white text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-300 block mb-1">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-800 bg-stone-900 text-white text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-stone-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all hover:shadow-xl disabled:opacity-50"
            >
              {loading ? 'Validating Admin Access...' : 'Authorize Admin Session'}
            </button>
          </form>

          <div className="pt-4 border-t border-stone-800 text-center">
            <Link to="/" className="text-xs font-bold text-stone-400 hover:text-white transition-colors">
              Return to Customer Storefront
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
