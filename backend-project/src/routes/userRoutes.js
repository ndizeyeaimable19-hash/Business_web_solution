/**
 * User Management Routes — Admin Only
 * /api/users
 */

const express = require('express');
const router  = express.Router();
const {
  getAllUsers, getUserById, createUser,
  updateUser, deleteUser, resetPassword,
} = require('../controllers/userController');
const { isAuthenticated }  = require('../middleware/authMiddleware');
const { isAdmin }          = require('../middleware/roleMiddleware');

// All user-management routes require authentication AND admin role
router.use(isAuthenticated, isAdmin);

router.get('/',                    getAllUsers);
router.get('/:id',                 getUserById);
router.post('/',                   createUser);
router.put('/:id',                 updateUser);
router.delete('/:id',              deleteUser);
router.put('/:id/reset-password',  resetPassword);

module.exports = router;
