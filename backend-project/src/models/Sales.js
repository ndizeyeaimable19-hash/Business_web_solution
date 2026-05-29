/**
 * Sales Model
 * Records every sale transaction linked to a product
 */

const mongoose = require('mongoose');

const salesSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product', // Foreign key reference to Product
      required: [true, 'Product reference is required'],
    },
    soldQuantity: {
      type: Number,
      required: [true, 'Sold quantity is required'],
      min: [1, 'Sold quantity must be at least 1'],
    },
    soldUnitPrice: {
      type: Number,
      required: [true, 'Sold unit price is required'],
      min: [0, 'Sold unit price cannot be negative'],
    },
    soldTotalPrice: {
      type: Number,
      // Auto-calculated: soldQuantity × soldUnitPrice
    },
    salesDate: {
      type: Date,
      required: [true, 'Sales date is required'],
      default: Date.now,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Who recorded this sale
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save Hook: Auto-calculate soldTotalPrice ─────────────────────────────
salesSchema.pre('save', function (next) {
  this.soldTotalPrice = this.soldQuantity * this.soldUnitPrice;
  next();
});

// ─── Index for faster date-based queries (reports) ───────────────────────────
salesSchema.index({ salesDate: -1 });
salesSchema.index({ productId: 1, salesDate: -1 });

module.exports = mongoose.model('Sales', salesSchema);
