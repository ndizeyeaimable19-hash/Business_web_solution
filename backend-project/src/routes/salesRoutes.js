/**
 * Sales Routes — /api/sales
 *
 * RBAC:
 *   GET (read)           → all roles
 *   POST (create sale)   → admin + sales_manager
 *   PUT  (update sale)   → admin + sales_manager
 *   DELETE               → admin only
 */

const express = require('express');
const router  = express.Router();
const {
  getAllSales, getSaleById, createSale,
  updateSale, deleteSale, getSalesStats,
} = require('../controllers/salesController');
const { isAuthenticated }         = require('../middleware/authMiddleware');
const { isAnyRole, isAdminOrSalesManager, isAdmin } = require('../middleware/roleMiddleware');

router.use(isAuthenticated);

// Read — any role
router.get('/stats', isAnyRole,             getSalesStats);
router.get('/',      isAnyRole,             getAllSales);
router.get('/:id',   isAnyRole,             getSaleById);

// Create / Update — admin + sales_manager
router.post('/',   isAdminOrSalesManager,   createSale);
router.put('/:id', isAdminOrSalesManager,   updateSale);

// Delete — admin only
router.delete('/:id', isAdmin,              deleteSale);

module.exports = router;
