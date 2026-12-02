import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  Pizza, 
  Clock, 
  ArrowRight, 
  ShoppingBag, 
  CheckCircle2, 
  AlertCircle,
  Flame,
  Bike
} from 'lucide-react';

export default function UserOrdersPage() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.orders.getMyOrders();
        if (res.success) {
          setOrders(res.orders || []);
        }
      } catch (err) {
        console.error('Failed to fetch user orders:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Order Received':
        return <span className="bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"><Clock className="w-3 h-3" /> Received</span>;
      case 'In Kitchen':
        return <span className="bg-orange-100 text-orange-800 border border-orange-200 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"><Flame className="w-3 h-3" /> In Kitchen</span>;
      case 'Sent to Delivery':
        return <span className="bg-sky-100 text-sky-800 border border-sky-200 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"><Bike className="w-3 h-3" /> Out for Delivery</span>;
      case 'Delivered':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Delivered</span>;
      default:
        return <span className="bg-stone-100 text-stone-700 px-2.5 py-0.5 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-50 py-20 text-center">
        <div className="max-w-md mx-auto p-8 bg-white rounded-3xl border border-stone-200 shadow-xs">
          <Pizza className="w-12 h-12 text-orange-600 mx-auto mb-3" />
          <h2 className="font-display font-black text-2xl text-stone-900">Sign in to view orders</h2>
          <p className="text-xs text-stone-500 mt-1">Please sign in to access your order history and live tracking.</p>
          <Link
            to="/login"
            className="mt-6 inline-block px-6 py-2.5 rounded-xl bg-orange-600 text-white font-bold text-xs"
          >
            Sign In Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-12 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
            Account Dashboard
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-stone-900 mt-2">
            My Orders & Tracking
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Track active deliveries in real-time or view past gourmet pizza receipts.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-stone-600">Retrieving order history...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8">
            <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="font-display font-bold text-lg text-stone-800">No Orders Yet</h3>
            <p className="text-xs text-stone-500 mt-1">You haven't placed any orders yet. Ready for hot woodfired pizza?</p>
            <Link
              to="/"
              className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-orange-600 text-white font-bold text-xs"
            >
              Order Now
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id || order.id}
                className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-black text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                      #{order.orderNumber}
                    </span>
                    {getStatusBadge(order.orderStatus)}
                  </div>

                  <p className="text-xs text-stone-400">
                    Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                  </p>

                  <div className="pt-1">
                    <p className="text-xs font-bold text-stone-800 line-clamp-1">
                      {order.items?.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-stone-100">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-stone-400 font-medium block">Total Paid</span>
                    <span className="text-lg font-black text-stone-900">₹{order.totalAmount}</span>
                  </div>

                  <Link
                    to={`/order-tracking/${order._id || order.id}`}
                    className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <span>Track Live</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
