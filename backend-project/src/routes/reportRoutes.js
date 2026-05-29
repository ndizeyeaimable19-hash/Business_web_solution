/**
 * Report Routes — /api/reports
 *
 * RBAC:
 *   dashboard  → all roles (filtered by role in controller)
 *   sales      → all roles
 *   stock      → all roles
 */

const express = require('express');
const router  = express.Router();
const {
  getDailySalesReport,
  getDailyStockReport,
  getDashboardStats,
} = require('../controllers/reportController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const { isAnyRole }       = require('../middleware/roleMiddleware');

router.use(isAuthenticated, isAnyRole);

router.get('/dashboard', getDashboardStats);
router.get('/sales',     getDailySalesReport);
router.get('/stock',     getDailyStockReport);

module.exports = router;
