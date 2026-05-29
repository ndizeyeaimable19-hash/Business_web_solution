/**
 * Report Controller
 * Generates daily sales and stock status reports
 */

const Sales = require('../models/Sales');
const StockStatus = require('../models/StockStatus');
const Product = require('../models/Product');

// ─── GET /api/reports/sales ───────────────────────────────────────────────────
// Daily Sales Report: Product Name, Sold Qty, Sold Unit Price, Sold Total, Date
const getDailySalesReport = async (req, res) => {
  try {
    const { date, startDate, endDate, page = 1, limit = 50 } = req.query;

    let dateFilter = {};

    if (date) {
      // Single day report
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      dateFilter = { salesDate: { $gte: start, $lte: end } };
    } else if (startDate || endDate) {
      dateFilter.salesDate = {};
      if (startDate) {
        const s = new Date(startDate);
        s.setHours(0, 0, 0, 0);
        dateFilter.salesDate.$gte = s;
      }
      if (endDate) {
        const e = new Date(endDate);
        e.setHours(23, 59, 59, 999);
        dateFilter.salesDate.$lte = e;
      }
    } else {
      // Default: today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateFilter = { salesDate: { $gte: today, $lt: tomorrow } };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [sales, total] = await Promise.all([
      Sales.find(dateFilter)
        .populate('productId', 'productName category')
        .sort({ salesDate: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Sales.countDocuments(dateFilter),
    ]);

    // Calculate totals
    const totalRevenue = sales.reduce((sum, s) => sum + (s.soldTotalPrice || 0), 0);
    const totalUnitsSold = sales.reduce((sum, s) => sum + (s.soldQuantity || 0), 0);

    // Format report data
    const reportData = sales.map((s) => ({
      _id: s._id,
      productName: s.productId?.productName || 'Unknown',
      category: s.productId?.category || 'Unknown',
      soldQuantity: s.soldQuantity,
      soldUnitPrice: s.soldUnitPrice,
      soldTotalPrice: s.soldTotalPrice,
      salesDate: s.salesDate,
    }));

    res.status(200).json({
      success: true,
      reportType: 'Daily Sales Report',
      generatedAt: new Date(),
      data: reportData,
      summary: {
        totalTransactions: total,
        totalUnitsSold,
        totalRevenue,
      },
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

// ─── GET /api/reports/stock ───────────────────────────────────────────────────
// Daily Stock Status Report: Product Name, Stored Qty, Sold Qty, Remaining Qty
const getDailyStockReport = async (req, res) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const stockItems = await StockStatus.find()
      .populate('productId', 'productName category unitPrice totalPrice isActive lowStockThreshold')
      .sort({ updatedAt: -1 });

    // Filter active products only
    let activeStock = stockItems.filter((s) => s.productId?.isActive !== false);

    // Search filter
    if (search) {
      activeStock = activeStock.filter((s) =>
        s.productId?.productName?.toLowerCase().includes(search.toLowerCase())
      );
    }

    const total = activeStock.length;
    const paginated = activeStock.slice(skip, skip + parseInt(limit));

    // Format report data
    const reportData = paginated.map((s) => ({
      _id: s._id,
      productId: s.productId?._id,
      productName: s.productId?.productName || 'Unknown',
      category: s.productId?.category || 'Unknown',
      storedQuantity: s.availableQuantity,   // Original stock
      soldQuantity: s.soldQuantity,
      remainingQuantity: s.remainingQuantity,
      unitPrice: s.productId?.unitPrice || 0,
      isLowStock: s.remainingQuantity <= (s.productId?.lowStockThreshold || 5),
      lastUpdated: s.lastUpdated,
    }));

    // Summary
    const totalStored = activeStock.reduce((sum, s) => sum + s.availableQuantity, 0);
    const totalSold = activeStock.reduce((sum, s) => sum + s.soldQuantity, 0);
    const totalRemaining = activeStock.reduce((sum, s) => sum + s.remainingQuantity, 0);
    const lowStockCount = activeStock.filter(
      (s) => s.remainingQuantity <= (s.productId?.lowStockThreshold || 5)
    ).length;

    res.status(200).json({
      success: true,
      reportType: 'Daily Stock Status Report',
      generatedAt: new Date(),
      data: reportData,
      summary: {
        totalProducts: total,
        totalStored,
        totalSold,
        totalRemaining,
        lowStockCount,
      },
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

// ─── GET /api/reports/dashboard ──────────────────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalProducts,
      totalSales,
      revenueAgg,
      todaySalesAgg,
      stockSummary,
      recentSales,
      monthlySales,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Sales.countDocuments(),
      Sales.aggregate([{ $group: { _id: null, total: { $sum: '$soldTotalPrice' } } }]),
      Sales.aggregate([
        { $match: { salesDate: { $gte: today, $lt: tomorrow } } },
        { $group: { _id: null, total: { $sum: '$soldTotalPrice' }, count: { $sum: 1 } } },
      ]),
      StockStatus.aggregate([
        {
          $group: {
            _id: null,
            totalAvailable: { $sum: '$availableQuantity' },
            totalSold: { $sum: '$soldQuantity' },
            totalRemaining: { $sum: '$remainingQuantity' },
          },
        },
      ]),
      Sales.find({ salesDate: { $gte: today, $lt: tomorrow } })
        .populate('productId', 'productName category')
        .sort({ createdAt: -1 })
        .limit(5),
      // Monthly sales for chart (last 7 days)
      Sales.aggregate([
        {
          $match: {
            salesDate: {
              $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$salesDate' } },
            revenue: { $sum: '$soldTotalPrice' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Low stock products
    const lowStockProducts = await StockStatus.find()
      .populate({
        path: 'productId',
        match: { isActive: true },
        select: 'productName category lowStockThreshold',
      })
      .then((items) =>
        items.filter(
          (s) => s.productId && s.remainingQuantity <= (s.productId.lowStockThreshold || 5)
        )
      );

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalSales,
        totalRevenue: revenueAgg[0]?.total || 0,
        todayRevenue: todaySalesAgg[0]?.total || 0,
        todaySalesCount: todaySalesAgg[0]?.count || 0,
        stockSummary: stockSummary[0] || { totalAvailable: 0, totalSold: 0, totalRemaining: 0 },
        lowStockCount: lowStockProducts.length,
        lowStockProducts: lowStockProducts.slice(0, 5),
        recentSales,
        chartData: monthlySales,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDailySalesReport, getDailyStockReport, getDashboardStats };
