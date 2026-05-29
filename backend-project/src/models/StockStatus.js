/**
 * StockStatus Model
 * Tracks inventory levels for each product
 * Automatically updated when sales are made
 */

const mongoose = require('mongoose');

const stockStatusSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product', // Foreign key reference to Product
      required: [true, 'Product reference is required'],
      unique: true, // One stock record per product
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
    },
    soldQuantity: {
      type: Number,
      default: 0,
      min: [0, 'Sold quantity cannot be negative'],
    },
    remainingQuantity: {
      type: Number,
      // Auto-calculated: availableQuantity − soldQuantity
      min: [0, 'Remaining quantity cannot be negative'],
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save Hook: Auto-calculate remainingQuantity ─────────────────────────
stockStatusSchema.pre('save', function (next) {
  this.remainingQuantity = this.availableQuantity - this.soldQuantity;
  this.lastUpdated = new Date();
  next();
});

// ─── Index for faster product lookups ────────────────────────────────────────
stockStatusSchema.index({ productId: 1 });

module.exports = mongoose.model('StockStatus', stockStatusSchema);
