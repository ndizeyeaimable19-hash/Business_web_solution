/**
 * Stock Routes — /api/stock
 *
 * RBAC:
 *   GET (read)           → all roles
 *   PUT (update stock)   → admin + store_manager
 *   DELETE               → admin only
 */

const express = require('express');
const router  = express.Router();
const {
  getAllStock, getStockById, getStockByProduct,
  updateStock, deleteStock, getStockSummary,
} = require('../controllers/stockController');
const { isAuthenticated }         = require('../middleware/authMiddleware');
const { isAnyRole, isAdminOrStoreManager, isAdmin } = require('../middleware/roleMiddleware');

router.use(isAuthenticated);

// Read — any role
router.get('/summary',              isAnyRole,             getStockSummary);
router.get('/',                     isAnyRole,             getAllStock);
router.get('/product/:productId',   isAnyRole,             getStockByProduct);
router.get('/:id',                  isAnyRole,             getStockById);

// Update — admin + store_manager
router.put('/:id',                  isAdminOrStoreManager, updateStock);

// Delete — admin only
router.delete('/:id',               isAdmin,               deleteStock);

module.exports = router;
