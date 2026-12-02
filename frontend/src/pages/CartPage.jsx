import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import RazorpayModal from '../components/RazorpayModal.jsx';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles,
  MapPin,
  Phone,
  User as UserIcon,
  AlertCircle
} from 'lucide-react';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart, subtotal, tax, deliveryFee, grandTotal } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Delivery Form State
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '100 Baker Street, Central Avenue, Apt 4B');
  const [phone, setPhone] = useState(user?.phone || '9876543210');
  const [recipientName, setRecipientName] = useState(user?.name || 'Valued Customer');
  
  // Checkout & Modal State
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [orderDetailsForRazorpay, setOrderDetailsForRazorpay] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleInitiateCheckout = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!deliveryAddress.trim() || !phone.trim()) {
      setErrorMessage('Please provide a valid delivery address and contact phone number.');
      return;
    }

    if (!isAuthenticated) {
      navigate('/login', { state: { returnTo: '/cart' } });
      return;
    }

    setLoading(true);
    try {
      // 1. Create Razorpay order on backend (which also validates inventory stock!)
      const res = await api.orders.createRazorpayOrder({
        items: cart,
        totalAmount: grandTotal,
        deliveryAddress,
        phone
      });

      if (res.success) {
        setOrderDetailsForRazorpay({
          ...res,
          totalAmount: grandTotal,
          deliveryAddress,
          phone
        });
        setIsRazorpayOpen(true);
      }
    } catch (err) {
      console.error('Checkout failed:', err);
      setErrorMessage(err.message || 'Failed to initiate Razorpay checkout. Please check stock or try again.');
    } finally {
      setLoading(false);
    }
  };

  // Called when Razorpay test payment modal "Success" is clicked
  const handlePaymentSuccess = async (paymentResponse) => {
    setIsRazorpayOpen(false);
    setLoading(true);

    try {
      // 2. Verify payment on backend, automatically decrement inventory stock, and create Order
      const res = await api.orders.verifyRazorpayPayment({
        ...paymentResponse,
        items: cart,
        totalAmount: grandTotal,
        deliveryAddress,
        phone
      });

      if (res.success && res.order) {
        clearCart();
        navigate(`/order-tracking/${res.order._id || res.order.id}`, {
          state: { newlyCreatedOrder: res.order }
        });
      }
    } catch (err) {
      console.error('Payment confirmation error:', err);
      setErrorMessage(err.message || 'Payment confirmation failed.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-stone-50 py-20">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="font-display font-black text-3xl text-stone-900">Your Cart is Empty</h2>
          <p className="text-sm text-stone-500 mt-2 max-w-md mx-auto">
            Looks like you haven't added any gourmet pies or custom creations yet.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link
              to="/"
              className="px-6 py-3 rounded-2xl bg-stone-900 text-white font-bold text-sm hover:bg-stone-800 transition-colors"
            >
              Browse Pizza Menu
            </Link>
            <Link
              to="/builder"
              className="px-6 py-3 rounded-2xl bg-orange-600 text-white font-bold text-sm flex items-center gap-2 hover:bg-orange-700 transition-colors shadow-md shadow-orange-600/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>Craft Custom Pie</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Title */}
        <div className="mb-8">
          <span className="text-xs font-black uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
            Order Review
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-stone-900 mt-2">
            Shopping Cart & Order Summary
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Review your pizzas, delivery address, and proceed to Razorpay test payment.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Cart Items List (Col span 7) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                <h3 className="font-display font-black text-lg text-stone-900">
                  Pizzas in Order ({cart.length})
                </h3>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="divide-y divide-stone-100">
                {cart.map((item, index) => (
                  <div key={item.cartItemId || index} className="py-5 flex items-start gap-4">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80'}
                      alt={item.name}
                      className="w-20 h-20 rounded-2xl object-cover shrink-0 bg-stone-100"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display font-bold text-base text-stone-900">
                            {item.name}
                          </h4>
                          {item.isCustom && (
                            <span className="inline-block mt-0.5 text-[10px] font-black uppercase tracking-wider bg-orange-100 text-orange-700 px-2 py-0.2 rounded">
                              Custom Crafted
                            </span>
                          )}
                        </div>
                        <p className="text-base font-black text-stone-900">
                          ₹{item.price * item.quantity}
                        </p>
                      </div>

                      {/* Custom Pizza Specs */}
                      {item.isCustom ? (
                        <div className="mt-2 text-xs text-stone-500 space-y-0.5 bg-stone-50 p-2.5 rounded-xl border border-stone-100 font-mono">
                          <p><strong>Base:</strong> {item.base}</p>
                          <p><strong>Sauce:</strong> {item.sauce}</p>
                          <p><strong>Cheese:</strong> {item.cheese}</p>
                          <p><strong>Veggies:</strong> {item.veggies?.join(', ') || 'None'}</p>
                        </div>
                      ) : (
                        <p className="text-xs text-stone-400 mt-1 line-clamp-1">{item.description}</p>
                      )}

                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between mt-3 pt-2">
                        <div className="flex items-center gap-2 bg-stone-100 rounded-xl p-1 border border-stone-200">
                          <button
                            type="button"
                            onClick={() => updateQuantity(index, item.quantity - 1)}
                            className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-stone-700 hover:bg-stone-50 shadow-2xs"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-stone-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(index, item.quantity + 1)}
                            className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-stone-700 hover:bg-stone-50 shadow-2xs"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(index)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
                          title="Remove Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Link to add more pizzas */}
            <div className="flex justify-between items-center px-2">
              <Link to="/" className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" />
                <span>Add more pizzas from menu</span>
              </Link>
              <Link to="/builder" className="text-xs font-bold text-amber-600 hover:underline flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Craft another custom pie</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Delivery Details & Order Summary (Col span 5) */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* Delivery Address & Contact Card */}
            <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs space-y-4">
              <h3 className="font-display font-black text-base text-stone-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span>Delivery Information</span>
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-stone-600 block mb-1">
                    Recipient Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Your Full Name"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-600 block mb-1">
                    Delivery Address
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                    <textarea
                      rows="2"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="House/Flat No, Street, Landmark, City"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-600 block mb-1">
                    Contact Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bill Summary Card */}
            <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs space-y-4">
              <h3 className="font-display font-black text-base text-stone-900 pb-3 border-b border-stone-100">
                Payment Summary
              </h3>

              <div className="space-y-2 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Items Subtotal:</span>
                  <span className="font-bold text-stone-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Taxes (5%):</span>
                  <span className="font-bold text-stone-900">₹{tax}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Partner Fee:</span>
                  <span className="font-bold text-stone-900">
                    {deliveryFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `₹${deliveryFee}`}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <div>
                  <p className="text-xs text-stone-400 font-medium">Grand Total</p>
                  <p className="text-2xl font-black text-stone-900">₹{grandTotal}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Razorpay Test</span>
                </div>
              </div>

              {/* Razorpay Test Trigger CTA */}
              <button
                type="button"
                onClick={handleInitiateCheckout}
                disabled={loading}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition-all hover:scale-101 disabled:opacity-50"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Proceed to Razorpay Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-stone-400">
                ⚡ Test Mode Integration: Clicking "Success" inside Razorpay modal completes the transaction.
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* Razorpay Test Checkout Modal */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        orderDetails={orderDetailsForRazorpay}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
