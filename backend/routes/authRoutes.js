import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { db } from '../config/db.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/mailer.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const generateToken = (id, email, role) => {
  return jwt.sign(
    { id, email, role },
    process.env.JWT_SECRET || 'super_secret_slicehaven_jwt_token_key_2026',
    { expiresIn: '7d' }
  );
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user with email verification
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, address, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await db.User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create user (role: 'user', isVerified: false)
    const newUser = await db.User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user',
      isVerified: false,
      verificationToken,
      address: address || '',
      phone: phone || ''
    });

    // Send verification email
    const emailResult = await sendVerificationEmail(newUser.email, newUser.name, verificationToken);

    res.status(201).json({
      success: true,
      message: 'Registration successful! A verification email has been sent to your address. Please verify to log in.',
      verificationToken, // Provided for instant 1-click test mode in frontend
      verifyUrl: emailResult.verifyUrl,
      previewUrl: emailResult.previewUrl,
      user: {
        id: newUser._id || newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isVerified: false
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Registration failed: ' + error.message });
  }
});

/**
 * @route   POST /api/auth/verify-email or GET /api/auth/verify-email
 * @desc    Verify email with token
 */
const handleEmailVerification = async (req, res) => {
  try {
    const token = req.query.token || req.body.token;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Verification token is required.' });
    }

    const user = await db.User.findOne({ verificationToken: token });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification token.' });
    }

    // Mark verified
    await db.User.findByIdAndUpdate(user._id || user.id, {
      isVerified: true,
      verificationToken: null
    });

    res.json({
      success: true,
      message: 'Email successfully verified! You can now log in to SliceHaven.',
      email: user.email
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ success: false, message: 'Email verification failed: ' + error.message });
  }
};

router.get('/verify-email', handleEmailVerification);
router.post('/verify-email', handleEmailVerification);

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Resend verification link
 */
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    const user = await db.User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email.' });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: 'This email is already verified. You can log in.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    await db.User.findByIdAndUpdate(user._id || user.id, { verificationToken });

    const emailResult = await sendVerificationEmail(user.email, user.name, verificationToken);

    res.json({
      success: true,
      message: 'Verification link resent to your email.',
      verificationToken,
      verifyUrl: emailResult.verifyUrl,
      previewUrl: emailResult.previewUrl
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & return JWT
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    const user = await db.User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Check email verification requirement
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        isVerified: false,
        message: 'Your email is not verified yet. Please click the link sent to your email or resend verification.',
        email: user.email
      });
    }

    const token = generateToken(user._id || user.id, user.email, user.role);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed: ' + error.message });
  }
});

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Send password reset email link
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please enter your account email.' });
    }

    const user = await db.User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Security best practice: don't reveal non-existence, but inform friendly
      return res.json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    // Generate reset token and 1-hour expiry
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetPasswordExpires = new Date(Date.now() + 3600000).toISOString(); // 1 hour

    await db.User.findByIdAndUpdate(user._id || user.id, {
      resetPasswordToken: resetToken,
      resetPasswordExpires
    });

    const emailResult = await sendPasswordResetEmail(user.email, user.name, resetToken);

    res.json({
      success: true,
      message: 'Password reset link sent to your email!',
      resetToken, // Dev/Test helper
      resetUrl: emailResult.resetUrl,
      previewUrl: emailResult.previewUrl
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password using token
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Token and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const user = await db.User.findOne({ resetPasswordToken: token });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    }

    // Check expiry
    if (user.resetPasswordExpires && new Date(user.resetPasswordExpires) < new Date()) {
      return res.status(400).json({ success: false, message: 'Password reset token has expired. Please request a new one.' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await db.User.findByIdAndUpdate(user._id || user.id, {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null
    });

    res.json({
      success: true,
      message: 'Password successfully reset! You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current authenticated user profile
 */
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

export default router;
