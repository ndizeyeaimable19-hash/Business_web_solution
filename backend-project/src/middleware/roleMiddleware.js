/**
 * Role-Based Access Control Middleware
 *
 * Usage:
 *   requireRole('admin')                        — admin only
 *   requireRole('admin', 'store_manager')       — admin OR store_manager
 *   requireRole('admin', 'sales_manager', 'store_manager') — any role
 *
 * Role constants (matches User model enum):
 *   'admin'         — super user, full access
 *   'store_manager' — inventory / stock management
 *   'sales_manager' — sales transactions
 */

const ROLES = {
  ADMIN:         'admin',
  STORE_MANAGER: 'store_manager',
  SALES_MANAGER: 'sales_manager',
};

/**
 * requireRole(...roles)
 * Middleware factory — pass one or more allowed roles.
 * Must be used AFTER isAuthenticated.
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    // Session must exist (isAuthenticated should have caught this already)
    if (!req.session || !req.session.userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. Please log in.',
      });
    }

    const userRole = req.session.userRole;

    if (!userRole) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. No role assigned to your account.',
      });
    }

    if (!roles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires one of: ${roles.join(', ')}.`,
        yourRole: userRole,
      });
    }

    next();
  };
};

/**
 * isAdmin — shorthand middleware for admin-only routes
 */
const isAdmin = requireRole(ROLES.ADMIN);

/**
 * isAdminOrStoreManager — admin + store manager
 */
const isAdminOrStoreManager = requireRole(ROLES.ADMIN, ROLES.STORE_MANAGER);

/**
 * isAdminOrSalesManager — admin + sales manager
 */
const isAdminOrSalesManager = requireRole(ROLES.ADMIN, ROLES.SALES_MANAGER);

/**
 * isAnyRole — any authenticated role (all three)
 */
const isAnyRole = requireRole(ROLES.ADMIN, ROLES.STORE_MANAGER, ROLES.SALES_MANAGER);

module.exports = {
  requireRole,
  isAdmin,
  isAdminOrStoreManager,
  isAdminOrSalesManager,
  isAnyRole,
  ROLES,
};
