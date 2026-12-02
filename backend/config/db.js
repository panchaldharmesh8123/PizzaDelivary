import mongoose from 'mongoose';
import User from '../models/User.js';
import Inventory from '../models/Inventory.js';
import Pizza from '../models/Pizza.js';
import Order from '../models/Order.js';
import Alert from '../models/Alert.js';
import { UserStore, InventoryStore, PizzaStore, OrderStore, AlertStore, loadData } from './dataStore.js';

let isMongoConnected = false;
let dbInitialized = false;

function isServerlessEnv() {
  return !!(
    process.env.NETLIFY ||
    process.env.NETLIFY_BLOBS_CONTEXT ||
    process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

export const connectDB = async () => {
  if (dbInitialized) return isMongoConnected;

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pizza_delivery';
  const isLocalMongoUri = uri.includes('127.0.0.1') || uri.includes('localhost');

  // Skip attempting localhost MongoDB inside serverless environments (use Netlify Blobs / JSON store directly)
  if (isServerlessEnv() && (!process.env.MONGODB_URI || isLocalMongoUri)) {
    isMongoConnected = false;
    dbInitialized = true;
    await loadData();
    console.log('☁️ Running in Serverless Mode with Netlify Blobs persistence.');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000
    });
    isMongoConnected = true;
    dbInitialized = true;
    console.log(`🚀 MongoDB Connected: ${conn.connection.host}`);
    await seedMongoFromDataStore();
    return true;
  } catch (error) {
    isMongoConnected = false;
    dbInitialized = true;
    console.warn(`⚠️ MongoDB connection unavailable (${error.message}).`);
    console.log(`📦 Seamlessly running on High-Performance Data Store (Netlify Blobs / data/db.json).`);
    return false;
  }
};

export const getDbStatus = () => ({
  mode: isMongoConnected ? 'MongoDB' : (isServerlessEnv() ? 'Netlify_Blobs' : 'JSON_DataStore'),
  connected: true
});

async function seedMongoFromDataStore() {
  try {
    const data = await loadData();
    const countUsers = await User.countDocuments();
    if (countUsers === 0 && data.users?.length) {
      await User.insertMany(data.users);
      console.log('✅ Seeded users into MongoDB');
    }

    const countInventory = await Inventory.countDocuments();
    const invItems = data.inventory || data.ingredients || [];
    if (countInventory === 0 && invItems.length) {
      await Inventory.insertMany(invItems);
      console.log(`✅ Seeded ${invItems.length} inventory items into MongoDB`);
    }

    const countPizzas = await Pizza.countDocuments();
    if (countPizzas === 0 && data.pizzas?.length) {
      await Pizza.insertMany(data.pizzas);
      console.log('✅ Seeded pizzas into MongoDB');
    }
  } catch (err) {
    console.error('Error seeding MongoDB:', err.message);
  }
}

// Unified Database Provider
export const db = {
  get User() {
    return isMongoConnected ? User : UserStore;
  },
  get Inventory() {
    return isMongoConnected ? Inventory : InventoryStore;
  },
  get Pizza() {
    return isMongoConnected ? Pizza : PizzaStore;
  },
  get Order() {
    return isMongoConnected ? Order : OrderStore;
  },
  get Alert() {
    return isMongoConnected ? Alert : AlertStore;
  }
};

export default connectDB;
