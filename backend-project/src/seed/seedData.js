/**
 * Seed Data Script
 * Run: npm run seed
 *
 * Creates the 3 required RBAC users + sample products + stock + sales
 *
 * Credentials (as per spec):
 *   Admin:         admin        / Admin@123
 *   Store Manager: storemanager / Store@123
 *   Sales Manager: salesmanager / Sales@123
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose   = require('mongoose');
const bcrypt     = require('bcryptjs');
const User       = require('../models/User');
const Product    = require('../models/Product');
const Sales      = require('../models/Sales');
const StockStatus = require('../models/StockStatus');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding…');

    // ── Clear all collections ──────────────────────────────────────────────────
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Sales.deleteMany({}),
      StockStatus.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // ── Users ──────────────────────────────────────────────────────────────────
    const userDefs = [
      {
        username: 'admin',
        password: 'Admin@123',
        role:     'admin',
        fullName: 'System Administrator',
        email:    'admin@dabenterprise.rw',
      },
      {
        username: 'storemanager',
        password: 'Store@123',
        role:     'store_manager',
        fullName: 'Store Manager',
        email:    'store@dabenterprise.rw',
      },
      {
        username: 'salesmanager',
        password: 'Sales@123',
        role:     'sales_manager',
        fullName: 'Sales Manager',
        email:    'sales@dabenterprise.rw',
      },
    ];

    // Hash passwords manually here because insertMany skips pre-save hooks
    const hashedUsers = await Promise.all(
      userDefs.map(async (u) => ({
        ...u,
        password: await bcrypt.hash(u.password, 12),
        isActive: true,
      }))
    );
    const users = await User.insertMany(hashedUsers);
    console.log(`✅ Created ${users.length} users`);

    // ── Products ───────────────────────────────────────────────────────────────
    const productData = [
      { productName: 'Samsung Galaxy S24',        category: 'Smartphones',  quantity: 50, unitPrice: 850000  },
      { productName: 'iPhone 15 Pro',             category: 'Smartphones',  quantity: 30, unitPrice: 1200000 },
      { productName: 'Dell Inspiron 15',          category: 'Laptops',      quantity: 20, unitPrice: 950000  },
      { productName: 'HP Pavilion 14',            category: 'Laptops',      quantity: 15, unitPrice: 780000  },
      { productName: 'iPad Air 5',                category: 'Tablets',      quantity: 25, unitPrice: 650000  },
      { productName: 'Samsung Galaxy Tab S9',     category: 'Tablets',      quantity: 18, unitPrice: 580000  },
      { productName: 'Sony WH-1000XM5',           category: 'Audio',        quantity: 40, unitPrice: 320000  },
      { productName: 'JBL Flip 6 Speaker',        category: 'Audio',        quantity: 35, unitPrice: 95000   },
      { productName: 'Logitech MX Master 3',      category: 'Accessories',  quantity: 60, unitPrice: 85000   },
      { productName: 'Samsung 1TB SSD',           category: 'Storage',      quantity: 45, unitPrice: 120000  },
      { productName: 'TP-Link WiFi Router',       category: 'Networking',   quantity: 22, unitPrice: 75000   },
      { productName: 'Canon EOS M50 Camera',      category: 'Cameras',      quantity: 10, unitPrice: 680000  },
    ];

    const products = [];
    for (const p of productData) {
      const product = new Product(p);   // pre-save calculates totalPrice
      await product.save();
      products.push(product);
    }
    console.log(`✅ Created ${products.length} products`);

    // ── Stock Status ───────────────────────────────────────────────────────────
    const stockRecords = [];
    for (const product of products) {
      const stock = new StockStatus({
        productId:         product._id,
        availableQuantity: product.quantity,
        soldQuantity:      0,
        remainingQuantity: product.quantity,
      });
      await stock.save();
      stockRecords.push(stock);
    }
    console.log(`✅ Created ${stockRecords.length} stock records`);

    // ── Sample Sales ───────────────────────────────────────────────────────────
    const today     = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const salesData = [
      { productId: products[0]._id, soldQuantity: 3, soldUnitPrice: 850000,  salesDate: today     },
      { productId: products[1]._id, soldQuantity: 2, soldUnitPrice: 1200000, salesDate: today     },
      { productId: products[2]._id, soldQuantity: 1, soldUnitPrice: 950000,  salesDate: today     },
      { productId: products[6]._id, soldQuantity: 5, soldUnitPrice: 320000,  salesDate: yesterday },
      { productId: products[8]._id, soldQuantity: 4, soldUnitPrice: 85000,   salesDate: yesterday },
    ];

    for (const sd of salesData) {
      const sale = new Sales(sd);   // pre-save calculates soldTotalPrice
      await sale.save();

      const stock = stockRecords.find(
        (s) => s.productId.toString() === sd.productId.toString()
      );
      if (stock) {
        stock.soldQuantity      += sd.soldQuantity;
        stock.remainingQuantity  = stock.availableQuantity - stock.soldQuantity;
        await stock.save();
        await Product.findByIdAndUpdate(sd.productId, { quantity: stock.remainingQuantity });
      }
    }
    console.log(`✅ Created ${salesData.length} sales records`);

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('┌─────────────────────────────────────────────────────┐');
    console.log('│              LOGIN CREDENTIALS                      │');
    console.log('├──────────────────┬──────────────┬───────────────────┤');
    console.log('│ Role             │ Username     │ Password          │');
    console.log('├──────────────────┼──────────────┼───────────────────┤');
    console.log('│ Admin            │ admin        │ Admin@123         │');
    console.log('│ Store Manager    │ storemanager │ Store@123         │');
    console.log('│ Sales Manager    │ salesmanager │ Sales@123         │');
    console.log('└──────────────────┴──────────────┴───────────────────┘\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
