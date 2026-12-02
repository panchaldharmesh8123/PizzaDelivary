import express from 'express';
import { db } from '../config/db.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';
import { checkStockThresholdsAndNotify } from '../utils/stockManager.js';

const router = express.Router();

let ioInstance = null;
export function setInventorySocket(io) {
  ioInstance = io;
}

/**
 * @route   GET /api/inventory
 * @desc    Get all inventory items (Public / User pizza builder)
 */
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const query = category ? { category } : {};
    const items = await db.Inventory.find(query);

    // Grouping helper
    const grouped = {
      bases: items.filter(i => i.category === 'base'),
      sauces: items.filter(i => i.category === 'sauce'),
      cheeses: items.filter(i => i.category === 'cheese'),
      veggies: items.filter(i => i.category === 'veggie')
    };

    res.json({
      success: true,
      count: items.length,
      items,
      grouped
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/admin/inventory
 * @desc    Get full inventory with low stock indicators (Admin Only)
 */
router.get('/admin', protect, adminOnly, async (req, res) => {
  try {
    const items = await db.Inventory.find();
    
    // Add computed status
    const formatted = items.map(item => ({
      ...item,
      isLowStock: item.stock < item.threshold,
      stockStatus: item.stock === 0 ? 'Out of Stock' : (item.stock < item.threshold ? 'Low Stock' : 'Optimal')
    }));

    const lowStockCount = formatted.filter(i => i.isLowStock).length;

    res.json({
      success: true,
      count: formatted.length,
      lowStockCount,
      items: formatted
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/inventory/:id or PUT /api/inventory/admin/:id
 * @desc    Manual stock and threshold update for an inventory item (Admin Only)
 */
const handleInventoryUpdate = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, threshold, price, name } = req.body;

    const existing = await db.Inventory.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }

    const updatePayload = {};
    if (stock !== undefined) updatePayload.stock = Math.max(0, Number(stock));
    if (threshold !== undefined) updatePayload.threshold = Math.max(0, Number(threshold));
    if (price !== undefined) updatePayload.price = Math.max(0, Number(price));
    if (name !== undefined) updatePayload.name = name.trim();

    const updated = await db.Inventory.findByIdAndUpdate(id, updatePayload, { new: true });

    // Broadcast inventory update via socket.io
    if (ioInstance) {
      const allInventory = await db.Inventory.find();
      ioInstance.emit('inventory_updated', allInventory);
    }

    // Trigger threshold check if stock or threshold changed
    let auditResult = null;
    if (stock !== undefined || threshold !== undefined) {
      auditResult = await checkStockThresholdsAndNotify();
    }

    res.json({
      success: true,
      message: `Inventory item "${updated.name}" updated successfully.`,
      item: updated,
      auditResult
    });
  } catch (error) {
    console.error('Inventory update error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

router.put('/:id', protect, adminOnly, handleInventoryUpdate);
router.put('/admin/:id', protect, adminOnly, handleInventoryUpdate);

/**
 * @route   POST /api/inventory/audit or POST /api/inventory/admin/audit
 * @desc    Manually trigger scheduled stock threshold check & email notification (Admin Only)
 */
const handleAudit = async (req, res) => {
  try {
    const result = await checkStockThresholdsAndNotify(true);
    res.json({
      success: true,
      message: result.triggered 
        ? `Alert triggered! ${result.count} item(s) are below threshold. Admin email sent.`
        : 'All inventory items are currently above threshold levels.',
      result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

router.post('/audit', protect, adminOnly, handleAudit);
router.post('/admin/audit', protect, adminOnly, handleAudit);

/**
 * @route   GET /api/inventory/alerts or GET /api/inventory/admin/alerts
 * @desc    Get history of threshold alerts sent (Admin Only)
 */
const handleGetAlerts = async (req, res) => {
  try {
    const alerts = await db.Alert.find();
    res.json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

router.get('/alerts', protect, adminOnly, handleGetAlerts);
router.get('/admin/alerts', protect, adminOnly, handleGetAlerts);

export default router;
