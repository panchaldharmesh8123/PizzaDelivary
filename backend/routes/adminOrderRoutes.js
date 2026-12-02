import express from 'express';
import { db } from '../config/db.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = express.Router();

let ioInstance = null;
export function setAdminOrderSocket(io) {
  ioInstance = io;
}

/**
 * @route   GET /api/admin/orders
 * @desc    Get all orders across system with filtering options
 * @access  Admin Only
 */
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const orders = await db.Order.find();

    const filtered = status && status !== 'all'
      ? orders.filter(o => o.orderStatus.toLowerCase() === status.toLowerCase())
      : orders;

    res.json({
      success: true,
      count: filtered.length,
      orders: filtered
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PATCH /api/admin/orders/:id/status
 * @desc    Update order status and broadcast via WebSockets in real time
 * @access  Admin Only
 */
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const validStatuses = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const order = await db.Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const updated = await db.Order.findByIdAndUpdate(id, {
      orderStatus: status,
      statusNote: note || `Kitchen moved status to ${status}`
    }, { new: true });

    // 🚀 Broadcast Real-time Status Change via WebSockets
    if (ioInstance) {
      // Broadcast to specific order channel
      ioInstance.emit(`order_update_${updated._id || updated.id}`, updated);
      // Broadcast general event for all active dashboards
      ioInstance.emit('order_status_updated', {
        orderId: updated._id || updated.id,
        orderNumber: updated.orderNumber,
        newStatus: updated.orderStatus,
        order: updated
      });
    }

    console.log(`⚡ Order ${updated.orderNumber} status changed: "${order.orderStatus}" ➔ "${status}"`);

    res.json({
      success: true,
      message: `Order status updated to "${status}"`,
      order: updated
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/admin/metrics
 * @desc    Get aggregate statistics for Admin Dashboard
 * @access  Admin Only
 */
router.get('/metrics', protect, adminOnly, async (req, res) => {
  try {
    const orders = await db.Order.find();
    const inventory = await db.Inventory.find();
    const alerts = await db.Alert.find();

    const totalRevenue = orders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    const activeOrders = orders.filter(o => 
      ['Order Received', 'In Kitchen', 'Sent to Delivery'].includes(o.orderStatus)
    ).length;

    const completedOrders = orders.filter(o => o.orderStatus === 'Delivered').length;
    const lowStockCount = inventory.filter(i => i.stock < i.threshold).length;

    res.json({
      success: true,
      metrics: {
        totalOrders: orders.length,
        totalRevenue,
        activeOrders,
        completedOrders,
        lowStockItems: lowStockCount,
        totalAlerts: alerts.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
