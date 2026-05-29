/**
 * Server Entry Point
 * Starts the Express server after connecting to MongoDB
 */

require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Connect to MongoDB then start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log('\n🚀 ================================');
    console.log(`🚀  DAB Enterprise BWS Backend`);
    console.log(`🚀  Server running on port ${PORT}`);
    console.log(`🚀  Environment: ${process.env.NODE_ENV}`);
    console.log(`🚀  API Base: http://localhost:${PORT}/api`);
    console.log('🚀 ================================\n');
  });
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err.message);
  process.exit(1);
});
