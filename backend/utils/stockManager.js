import { db } from '../config/db.js';
import { sendLowStockAlertEmail } from './mailer.js';

let ioInstance = null;

export function setSocketIO(io) {
  ioInstance = io;
}

/**
 * Validate that sufficient inventory stock exists before taking an order
 */
export async function validateOrderStock(items) {
  const inventory = await db.Inventory.find();
  const inventoryMap = new Map();
  inventory.forEach(item => {
    inventoryMap.set(item.name.toLowerCase().trim(), item);
    inventoryMap.set(item._id ? item._id.toString() : '', item);
    if (item.id) inventoryMap.set(item.id.toString(), item);
  });

  const requiredUsage = new Map(); // name -> quantity needed

  for (const item of items) {
    const qty = Number(item.quantity) || 1;

    // Check Base
    if (item.base) {
      const bKey = item.base.toLowerCase().trim();
      requiredUsage.set(bKey, (requiredUsage.get(bKey) || 0) + qty);
    }
    // Check Sauce
    if (item.sauce) {
      const sKey = item.sauce.toLowerCase().trim();
      requiredUsage.set(sKey, (requiredUsage.get(sKey) || 0) + qty);
    }
    // Check Cheese
    if (item.cheese) {
      const cKey = item.cheese.toLowerCase().trim();
      requiredUsage.set(cKey, (requiredUsage.get(cKey) || 0) + qty);
    }
    // Check Veggies
    if (Array.isArray(item.veggies)) {
      for (const veg of item.veggies) {
        const vKey = veg.toLowerCase().trim();
        requiredUsage.set(vKey, (requiredUsage.get(vKey) || 0) + qty);
      }
    }
  }

  // Check each requirement against current stock
  const outOfStockItems = [];
  for (const [name, qtyNeeded] of requiredUsage.entries()) {
    const invItem = inventoryMap.get(name);
    if (!invItem) {
      // If item not found in exact inventory table, skip or flag
      continue;
    }
    if (invItem.stock < qtyNeeded) {
      outOfStockItems.push({
        name: invItem.name,
        category: invItem.category,
        available: invItem.stock,
        needed: qtyNeeded
      });
    }
  }

  if (outOfStockItems.length > 0) {
    return {
      valid: false,
      error: `Insufficient stock for: ${outOfStockItems.map(i => `${i.name} (only ${i.available} left, needed ${i.needed})`).join(', ')}`,
      outOfStockItems
    };
  }

  return { valid: true };
}

/**
 * Decrement inventory stock after order is paid/confirmed
 */
export async function decrementStockForOrder(items) {
  const inventory = await db.Inventory.find();
  const updatedItems = [];

  for (const item of items) {
    const qty = Number(item.quantity) || 1;
    const ingredientsToDeduct = [];

    if (item.base) ingredientsToDeduct.push(item.base);
    if (item.sauce) ingredientsToDeduct.push(item.sauce);
    if (item.cheese) ingredientsToDeduct.push(item.cheese);
    if (Array.isArray(item.veggies)) {
      ingredientsToDeduct.push(...item.veggies);
    }

    for (const ingName of ingredientsToDeduct) {
      const target = inventory.find(i => 
        i.name.toLowerCase().trim() === ingName.toLowerCase().trim() ||
        i._id === ingName ||
        i.id === ingName
      );

      if (target) {
        const newStock = Math.max(0, target.stock - qty);
        target.stock = newStock;
        await db.Inventory.findByIdAndUpdate(target._id || target.id, { stock: newStock });
        updatedItems.push(target);
      }
    }
  }

  // Emit real-time inventory update via socket.io
  if (ioInstance) {
    const allInventory = await db.Inventory.find();
    ioInstance.emit('inventory_updated', allInventory);
  }

  // Check if any items dropped below threshold
  await checkStockThresholdsAndNotify();

  return updatedItems;
}

/**
 * Audit inventory levels against safety thresholds and send email notification
 */
export async function checkStockThresholdsAndNotify(manualTrigger = false) {
  try {
    const inventory = await db.Inventory.find();
    const lowStockItems = inventory.filter(item => item.stock < item.threshold);

    if (lowStockItems.length === 0) {
      return { triggered: false, count: 0, items: [] };
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@slicehaven.com';

    // Record alert in store
    const alertRecord = await db.Alert.create({
      items: lowStockItems.map(i => ({
        id: i._id || i.id,
        name: i.name,
        category: i.category,
        stock: i.stock,
        threshold: i.threshold
      })),
      recipient: adminEmail,
      emailStatus: 'sent',
      message: `${lowStockItems.length} inventory item(s) are below safety threshold.`
    });

    // Send email alert via nodemailer
    const emailResult = await sendLowStockAlertEmail(adminEmail, lowStockItems);

    // Notify connected Admin UI via Socket.io
    if (ioInstance) {
      ioInstance.to('admin_room').emit('inventory_alert', {
        alert: alertRecord,
        lowStockItems,
        emailResult
      });
    }

    console.log(`[Threshold Monitor] Low stock alert dispatched for ${lowStockItems.length} item(s).`);
    return {
      triggered: true,
      count: lowStockItems.length,
      items: lowStockItems,
      emailResult
    };
  } catch (error) {
    console.error('Error during inventory threshold audit:', error);
    return { triggered: false, error: error.message };
  }
}
