/**
 * Auth Controller
 * Handles user registration, login, logout, and session management
 */

const User = require('../models/User');

// ─── POST /api/auth/register ──────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { username, password, fullName, email, role } = req.body;

    // Check if username already exists
    const existing = await User.findOne({ username: username.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Username already taken. Please choose a different one.',
      });
    }

    // Check email uniqueness if provided
    if (email && email.trim()) {
      const emailExists = await User.findOne({ email: email.trim().toLowerCase() });
      if (emailExists) {
        return res.status(409).json({
          success: false,
          message: 'Email address is already registered.',
        });
      }
    }

    // Create new user — password hashed automatically by pre-save hook in User model
    const user = new User({
      username: username.trim(),
      password,                          // raw; bcrypt hashes it in pre-save
      fullName: fullName?.trim() || '',
      email: email?.trim().toLowerCase() || '',
      role: role || 'sales_manager',     // default role
      isActive: true,
    });

    await user.save();

    // Auto-login: create session immediately after registration
    req.session.userId   = user._id.toString();
    req.session.username = user.username;
    req.session.userRole = user.role;

    const redirectMap = {
      admin:         '/dashboard',
      store_manager: '/products',
      sales_manager: '/sales',
    };

    res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to DAB Enterprise BWS.',
      redirectTo: redirectMap[user.role] || '/dashboard',
      user: {
        id:       user._id,
        username: user.username,
        role:     user.role,
        fullName: user.fullName,
        email:    user.email,
      },
    });
  } catch (error) {
    // Mongoose duplicate-key error (race condition safety net)
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        message: `${field === 'username' ? 'Username' : 'Email'} already exists.`,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error during registration.',
      error: error.message,
    });
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user by username
    const user = await User.findOne({ username, isActive: true });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    // Compare password with hashed password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    // Create session
    req.session.userId = user._id.toString();
    req.session.username = user.username;
    req.session.userRole = user.role;

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();

    // Role-based redirect hint for the frontend
    const redirectMap = {
      admin:         '/dashboard',
      store_manager: '/products',
      sales_manager: '/sales',
    };

    res.status(200).json({
      success: true,
      message: 'Login successful',
      redirectTo: redirectMap[user.role] || '/dashboard',
      user: {
        id:       user._id,
        username: user.username,
        role:     user.role,
        fullName: user.fullName,
        email:    user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message,
    });
  }
};

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Could not log out. Please try again.',
      });
    }
    res.clearCookie('connect.sid'); // Clear session cookie
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  });
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select('-password -__v');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// ─── GET /api/auth/check ──────────────────────────────────────────────────────
const checkSession = (req, res) => {
  if (req.session && req.session.userId) {
    return res.status(200).json({
      success: true,
      isAuthenticated: true,
      user: {
        id: req.session.userId,
        username: req.session.username,
        role: req.session.userRole,
      },
    });
  }
  res.status(200).json({
    success: true,
    isAuthenticated: false,
  });
};

// ─── POST /api/auth/forgot-password ──────────────────────────────────────────
// Step 1: User submits email → generate 6-digit OTP → return it in response
// (In production you would email it; here we return it directly for demo)
const requestOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), isActive: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No active account found with that email address.',
      });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // OTP expires in 10 minutes
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    // Save OTP (plain — compared directly; no need to hash a short-lived code)
    user.resetOtp       = otp;
    user.resetOtpExpiry = expiry;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'OTP generated successfully.',
      // Return OTP directly so the user can see it on the page
      otp,
      expiresIn: '10 minutes',
      // Mask the email for display: j***@example.com
      maskedEmail: email.replace(/(.{1})(.*)(@.*)/, '$1***$3'),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── POST /api/auth/reset-password ───────────────────────────────────────────
// Step 2: User submits email + OTP + new password → verify OTP → reset password
const verifyOtpAndReset = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, OTP and new password are required.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase(), isActive: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    // Check OTP exists
    if (!user.resetOtp) {
      return res.status(400).json({ success: false, message: 'No OTP requested. Please request a new one.' });
    }

    // Check OTP expiry
    if (new Date() > user.resetOtpExpiry) {
      user.resetOtp       = null;
      user.resetOtpExpiry = null;
      await user.save();
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    // Verify OTP
    if (user.resetOtp !== otp.trim()) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please check and try again.' });
    }

    // Reset password — pre-save hook will hash it
    user.password       = newPassword;
    user.resetOtp       = null;
    user.resetOtpExpiry = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, login, logout, getMe, checkSession, requestOtp, verifyOtpAndReset };
