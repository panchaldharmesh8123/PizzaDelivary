import React, { useState } from 'react';
import { ShieldCheck, CreditCard, Smartphone, CheckCircle, X, AlertCircle } from 'lucide-react';

export default function RazorpayModal({ isOpen, onClose, orderDetails, onSuccess }) {
  if (!isOpen || !orderDetails) return null;

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);

  const amount = orderDetails.totalAmount || orderDetails.amount || 0;
  const razorpayOrderId = orderDetails.razorpayOrder?.id || `order_test_${Date.now()}`;

  const handleSimulateSuccess = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onSuccess({
        razorpay_payment_id: `pay_test_${Math.random().toString(36).substring(2, 12)}`,
        razorpay_order_id: razorpayOrderId,
        razorpay_signature: 'test_razorpay_signature_verified'
      });
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-stone-200 animate-in zoom-in-95 duration-200">
        
        {/* Razorpay Brand Header */}
        <div className="bg-[#0c2340] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0284c7] flex items-center justify-center text-white font-black text-lg shadow-sm">
              R
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm tracking-tight">Razorpay</span>
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-stone-900 px-1.5 py-0.2 rounded font-mono">
                  TEST MODE
                </span>
              </div>
              <p className="text-[11px] text-sky-200">SliceHaven Gourmet Pizzeria</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-stone-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Amount bar */}
        <div className="bg-stone-50 px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div>
            <span className="text-xs text-stone-500 font-medium">Order Total to Pay</span>
            <p className="text-2xl font-black text-stone-900">₹{amount}</p>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <ShieldCheck className="w-4 h-4" />
            <span>256-bit SSL</span>
          </div>
        </div>

        {/* Test Mode Notification */}
        <div className="p-6 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-900">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold">Official Razorpay Test Gateway</p>
              <p className="text-amber-800 mt-0.5">
                In accordance with project guidelines, clicking <strong>"Success"</strong> simulates a validated transaction and automatically confirms your order in the kitchen.
              </p>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-2">
              Select Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-xs font-bold transition-all ${
                  paymentMethod === 'card'
                    ? 'border-sky-600 bg-sky-50 text-sky-900 shadow-xs'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                }`}
              >
                <CreditCard className="w-4 h-4 text-sky-600" />
                <span>Card (Test 4111)</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`p-3 rounded-2xl border flex items-center gap-2.5 text-xs font-bold transition-all ${
                  paymentMethod === 'upi'
                    ? 'border-sky-600 bg-sky-50 text-sky-900 shadow-xs'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                }`}
              >
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span>UPI / QR</span>
              </button>
            </div>
          </div>

          {/* Order reference details */}
          <div className="bg-stone-100 rounded-xl p-3 text-[11px] space-y-1 font-mono text-stone-600">
            <p className="truncate"><strong>Order ID:</strong> {razorpayOrderId}</p>
            <p><strong>Customer:</strong> {orderDetails.user?.email || 'customer@slicehaven.com'}</p>
          </div>
        </div>

        {/* Footer CTAs */}
        <div className="p-6 bg-stone-50 border-t border-stone-200 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="flex-1 py-3 px-4 rounded-xl border border-stone-300 text-stone-700 font-bold text-sm hover:bg-stone-100 transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSimulateSuccess}
            disabled={processing}
            className="flex-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:shadow-xl"
          >
            {processing ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Success (Confirm Order)</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
