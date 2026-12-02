import express from 'express';
import { db } from '../config/db.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = express.Router();

/**
 * @route   GET /api/pizzas
 * @desc    Get all available pizza varieties for the catalog
 */
router.get('/', async (req, res) => {
  try {
    const pizzas = await db.Pizza.find();
    res.json({
      success: true,
      count: pizzas.length,
      pizzas
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/pizzas/:id
 * @desc    Get single pizza details
 */
router.get('/:id', async (req, res) => {
  try {
    const pizza = await db.Pizza.findById(req.params.id);
    if (!pizza) {
      return res.status(404).json({ success: false, message: 'Pizza not found.' });
    }
    res.json({ success: true, pizza });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/admin/pizzas
 * @desc    Add new pizza variety (Admin Only)
 */
router.post('/admin', protect, adminOnly, async (req, res) => {
  try {
    const { name, description, price, category, image, base, sauce, cheese, veggies, ingredients } = req.body;
    if (!name || !price || !base || !sauce || !cheese) {
      return res.status(400).json({ success: false, message: 'Please provide name, price, base, sauce, and cheese.' });
    }

    const newPizza = await db.Pizza.create({
      name,
      description: description || 'Artisanal gourmet recipe.',
      price: Number(price),
      category: category || 'Veg',
      image: image || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
      base,
      sauce,
      cheese,
      veggies: veggies || [],
      ingredients: ingredients || [base, sauce, cheese, ...(veggies || [])],
      rating: 4.8,
      isPopular: false
    });

    res.status(201).json({ success: true, pizza: newPizza });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
