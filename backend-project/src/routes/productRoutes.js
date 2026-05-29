/**
 * Product Routes — /api/products
 *
 * RBAC:
 *   GET  (read)          → all roles
 *   POST / PUT / DELETE  → admin + store_manager only
 */

const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const {
  getAllProducts, getProductById, createProduct,
  updateProduct, deleteProduct, getProductStats,
} = require('../controllers/productController');
const { isAuthenticated }         = require('../middleware/authMiddleware');
const { isAnyRole, isAdminOrStoreManager } = require('../middleware/roleMiddleware');

// Multer — image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, '../../uploads/products')),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /jpeg|jpg|png|gif|webp/.test(path.extname(file.originalname).toLowerCase());
    cb(ok ? null : new Error('Images only'), ok);
  },
});

// All routes require authentication
router.use(isAuthenticated);

// Read — any authenticated role
router.get('/stats', isAnyRole, getProductStats);
router.get('/',      isAnyRole, getAllProducts);
router.get('/:id',   isAnyRole, getProductById);

// Write — admin + store_manager only
router.post('/',   upload.single('image'), isAdminOrStoreManager, createProduct);
router.put('/:id', upload.single('image'), isAdminOrStoreManager, updateProduct);
router.delete('/:id',                      isAdminOrStoreManager, deleteProduct);

module.exports = router;
