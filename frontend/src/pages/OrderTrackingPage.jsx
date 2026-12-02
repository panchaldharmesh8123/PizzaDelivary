import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import api from '../services/api.js';
import { useSocket } from '../context/SocketContext.jsx';
import OrderStatusStepper from '../components/OrderStatusStepper.jsx';
import { 
  CheckCircle, 
  Clock, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Pizza, 
  ArrowLeft,
  Sparkles,
  RefreshCw,
  Receipt
} from 'lucide-react';

export default function OrderTrackingPage() {
  const { id } = useParams();
  const location = useLocation();
  const { socket, joinOrderRoom, isConnected } = useSocket();

  const [order, setOrder] = useState(location.state?.newlyCreatedOrder || null);
  const [loading, setLoading] = useState(!order);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  // Initial fetch and polling fallback
  const fetchOrder = async () => {
    try {
      const res = await api.orders.getById(id);
      if (res.success && res.order) {
        setOrder(res.order);
        setLastRefreshed(new Date());
      }
    } catch (err) {
      console.error('Error fetching order:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();

    // Setup polling fallback every 4 seconds (to guarantee real-time updates as per spec)
    const pollInterval = setInterval(fetchOrder, 4000);
    return () => clearInterval(pollInterval);
  }, [id]);

  // WebSocket real-time subscription
  useEffect(() => {
    if (!socket || !id) return;

    joinOrderRoom(id);

    // Listen to specific order updates
    const handleOrderUpdate = (updatedOrder) => {
      console.log('⚡ [Socket.IO] Real-time order update received:', updatedOrder);
      if (updatedOrder && (updatedOrder._id === id || updatedOrder.id === id || updatedOrder.orderNumber === id)) {
        setOrder(updatedOrder);
        setLastRefreshed(new Date());
      }
    };

    // Also listen to global status update broadcast
    const handleGlobalStatusUpdate = (payload) => {
      if (payload.orderId === id || payload.order?._id === id || payload.orderNumber === order?.orderNumber) {
        console.log('⚡ [Socket.IO] Order status changed:', payload.newStatus);
        setOrder(prev => ({
          ...prev,
          orderStatus: payload.newStatus,
          ...payload.order
        }));
        setLastRefreshed(new Date());
      }
    };

    socket.on(`order_update_${id}`, handleOrderUpdate);
    socket.on('order_status_updated', handleGlobalStatusUpdate);

    return () => {
      socket.off(`order_update_${id}`, handleOrderUpdate);
      socket.off('order_status_updated', handleGlobalStatusUpdate);
    };
  }, [socket, id, order?.orderNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-bold text-stone-700">Connecting to Real-time Order Tracker...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-stone-50 py-20 text-center">
        <div className="max-w-md mx-auto p-6 bg-white rounded-3xl border border-stone-200 shadow-xs">
          <h2 className="font-display font-black text-2xl text-stone-900">Order Not Found</h2>
          <p className="text-xs text-stone-500 mt-2">Could not retrieve order details with ID: {id}</p>
          <Link
            to="/"
            className="mt-6 inline-block px-5 py-2.5 rounded-xl bg-orange-600 text-white font-bold text-xs"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-12 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/orders"
            className="text-xs font-bold text-stone-600 hover:text-stone-900 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All My Orders</span>
          </Link>

          <div className="flex items-center gap-3">
            {/* Live Status indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-stone-200 text-xs text-stone-600">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
              <span className="font-mono text-[11px]">
                {isConnected ? 'Real-Time Connected' : 'Polling Active'}
              </span>
            </div>

            <button
              onClick={fetchOrder}
              title="Manual Refresh"
              className="p-2 rounded-full bg-white border border-stone-200 hover:bg-stone-50 text-stone-600 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Order Banner Card */}
        <div className="bg-gradient-to-r from-stone-900 to-stone-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-wrap items-center justify-between gap-6 border border-stone-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2.5 py-0.5 rounded-full">
                Order Confirmed
              </span>
              <span className="text-xs font-mono text-stone-400">
                #{order.orderNumber}
              </span>
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
              Live Order Tracker
            </h1>
            <p className="text-xs text-stone-400 mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs text-stone-400 block font-medium">Total Paid</span>
            <span className="text-3xl font-black text-amber-400">₹{order.totalAmount}</span>
            <span className="block text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-0.5">
              Razorpay Test Verified
            </span>
          </div>
        </div>

        {/* Real-time Order Status Stepper */}
        <OrderStatusStepper 
          currentStatus={order.orderStatus} 
          statusHistory={order.statusHistory || []} 
        />

        {/* 2-Column Details: Items in Order & Delivery Info */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left: Items Summary (Col span 7) */}
          <div className="md:col-span-7 bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-display font-black text-base text-stone-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-orange-600" />
                <span>Order Items Breakdown</span>
              </h3>
              <span className="text-xs font-bold text-stone-500">
                {order.items?.length || 0} item(s)
              </span>
            </div>

            <div className="divide-y divide-stone-100">
              {order.items?.map((item, idx) => (
                <div key={idx} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-stone-900 truncate">
                        {item.name}
                      </h4>
                      <span className="text-xs font-bold text-stone-500">x{item.quantity}</span>
                      {item.isCustom && (
                        <span className="text-[9px] font-black uppercase tracking-wider bg-orange-100 text-orange-700 px-1.5 py-0.2 rounded">
                          Custom
                        </span>
                      )}
                    </div>

                    {item.isCustom ? (
                      <div className="text-[11px] text-stone-500 mt-1 font-mono space-y-0.5">
                        <p>Crust: {item.base} | Sauce: {item.sauce}</p>
                        <p>Cheese: {item.cheese}</p>
                        <p>Veggies: {item.veggies?.join(', ') || 'None'}</p>
                      </div>
                    ) : (
                      <p className="text-[11px] text-stone-400 mt-0.5">Specialty Recipe Pie</p>
                    )}
                  </div>

                  <span className="font-bold text-sm text-stone-900 shrink-0">
                    ₹{item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
              <span>Payment Reference:</span>
              <span className="font-mono text-stone-800">{order.razorpayPaymentId || 'pay_test_verified'}</span>
            </div>
          </div>

          {/* Right: Delivery & Rider Info (Col span 5) */}
          <div className="md:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs space-y-4">
              <h3 className="font-display font-black text-base text-stone-900 flex items-center gap-2 pb-3 border-b border-stone-100">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span>Destination Details</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-stone-400 font-medium block">Recipient Name:</span>
                  <span className="font-bold text-stone-800 text-sm">
                    {order.user?.name || 'Customer'}
                  </span>
                </div>

                <div>
                  <span className="text-stone-400 font-medium block">Delivery Address:</span>
                  <p className="font-medium text-stone-800 mt-0.5 leading-relaxed bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                    {order.deliveryAddress}
                  </p>
                </div>

                <div>
                  <span className="text-stone-400 font-medium block">Contact Phone:</span>
                  <span className="font-mono font-bold text-stone-800">
                    {order.phone}
                  </span>
                </div>
              </div>
            </div>

            {/* Kitchen Status Live Card */}
            <div className="bg-orange-50 border border-orange-200 rounded-3xl p-5 text-orange-950">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-orange-600" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-orange-800">
                  Live Oven Guarantee
                </h4>
              </div>
              <p className="text-xs text-orange-900 mt-2 leading-relaxed">
                Whenever our kitchen team advances your order status in the admin console, your tracker updates here automatically without refreshing!
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
