/**
 * User Controller — Admin Only
 * Full CRUD for user management
 */

const User    = require('../models/User');
const bcrypt  = require('bcryptjs');

// ─── GET /api/users ───────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select('-password -__v')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: users, total: users.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/users/:id ───────────────────────────────────────────────────────
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -__v');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/users ──────────────────────────────────────────────────────────
const createUser = async (req, res) => {
  try {
    const { username, password, fullName, email, role } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    const exists = await User.findOne({ username: username.trim() });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Username already taken.' });
    }

    const user = new User({
      username: username.trim(),
      password,                        // hashed by pre-save hook
      fullName: fullName?.trim() || '',
      email:    email?.trim().toLowerCase() || '',
      role:     role || 'sales_manager',
      isActive: true,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: user.toSafeObject(),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Username already exists.' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/users/:id ───────────────────────────────────────────────────────
const updateUser = async (req, res) => {
  try {
    const { fullName, email, role, isActive } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Prevent admin from demoting themselves
    if (
      req.params.id === req.session.userId &&
      role && role !== 'admin'
    ) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role.',
      });
    }

    if (fullName  !== undefined) user.fullName = fullName.trim();
    if (email     !== undefined) user.email    = email.trim().toLowerCase();
    if (role      !== undefined) user.role     = role;
    if (isActive  !== undefined) user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      data: user.toSafeObject(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── DELETE /api/users/:id ────────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.session.userId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account.',
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.status(200).json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/users/:id/reset-password ───────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.password = newPassword;   // pre-save hook re-hashes
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, resetPassword };
