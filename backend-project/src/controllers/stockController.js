/**
 * Stock Status Controller
 * Manages inventory tracking
 */

const StockStatus = require('../models/StockStatus');
const Product = require('../models/Product');

// ─── GET /api/stock ───────────────────────────────────────────────────────────
const getAllStock = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [stockItems, total] = await Promise.all([
      StockStatus.find()
        .populate('productId', 'productName category unitPrice lowStockThreshold isActive')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      StockStatus.countDocuments(),
    ]);

    // Filter by product name if search provided
    let filtered = stockItems.filter((s) => s.productId?.isActive !== false);
    if (search) {
      filtered = filtered.filter((s) =>
        s.productId?.productName?.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.status(200).json({
      success: true,
      data: filtered,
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

// ─── GET /api/stock/:id ───────────────────────────────────────────────────────
const getStockById = async (req, res) => {
  try {
    const stock = await StockStatus.findById(req.params.id)
      .populate('productId', 'productName category unitPrice');
    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock record not found' });
    }
    res.status(200).json({ success: true, data: stock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/stock/product/:productId ───────────────────────────────────────
const getStockByProduct = async (req, res) => {
  try {
    const stock = await StockStatus.findOne({ productId: req.params.productId })
      .populate('productId', 'productName category unitPrice');
    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock record not found' });
    }
    res.status(200).json({ success: true, data: stock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── PUT /api/stock/:id ───────────────────────────────────────────────────────
const updateStock = async (req, res) => {
  try {
    const { availableQuantity, soldQuantity } = req.body;

    const stock = await StockStatus.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock record not found' });
    }

    if (availableQuantity !== undefined) stock.availableQuantity = availableQuantity;
    if (soldQuantity !== undefined) stock.soldQuantity = soldQuantity;
    // remainingQuantity auto-calculated in pre-save hook

    await stock.save();

    // Sync product quantity
    await Product.findByIdAndUpdate(stock.productId, { quantity: stock.remainingQuantity });

    res.status(200).json({
      success: true,
      message: 'Stock updated successfully',
      data: stock,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── DELETE /api/stock/:id ────────────────────────────────────────────────────
const deleteStock = async (req, res) => {
  try {
    const stock = await StockStatus.findByIdAndDelete(req.params.id);
    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock record not found' });
    }
    res.status(200).json({ success: true, message: 'Stock record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/stock/summary ───────────────────────────────────────────────────
const getStockSummary = async (req, res) => {
  try {
    const stockItems = await StockStatus.find()
      .populate('productId', 'productName category lowStockThreshold isActive');

    const activeStock = stockItems.filter((s) => s.productId?.isActive !== false);

    const totalAvailable = activeStock.reduce((sum, s) => sum + s.availableQuantity, 0);
    const totalSold = activeStock.reduce((sum, s) => sum + s.soldQuantity, 0);
    const totalRemaining = activeStock.reduce((sum, s) => sum + s.remainingQuantity, 0);

    const lowStockItems = activeStock.filter(
      (s) => s.remainingQuantity <= (s.productId?.lowStockThreshold || 5)
    );

    res.status(200).json({
      success: true,
      data: {
        totalAvailable,
        totalSold,
        totalRemaining,
        lowStockCount: lowStockItems.length,
        lowStockItems,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAllStock, getStockById, getStockByProduct, updateStock, deleteStock, getStockSummary };
