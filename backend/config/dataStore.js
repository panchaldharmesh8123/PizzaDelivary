import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { getStore } from '@netlify/blobs';

const resolvedDir = (typeof import.meta !== 'undefined' && import.meta.url)
  ? path.dirname(fileURLToPath(import.meta.url))
  : path.join(process.cwd(), 'backend', 'config');
const dbFilePath = path.join(resolvedDir, '..', 'data', 'db.json');

// In-memory cache (used locally; serverless refreshes from Netlify Blobs when available)
let database = null;

const BLOB_STORE_NAME = 'slicehaven-db';
const BLOB_KEY = 'db';

function isNetlifyRuntime() {
  return !!(
    process.env.NETLIFY ||
    process.env.NETLIFY_BLOBS_CONTEXT ||
    process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

function generateId(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

function normalizeDb(data) {
  const normalized = data || { users: [], inventory: [], ingredients: [], pizzas: [], orders: [], alerts: [] };
  if (!normalized.inventory && normalized.ingredients) {
    normalized.inventory = normalized.ingredients;
  } else if (!normalized.ingredients && normalized.inventory) {
    normalized.ingredients = normalized.inventory;
  }
  if (!normalized.users) normalized.users = [];
  if (!normalized.inventory) normalized.inventory = [];
  if (!normalized.pizzas) normalized.pizzas = [];
  if (!normalized.orders) normalized.orders = [];
  if (!normalized.alerts) normalized.alerts = [];
  return normalized;
}

function readSeedFromDisk() {
  const candidates = [
    dbFilePath,
    path.join(process.cwd(), 'backend', 'data', 'db.json'),
    path.join(process.cwd(), 'data', 'db.json')
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, 'utf8');
        return normalizeDb(JSON.parse(raw));
      }
    } catch (err) {
      console.warn(`Could not read seed file at ${candidate}:`, err.message);
    }
  }
  return normalizeDb(null);
}

export async function loadData() {
  if (isNetlifyRuntime()) {
    try {
      const store = getStore({ name: BLOB_STORE_NAME, consistency: 'strong' });
      const blobData = await store.get(BLOB_KEY, { type: 'json' });
      if (blobData) {
        database = normalizeDb(blobData);
        return database;
      }
      // First-time initialization on Netlify: seed Blobs from db.json
      database = readSeedFromDisk();
      await store.setJSON(BLOB_KEY, database);
      return database;
    } catch (err) {
      console.warn('Netlify Blobs unavailable, falling back to /tmp or seed data:', err.message);
      const tmpPath = '/tmp/slicehaven_db.json';
      if (fs.existsSync(tmpPath)) {
        try {
          database = normalizeDb(JSON.parse(fs.readFileSync(tmpPath, 'utf8')));
          return database;
        } catch {}
      }
      if (!database) {
        database = readSeedFromDisk();
      }
      return database;
    }
  }

  if (database) return database;
  try {
    if (fs.existsSync(dbFilePath)) {
      const raw = fs.readFileSync(dbFilePath, 'utf8');
      database = normalizeDb(JSON.parse(raw));
    } else {
      database = normalizeDb(null);
      await saveData();
    }
  } catch (err) {
    console.error('Error loading db.json:', err);
    database = normalizeDb(null);
  }
  return database;
}

export async function saveData() {
  if (!database) return;

  if (isNetlifyRuntime()) {
    try {
      const store = getStore({ name: BLOB_STORE_NAME, consistency: 'strong' });
      await store.setJSON(BLOB_KEY, database);
      return;
    } catch (err) {
      console.warn('Error writing to Netlify Blobs, writing to /tmp fallback:', err.message);
      try {
        fs.writeFileSync('/tmp/slicehaven_db.json', JSON.stringify(database, null, 2), 'utf8');
      } catch {}
      return;
    }
  }

  try {
    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbFilePath, JSON.stringify(database, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing db.json:', err);
  }
}

// User operations
export const UserStore = {
  find: async (query = {}) => {
    const db = await loadData();
    return db.users.filter(u => Object.entries(query).every(([k, v]) => u[k] === v));
  },
  findOne: async (query = {}) => {
    const db = await loadData();
    return db.users.find(u => Object.entries(query).every(([k, v]) => u[k] === v)) || null;
  },
  findById: async (id) => {
    const db = await loadData();
    return db.users.find(u => u._id === id || u.id === id) || null;
  },
  create: async (data) => {
    const db = await loadData();
    const uid = generateId('usr');
    const newUser = {
      _id: uid,
      id: uid,
      ...data,
      isVerified: data.isVerified ?? false,
      role: data.role || 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.users.push(newUser);
    await saveData();
    return newUser;
  },
  findByIdAndUpdate: async (id, updateData, options = {}) => {
    const db = await loadData();
    const index = db.users.findIndex(u => u._id === id || u.id === id);
    if (index === -1) return null;
    db.users[index] = {
      ...db.users[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    await saveData();
    return db.users[index];
  },
  updateOne: async (query, updateData) => {
    const db = await loadData();
    const user = db.users.find(u => Object.entries(query).every(([k, v]) => u[k] === v));
    if (!user) return null;
    Object.assign(user, updateData, { updatedAt: new Date().toISOString() });
    await saveData();
    return user;
  }
};

// Inventory operations
export const InventoryStore = {
  find: async (query = {}) => {
    const db = await loadData();
    if (Object.keys(query).length === 0) return [...db.inventory];
    return db.inventory.filter(i => Object.entries(query).every(([k, v]) => i[k] === v));
  },
  findOne: async (query = {}) => {
    const db = await loadData();
    return db.inventory.find(i => Object.entries(query).every(([k, v]) => i[k] === v)) || null;
  },
  findById: async (id) => {
    const db = await loadData();
    return db.inventory.find(i => i._id === id || i.id === id) || null;
  },
  create: async (data) => {
    const db = await loadData();
    const iid = generateId('ing');
    const newItem = {
      _id: iid,
      id: iid,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.inventory.push(newItem);
    await saveData();
    return newItem;
  },
  findByIdAndUpdate: async (id, updateData) => {
    const db = await loadData();
    const index = db.inventory.findIndex(i => i._id === id || i.id === id);
    if (index === -1) return null;
    db.inventory[index] = {
      ...db.inventory[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    await saveData();
    return db.inventory[index];
  }
};

// Pizza operations
export const PizzaStore = {
  find: async (query = {}) => {
    const db = await loadData();
    if (Object.keys(query).length === 0) return [...db.pizzas];
    return db.pizzas.filter(p => Object.entries(query).every(([k, v]) => p[k] === v));
  },
  findById: async (id) => {
    const db = await loadData();
    return db.pizzas.find(p => p._id === id || p.id === id) || null;
  },
  create: async (data) => {
    const db = await loadData();
    const pid = generateId('pza');
    const newPizza = {
      _id: pid,
      id: pid,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.pizzas.push(newPizza);
    await saveData();
    return newPizza;
  }
};

// Order operations
export const OrderStore = {
  find: async (query = {}) => {
    const db = await loadData();
    let orders = [...db.orders];
    if (Object.keys(query).length > 0) {
      orders = orders.filter(o => Object.entries(query).every(([k, v]) => {
        if (k === 'user' && typeof o.user === 'object') {
          return o.user._id === v || o.user.id === v;
        }
        return o[k] === v;
      }));
    }
    return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  findById: async (id) => {
    const db = await loadData();
    return db.orders.find(o => o._id === id || o.id === id || o.orderNumber === id) || null;
  },
  findOne: async (query = {}) => {
    const db = await loadData();
    return db.orders.find(o => Object.entries(query).every(([k, v]) => o[k] === v)) || null;
  },
  create: async (data) => {
    const db = await loadData();
    const oid = generateId('ord');
    const orderNumber = data.orderNumber || `SLZ-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      _id: oid,
      id: oid,
      orderNumber,
      orderStatus: 'Order Received',
      paymentStatus: 'pending',
      ...data,
      statusHistory: data.statusHistory || [
        {
          status: 'Order Received',
          timestamp: new Date().toISOString(),
          note: 'Order successfully received in system'
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.orders.unshift(newOrder);
    await saveData();
    return newOrder;
  },
  findByIdAndUpdate: async (id, updateData) => {
    const db = await loadData();
    const index = db.orders.findIndex(o => o._id === id || o.id === id);
    if (index === -1) return null;

    const existing = db.orders[index];
    const updated = {
      ...existing,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    if (updateData.orderStatus && updateData.orderStatus !== existing.orderStatus) {
      const history = existing.statusHistory ? [...existing.statusHistory] : [];
      history.push({
        status: updateData.orderStatus,
        timestamp: new Date().toISOString(),
        note: updateData.statusNote || `Status updated to ${updateData.orderStatus}`
      });
      updated.statusHistory = history;
    }

    db.orders[index] = updated;
    await saveData();
    return updated;
  }
};

// Alert operations
export const AlertStore = {
  find: async () => {
    const db = await loadData();
    return [...(db.alerts || [])].sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));
  },
  create: async (data) => {
    const db = await loadData();
    if (!db.alerts) db.alerts = [];
    const aid = generateId('alt');
    const newAlert = {
      _id: aid,
      id: aid,
      ...data,
      sentAt: new Date().toISOString()
    };
    db.alerts.unshift(newAlert);
    await saveData();
    return newAlert;
  }
};
