/**
 * Validation Middleware
 * Uses express-validator to validate request bodies
 */

const { body, validationResult } = require('express-validator');

// ─── Helper: Run validation and return errors ─────────────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─── Auth Validators ──────────────────────────────────────────────────────────
const validateLogin = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate,
];

// ─── Register Validator ───────────────────────────────────────────────────────
const validateRegister = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3–30 characters')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers and underscores'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number')
    .matches(/[^a-zA-Z0-9]/).withMessage('Password must contain at least one special character'),
  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match');
      return true;
    }),
  body('fullName')
    .optional()
    .trim()
    .isLength({ max: 60 }).withMessage('Full name cannot exceed 60 characters'),
  body('email')
    .optional({ checkFalsy: true })
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),
  body('role')
    .optional()
    .isIn(['admin', 'sales_manager', 'store_manager']).withMessage('Invalid role'),
  validate,
];

// ─── Product Validators ───────────────────────────────────────────────────────
const validateProduct = [
  body('productName')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ max: 100 }).withMessage('Product name cannot exceed 100 characters'),
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required'),
  body('quantity')
    .isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('unitPrice')
    .isFloat({ min: 0 }).withMessage('Unit price must be a non-negative number'),
  validate,
];

// ─── Sales Validators ─────────────────────────────────────────────────────────
const validateSale = [
  body('productId')
    .notEmpty().withMessage('Product is required')
    .isMongoId().withMessage('Invalid product ID'),
  body('soldQuantity')
    .isInt({ min: 1 }).withMessage('Sold quantity must be at least 1'),
  body('soldUnitPrice')
    .isFloat({ min: 0 }).withMessage('Sold unit price must be a non-negative number'),
  body('salesDate')
    .notEmpty().withMessage('Sales date is required')
    .isISO8601().withMessage('Invalid date format'),
  validate,
];

module.exports = { validateLogin, validateRegister, validateProduct, validateSale, validate };
