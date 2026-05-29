/**
 * Product Model
 * Stores electronic devices and accessories inventory
 */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: [
        'Smartphones',
        'Laptops',
        'Tablets',
        'Accessories',
        'Audio',
        'Cameras',
        'Gaming',
        'Networking',
        'Storage',
        'Other',
      ],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    totalPrice: {
      type: Number,
      // Auto-calculated: quantity × unitPrice
    },
    imageUrl: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lowStockThreshold: {
      type: Number,
      default: 5, // Alert when stock falls below this
    },
  },
  {
    timestamps: true,
  }
);

// ─── Pre-save Hook: Auto-calculate totalPrice ─────────────────────────────────
productSchema.pre('save', function (next) {
  this.totalPrice = this.quantity * this.unitPrice;
  next();
});

// ─── Pre-update Hook: Recalculate totalPrice on update ───────────────────────
productSchema.pre(['findOneAndUpdate', 'updateOne', 'updateMany'], function (next) {
  const update = this.getUpdate();
  if (update.quantity !== undefined || update.unitPrice !== undefined) {
    // Will be recalculated in controller since we need both values
  }
  next();
});

// ─── Virtual: Check if product is low on stock ───────────────────────────────
productSchema.virtual('isLowStock').get(function () {
  return this.quantity <= this.lowStockThreshold;
});

// Enable virtuals in JSON output
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
