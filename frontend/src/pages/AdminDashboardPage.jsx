import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import api from '../services/api.js';
import { 
  ShieldCheck, 
  Boxes, 
  ClipboardList, 
  Bell, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Flame, 
  Bike, 
  CheckCircle2, 
  Edit3, 
  RefreshCw, 
  LogOut, 
  Plus, 
  Minus, 
  X,
  Mail,
  Clock,
  Search,
  ExternalLink
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { adminUser, isAdminAuthenticated, adminLogout } = useAuth();
  const { socket, joinAdminRoom, isConnected } = useSocket();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('inventory'); // inventory, orders, alerts
  const [metrics, setMetrics] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    activeOrders: 0,
    lowStockItems: 0,
    totalAlerts: 0
  });

  // Inventory State
  const [inventory, setInventory] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [editingItem, setEditingItem] = useState(null);
  const [editStock, setEditStock] = useState(0);
  const [editThreshold, setEditThreshold] = useState(20);
  const [editPrice, setEditPrice] = useState(0);
  const [auditMessage, setAuditMessage] = useState(null);

  // Orders State
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Alerts State
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Protect Admin route
  useEffect(() => {
    if (!isAdminAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAdminAuthenticated, navigate]);

  // Join admin room for real-time notifications
  useEffect(() => {
    if (socket && isAdminAuthenticated) {
      joinAdminRoom();

      // Real-time new order listener
      const handleNewOrder = (newOrder) => {
        console.log('⚡ [Admin Socket] New order received:', newOrder);
        setOrders(prev => [newOrder, ...prev]);
        fetchMetrics();
      };

      // Real-time inventory change listener
      const handleInventoryUpdated = (updatedInventory) => {
        console.log('⚡ [Admin Socket] Inventory updated broadcast');
        setInventory(updatedInventory);
        fetchMetrics();
      };

      // Real-time inventory low-stock alert listener
      const handleInventoryAlert = (alertData) => {
        console.log('🚨 [Admin Socket] Low stock alert received:', alertData);
        setAuditMessage({
          type: 'alert',
          text: `🚨 Urgent: ${alertData.lowStockItems?.length || 'Items'} below threshold! Alert email sent to admin.`
        });
        fetchAlerts();
        fetchMetrics();
      };

      socket.on('new_order_placed', handleNewOrder);
      socket.on('inventory_updated', handleInventoryUpdated);
      socket.on('inventory_alert', handleInventoryAlert);

      return () => {
        socket.off('new_order_placed', handleNewOrder);
        socket.off('inventory_updated', handleInventoryUpdated);
        socket.off('inventory_alert', handleInventoryAlert);
      };
    }
  }, [socket, isAdminAuthenticated]);

  // Fetch data
  const fetchMetrics = async () => {
    try {
      const res = await api.adminOrders.getMetrics();
      if (res.success) setMetrics(res.metrics);
    } catch (err) {
      console.error('Failed to fetch metrics:', err);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await api.inventory.getAdminAll();
      if (res.success) setInventory(res.items || []);
    } catch (err) {
      console.error('Failed to fetch inventory:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.adminOrders.getAll();
      if (res.success) setOrders(res.orders || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await api.inventory.getAlerts();
      if (res.success) setAlerts(res.alerts || []);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    await Promise.all([fetchMetrics(), fetchInventory(), fetchOrders(), fetchAlerts()]);
    setLoading(false);
  };

  useEffect(() => {
    if (isAdminAuthenticated) {
      refreshAll();

      // Polling fallback for serverless environments where WebSockets aren't active
      const pollTimer = setInterval(() => {
        if (!socket) {
          fetchMetrics();
          fetchInventory();
          fetchOrders();
        }
      }, 5000);

      return () => clearInterval(pollTimer);
    }
  }, [isAdminAuthenticated, socket]);

  // Manual Stock Edit Handlers
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditStock(item.stock);
    setEditThreshold(item.threshold);
    setEditPrice(item.price);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const res = await api.inventory.updateItem(editingItem._id || editingItem.id, {
        stock: editStock,
        threshold: editThreshold,
        price: editPrice
      });

      if (res.success) {
        setEditingItem(null);
        await fetchInventory();
        await fetchMetrics();
        setAuditMessage({ type: 'success', text: `Updated "${res.item.name}" stock to ${res.item.stock}.` });
        setTimeout(() => setAuditMessage(null), 4000);
      }
    } catch (err) {
      alert('Failed to update stock: ' + err.message);
    }
  };

  // Trigger manual threshold audit (node-cron simulator)
  const handleTriggerAudit = async () => {
    setAuditMessage({ type: 'info', text: 'Executing node-cron scheduled inventory audit...' });
    try {
      const res = await api.inventory.triggerAudit();
      setAuditMessage({
        type: res.result.triggered ? 'alert' : 'success',
        text: res.message
      });
      await fetchAlerts();
      await fetchMetrics();
    } catch (err) {
      setAuditMessage({ type: 'error', text: 'Audit failed: ' + err.message });
    }
  };

  // Order Status Transition Handler
  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await api.adminOrders.updateStatus(orderId, newStatus, `Advanced by Admin Console to ${newStatus}`);
      if (res.success) {
        // Update local order list immediately
        setOrders(prev => prev.map(o => (o._id === orderId || o.id === orderId) ? res.order : o));
        await fetchMetrics();
      }
    } catch (err) {
      alert('Failed to update order status: ' + err.message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Filtered Inventory
  const filteredInventory = inventory.filter(item => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  // Filtered Orders
  const filteredOrders = orders.filter(order => {
    if (orderStatusFilter === 'all') return true;
    return order.orderStatus.toLowerCase() === orderStatusFilter.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 pb-24">
      
      {/* Top Admin Navigation Bar */}
      <header className="bg-stone-950 text-white border-b border-stone-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold shadow-md shadow-orange-500/20">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-black text-lg text-white">
                    SliceHaven Admin
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-stone-950 px-2 py-0.2 rounded font-mono">
                    Control Center
                  </span>
                </div>
                <p className="text-[11px] text-stone-400">Inventory & Real-Time Orders</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-stone-900 border border-stone-800 text-stone-400">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
                <span>{isConnected ? 'Sockets: LIVE' : 'Sockets: POLLING'}</span>
              </div>

              <button
                onClick={refreshAll}
                title="Refresh All Data"
                className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  adminLogout();
                  navigate('/admin/login');
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Notification Toast Banner */}
        {auditMessage && (
          <div className={`p-4 rounded-2xl flex items-center justify-between text-xs sm:text-sm font-medium animate-in fade-in ${
            auditMessage.type === 'alert'
              ? 'bg-rose-100 text-rose-950 border border-rose-300 shadow-sm'
              : auditMessage.type === 'success'
                ? 'bg-emerald-100 text-emerald-950 border border-emerald-300 shadow-sm'
                : 'bg-amber-100 text-amber-950 border border-amber-300 shadow-sm'
          }`}>
            <div className="flex items-center gap-2.5">
              {auditMessage.type === 'alert' ? <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" /> : <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />}
              <span>{auditMessage.text}</span>
            </div>
            <button onClick={() => setAuditMessage(null)} className="p-1 hover:opacity-75">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 4 Metric Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-stone-500 font-medium">Total Orders</p>
              <h3 className="font-display font-black text-2xl text-stone-900">{metrics.totalOrders}</h3>
              <p className="text-[10px] text-stone-400 mt-0.5">{metrics.activeOrders} active in pipeline</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-stone-500 font-medium">Gross Revenue</p>
              <h3 className="font-display font-black text-2xl text-stone-900">₹{metrics.totalRevenue}</h3>
              <p className="text-[10px] text-emerald-600 font-bold mt-0.5">Razorpay Test Mode</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              metrics.lowStockItems > 0 ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-stone-100 text-stone-600'
            }`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-stone-500 font-medium">Low Stock Items</p>
              <h3 className={`font-display font-black text-2xl ${
                metrics.lowStockItems > 0 ? 'text-rose-600' : 'text-stone-900'
              }`}>
                {metrics.lowStockItems}
              </h3>
              <p className="text-[10px] text-stone-400 mt-0.5">Below safety threshold</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-stone-500 font-medium">Audit Alerts</p>
              <h3 className="font-display font-black text-2xl text-stone-900">{metrics.totalAlerts}</h3>
              <p className="text-[10px] text-amber-700 font-bold mt-0.5">node-cron scheduled</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation & Scheduled Audit Trigger */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-2 border-b border-stone-200">
          <div className="flex items-center gap-2 bg-stone-200 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'inventory' 
                  ? 'bg-white text-stone-950 shadow-xs' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Boxes className="w-4 h-4 text-orange-600" />
              <span>Inventory Stock ({inventory.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'orders' 
                  ? 'bg-white text-stone-950 shadow-xs' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-emerald-600" />
              <span>Incoming Orders ({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('alerts')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'alerts' 
                  ? 'bg-white text-stone-950 shadow-xs' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Bell className="w-4 h-4 text-amber-600" />
              <span>Email Audit Logs</span>
            </button>
          </div>

          {/* Trigger node-cron Audit Button */}
          <button
            onClick={handleTriggerAudit}
            className="px-4 py-2.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all hover:scale-102"
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Trigger Scheduled Stock Audit (node-cron)</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: INVENTORY MANAGEMENT DASHBOARD                          */}
        {/* ============================================================== */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: 'all', label: 'All Items' },
                  { key: 'base', label: 'Pizza Bases (5)' },
                  { key: 'sauce', label: 'Sauces (5)' },
                  { key: 'cheese', label: 'Cheeses (5)' },
                  { key: 'veggie', label: 'Vegetables (8)' }
                ].map(cat => (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      selectedCategory === cat.key
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-stone-500 font-medium">
                Showing {filteredInventory.length} items
              </div>
            </div>

            {/* Inventory Items Table */}
            <div className="bg-white rounded-3xl border border-stone-200/90 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 text-xs font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-4 px-6">Ingredient</th>
                      <th className="py-4 px-4">Category</th>
                      <th className="py-4 px-4 text-center">Current Stock</th>
                      <th className="py-4 px-4 text-center">Safety Threshold</th>
                      <th className="py-4 px-4 text-center">Status</th>
                      <th className="py-4 px-4 text-right">Unit Price</th>
                      <th className="py-4 px-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredInventory.map((item) => {
                      const isLowStock = item.stock < item.threshold;
                      const isOutOfStock = item.stock <= 0;

                      return (
                        <tr key={item._id || item.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="py-4 px-6 font-bold text-stone-900">
                            <div>
                              <span>{item.name}</span>
                              <p className="text-[11px] text-stone-400 font-normal line-clamp-1">{item.description}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-xs uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center font-mono font-black text-base">
                            <span className={isOutOfStock ? 'text-rose-600' : isLowStock ? 'text-amber-600' : 'text-stone-900'}>
                              {item.stock}
                            </span>
                            <span className="text-[10px] text-stone-400 block font-sans font-normal">units</span>
                          </td>
                          <td className="py-4 px-4 text-center font-mono text-stone-500 text-xs">
                            {item.threshold} units
                          </td>
                          <td className="py-4 px-4 text-center">
                            {isOutOfStock ? (
                              <span className="inline-block bg-rose-100 text-rose-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-rose-200">
                                OUT OF STOCK
                              </span>
                            ) : isLowStock ? (
                              <span className="inline-block bg-amber-100 text-amber-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-amber-200 animate-pulse">
                                LOW STOCK
                              </span>
                            ) : (
                              <span className="inline-block bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border border-emerald-200">
                                OPTIMAL
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right font-black text-stone-900">
                            ₹{item.price}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-orange-50 hover:border-orange-200 text-stone-700 hover:text-orange-600 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Adjust</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: LIVE ORDERS MANAGEMENT PANEL                            */}
        {/* ============================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            
            {/* Order Status Filters */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: 'all', label: 'All Orders' },
                  { key: 'Order Received', label: 'Order Received' },
                  { key: 'In Kitchen', label: 'In Kitchen' },
                  { key: 'Sent to Delivery', label: 'Sent to Delivery' },
                  { key: 'Delivered', label: 'Delivered' }
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setOrderStatusFilter(f.key)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      orderStatusFilter.toLowerCase() === f.key.toLowerCase()
                        ? 'bg-stone-900 text-white shadow-xs'
                        : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-stone-500 font-medium">
                {filteredOrders.length} orders matching filter
              </div>
            </div>

            {/* Orders Cards List */}
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
                <ClipboardList className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <h4 className="font-display font-bold text-base text-stone-800">No orders in this status</h4>
                <p className="text-xs text-stone-500 mt-1">Orders will appear here live when placed by customers.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map(order => (
                  <div
                    key={order._id || order.id}
                    className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-black text-stone-900 bg-stone-100 px-2.5 py-1 rounded-xl">
                          #{order.orderNumber}
                        </span>
                        <span className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                          order.orderStatus === 'Order Received' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                          order.orderStatus === 'In Kitchen' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
                          order.orderStatus === 'Sent to Delivery' ? 'bg-sky-100 text-sky-800 border border-sky-200' :
                          'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {order.orderStatus}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-stone-500">
                        <span>{new Date(order.createdAt).toLocaleTimeString()} ({new Date(order.createdAt).toLocaleDateString()})</span>
                        <span className="font-black text-base text-stone-900">₹{order.totalAmount}</span>
                      </div>
                    </div>

                    {/* Customer & Address Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-stone-50 p-4 rounded-2xl border border-stone-100">
                      <div>
                        <span className="text-stone-400 font-medium block">Customer:</span>
                        <span className="font-bold text-stone-900 text-sm">{order.user?.name || 'Customer'}</span>
                        <p className="text-[11px] text-stone-500">{order.user?.email}</p>
                      </div>

                      <div>
                        <span className="text-stone-400 font-medium block">Phone:</span>
                        <span className="font-mono font-bold text-stone-900">{order.phone}</span>
                      </div>

                      <div>
                        <span className="text-stone-400 font-medium block">Delivery Address:</span>
                        <p className="text-stone-800 line-clamp-2 leading-relaxed">{order.deliveryAddress}</p>
                      </div>
                    </div>

                    {/* Items Breakdown */}
                    <div className="space-y-1.5 text-xs">
                      <span className="text-stone-400 font-bold uppercase tracking-wider text-[10px]">
                        Order Items & Customizations:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl border border-stone-100 bg-white flex justify-between gap-2">
                            <div>
                              <p className="font-bold text-stone-900">{item.name} <span className="text-stone-400">x{item.quantity}</span></p>
                              {item.isCustom && (
                                <p className="text-[10px] text-stone-500 font-mono mt-0.5">
                                  {item.base} • {item.sauce} • {item.cheese} {item.veggies?.length ? `• ${item.veggies.join(', ')}` : ''}
                                </p>
                              )}
                            </div>
                            <span className="font-bold text-stone-900">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* One-Click Status Update Action Controls */}
                    <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-stone-400">
                        Payment: <span className="font-mono text-emerald-600 font-bold">PAID (Razorpay)</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-stone-500 mr-1">Update Status:</span>

                        {order.orderStatus === 'Order Received' && (
                          <button
                            onClick={() => handleUpdateStatus(order._id || order.id, 'In Kitchen')}
                            disabled={updatingOrderId === (order._id || order.id)}
                            className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all hover:scale-102"
                          >
                            <Flame className="w-3.5 h-3.5" />
                            <span>Send to Kitchen</span>
                          </button>
                        )}

                        {order.orderStatus === 'In Kitchen' && (
                          <button
                            onClick={() => handleUpdateStatus(order._id || order.id, 'Sent to Delivery')}
                            disabled={updatingOrderId === (order._id || order.id)}
                            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all hover:scale-102"
                          >
                            <Bike className="w-3.5 h-3.5" />
                            <span>Handover to Rider</span>
                          </button>
                        )}

                        {order.orderStatus === 'Sent to Delivery' && (
                          <button
                            onClick={() => handleUpdateStatus(order._id || order.id, 'Delivered')}
                            disabled={updatingOrderId === (order._id || order.id)}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all hover:scale-102"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Delivered</span>
                          </button>
                        )}

                        {order.orderStatus === 'Delivered' && (
                          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                            <CheckCircle className="w-4 h-4" />
                            <span>Completed & Delivered</span>
                          </span>
                        )}
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: ALERTS & SCHEDULED CRON LOGS                            */}
        {/* ============================================================== */}
        {activeTab === 'alerts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div>
                  <h3 className="font-display font-black text-lg text-stone-900">
                    Automated Inventory Audit Notifications (node-cron)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Emails dispatched to kitchen administrator when ingredient stocks fall below safety thresholds.
                  </p>
                </div>
                <button
                  onClick={handleTriggerAudit}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Run Audit Now</span>
                </button>
              </div>

              {alerts.length === 0 ? (
                <div className="py-12 text-center text-stone-500 text-xs">
                  No automated threshold alerts recorded yet. All stocks within safety margins!
                </div>
              ) : (
                <div className="divide-y divide-stone-100">
                  {alerts.map((alert, idx) => (
                    <div key={alert._id || idx} className="py-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-rose-100 text-rose-600">
                            <Mail className="w-4 h-4" />
                          </span>
                          <span className="font-bold text-xs text-stone-900">{alert.message || 'Low stock alert email'}</span>
                        </div>
                        <span className="text-[11px] font-mono text-stone-400">
                          {new Date(alert.sentAt || alert.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {alert.items?.map((it, i) => (
                          <span key={i} className="text-[11px] bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-md font-mono">
                            {it.name}: <strong>{it.stock}</strong> left (threshold: {it.threshold})
                          </span>
                        ))}
                      </div>

                      <p className="text-[11px] text-stone-400">
                        Dispatched to: <span className="font-mono text-stone-600">{alert.recipient}</span> via Nodemailer
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Manual Stock Update Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 border border-stone-200 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-600">
                  Manual Inventory Update
                </span>
                <h3 className="font-display font-black text-xl text-stone-900 mt-0.5">
                  {editingItem.name}
                </h3>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 rounded-full hover:bg-stone-100 text-stone-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 mt-5">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Current Units in Stock
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditStock(Math.max(0, editStock - 5))}
                    className="p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="flex-1 py-2 text-center font-mono font-black text-lg rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => setEditStock(editStock + 10)}
                    className="p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Low Stock Safety Threshold
                </label>
                <input
                  type="number"
                  min="1"
                  value={editThreshold}
                  onChange={(e) => setEditThreshold(Number(e.target.value))}
                  className="w-full px-4 py-2 text-sm rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-mono"
                />
                <p className="text-[10px] text-stone-400 mt-1">
                  When stock falls below this value, node-cron automatically alerts the admin.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Unit Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editPrice}
                  onChange={(e) => setEditPrice(Number(e.target.value))}
                  className="w-full px-4 py-2 text-sm rounded-xl border border-stone-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-mono"
                />
              </div>

              <div className="pt-4 border-t border-stone-100 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-600/20"
                >
                  Save Stock Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
