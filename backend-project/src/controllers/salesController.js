/**
 * Sales Controller
 * Handles sale transactions and auto-updates stock
 */

const Sales = require('../models/Sales');
const Product = require('../models/Product');
const StockStatus = require('../models/StockStatus');

// ─── GET /api/sales ───────────────────────────────────────────────────────────
const getAllSales = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, startDate, endDate } = req.query;

    const filter = {};

    // Date range filter
    if (startDate || endDate) {
      filter.salesDate = {};
      if (startDate) filter.salesDate.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.salesDate.$lte = end;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [sales, total] = await Promise.all([
      Sales.find(filter)
        .populate('productId', 'productName category')
        .sort({ salesDate: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Sales.countDocuments(filter),
    ]);

    // Filter by product name after populate (search)
    let filteredSales = sales;
    if (search) {
      filteredSales = sales.filter((s) =>
        s.productId?.productName?.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.status(200).json({
      success: true,
      data: filteredSales,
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

// ─── GET /api/sales/:id ───────────────────────────────────────────────────────
const getSaleById = async (req, res) => {
  try {
    const sale = await Sales.findById(req.params.id).populate('productId', 'productName category unitPrice');
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }
    res.status(200).json({ success: true, data: sale });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── POST /api/sales ──────────────────────────────────────────────────────────
const createSale = async (req, res) => {
  try {
    const { productId, soldQuantity, soldUnitPrice, salesDate, notes } = req.body;

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check stock availability
    const stockStatus = await StockStatus.findOne({ productId });
    if (!stockStatus) {
      return res.status(404).json({ success: false, message: 'Stock record not found for this product' });
    }

    if (stockStatus.remainingQuantity < soldQuantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${stockStatus.remainingQuantity}, Requested: ${soldQuantity}`,
      });
    }

    // Create sale record (soldTotalPrice auto-calculated in pre-save hook)
    const sale = new Sales({
      productId,
      soldQuantity,
      soldUnitPrice,
      salesDate: salesDate || new Date(),
      notes,
      recordedBy: req.session.userId || null,
    });
    await sale.save();

    // ─── Auto-update StockStatus ──────────────────────────────────────────────
    stockStatus.soldQuantity += parseInt(soldQuantity);
    stockStatus.remainingQuantity = stockStatus.availableQuantity - stockStatus.soldQuantity;
    await stockStatus.save();

    // ─── Auto-update Product quantity ─────────────────────────────────────────
    product.quantity = stockStatus.remainingQuantity;
    await product.save();

    // Populate product info for response
    await sale.populate('productId', 'productName category');

    res.status(201).json({
      success: true,
      message: 'Sale recorded successfully',
      data: sale,
      updatedStock: {
        remainingQuantity: stockStatus.remainingQuantity,
        soldQuantity: stockStatus.soldQuantity,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── PUT /api/sales/:id ───────────────────────────────────────────────────────
const updateSale = async (req, res) => {
  try {
    const sale = await Sales.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    const { soldQuantity, soldUnitPrice, salesDate, notes } = req.body;
    const oldSoldQuantity = sale.soldQuantity;

    // Update sale fields
    sale.soldQuantity = soldQuantity !== undefined ? soldQuantity : sale.soldQuantity;
    sale.soldUnitPrice = soldUnitPrice !== undefined ? soldUnitPrice : sale.soldUnitPrice;
    sale.salesDate = salesDate || sale.salesDate;
    sale.notes = notes || sale.notes;
    await sale.save();

    // Adjust stock if quantity changed
    if (soldQuantity !== undefined && soldQuantity !== oldSoldQuantity) {
      const diff = parseInt(soldQuantity) - oldSoldQuantity;
      const stockStatus = await StockStatus.findOne({ productId: sale.productId });
      if (stockStatus) {
        stockStatus.soldQuantity += diff;
        stockStatus.remainingQuantity = stockStatus.availableQuantity - stockStatus.soldQuantity;
        await stockStatus.save();

        // Update product quantity
        await Product.findByIdAndUpdate(sale.productId, { quantity: stockStatus.remainingQuantity });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Sale updated successfully',
      data: sale,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── DELETE /api/sales/:id ────────────────────────────────────────────────────
const deleteSale = async (req, res) => {
  try {
    const sale = await Sales.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({ success: false, message: 'Sale not found' });
    }

    // Restore stock when sale is deleted
    const stockStatus = await StockStatus.findOne({ productId: sale.productId });
    if (stockStatus) {
      stockStatus.soldQuantity -= sale.soldQuantity;
      if (stockStatus.soldQuantity < 0) stockStatus.soldQuantity = 0;
      stockStatus.remainingQuantity = stockStatus.availableQuantity - stockStatus.soldQuantity;
      await stockStatus.save();

      await Product.findByIdAndUpdate(sale.productId, { quantity: stockStatus.remainingQuantity });
    }

    await Sales.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Sale deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/sales/stats ─────────────────────────────────────────────────────
const getSalesStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalSales, todaySales, totalRevenue, recentSales] = await Promise.all([
      Sales.countDocuments(),
      Sales.countDocuments({ salesDate: { $gte: today, $lt: tomorrow } }),
      Sales.aggregate([{ $group: { _id: null, total: { $sum: '$soldTotalPrice' } } }]),
      Sales.find()
        .populate('productId', 'productName category')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalSales,
        todaySales,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentSales,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAllSales, getSaleById, createSale, updateSale, deleteSale, getSalesStats };
