import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';

const router = express.Router();

const generateAdminToken = (id, email) => {
  return jwt.sign(
    { id, email, role: 'admin' },
    process.env.JWT_SECRET || 'super_secret_slicehaven_jwt_token_key_2026',
    { expiresIn: '3d' }
  );
};

/**
 * @route   POST /api/admin/auth/login
 * @desc    Dedicated Administrator Portal Login
 * @access  Admin Only (Not accessible from user registration)
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both administrator email and password.'
      });
    }

    const user = await db.User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.'
      });
    }

    // Strictly enforce role check
    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: This portal is exclusively for System Administrators. Standard users cannot log in here.'
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.'
      });
    }

    const token = generateAdminToken(user._id || user.id, user.email);

    res.json({
      success: true,
      message: 'Admin authorization successful. Welcome back!',
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Admin login failed: ' + error.message });
  }
});

export default router;
