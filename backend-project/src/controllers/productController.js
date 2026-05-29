/**
 * Product Controller
 * CRUD operations for products
 */

const Product = require('../models/Product');
const StockStatus = require('../models/StockStatus');

// ─── GET /api/products ────────────────────────────────────────────────────────
const getAllProducts = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;

    // Build filter query
    const filter = { isActive: true };
    if (search) {
      filter.productName = { $regex: search, $options: 'i' };
    }
    if (category && category !== 'All') {
      filter.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'asc' ? 1 : -1;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/products/:id ────────────────────────────────────────────────────
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── POST /api/products ───────────────────────────────────────────────────────
const createProduct = async (req, res) => {
  try {
    const { productName, category, quantity, unitPrice, description } = req.body;

    // Create product (totalPrice auto-calculated in pre-save hook)
    const product = new Product({
      productName,
      category,
      quantity,
      unitPrice,
      description,
      imageUrl: req.file ? `/uploads/products/${req.file.filename}` : '',
    });

    await product.save();

    // Auto-create StockStatus record for this product
    const stockStatus = new StockStatus({
      productId: product._id,
      availableQuantity: quantity,
      soldQuantity: 0,
      remainingQuantity: quantity,
    });
    await stockStatus.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── PUT /api/products/:id ────────────────────────────────────────────────────
const updateProduct = async (req, res) => {
  try {
    const { productName, category, quantity, unitPrice, description } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Update fields
    product.productName = productName || product.productName;
    product.category = category || product.category;
    product.quantity = quantity !== undefined ? quantity : product.quantity;
    product.unitPrice = unitPrice !== undefined ? unitPrice : product.unitPrice;
    product.description = description || product.description;
    if (req.file) {
      product.imageUrl = `/uploads/products/${req.file.filename}`;
    }
    // totalPrice recalculated in pre-save hook

    await product.save();

    // Update StockStatus available quantity
    await StockStatus.findOneAndUpdate(
      { productId: product._id },
      { availableQuantity: product.quantity },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── DELETE /api/products/:id ─────────────────────────────────────────────────
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Soft delete
    product.isActive = false;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/products/stats ──────────────────────────────────────────────────
const getProductStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const lowStockProducts = await Product.find({
      isActive: true,
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
    }).select('productName quantity lowStockThreshold category');

    const categoryStats = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, totalValue: { $sum: '$totalPrice' } } },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: { totalProducts, lowStockProducts, categoryStats },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, getProductStats };
