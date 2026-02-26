const colors = require('colors');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Import app and database connection
const app = require('./app');
const connectDB = require('./config/db');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...'.red.bold);
  console.error(`${err.name}: ${err.message}`.red);
  console.error(err.stack);
  process.exit(1);
});

// Connect to database
connectDB();

// Start server
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const server = app.listen(PORT, () => {
  console.log(`\n${'═'.repeat(60)}`.cyan);
  console.log(`🚀 ${'SERVER STARTED SUCCESSFULLY'.green.bold}`);
  console.log(`${'─'.repeat(60)}`.cyan);
  console.log(`   📍 Environment: ${NODE_ENV.toUpperCase().yellow}`);
  console.log(`   🌐 URL: ${'http://localhost:'.white}${PORT.toString().green}`);
  console.log(`   📚 API: ${'http://localhost:'.white}${PORT.toString().green}${'/api/v1'.cyan}`);
  console.log(`   ❤️  Health: ${'http://localhost:'.white}${PORT.toString().green}${'/health'.cyan}`);
  console.log(`${'─'.repeat(60)}`.cyan);
  console.log(`   📅 Started: ${new Date().toLocaleString().gray}`);
  console.log(`${'═'.repeat(60)}\n`.cyan);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...'.red.bold);
  console.error(`${err.name}: ${err.message}`.red);
  server.close(() => {
    process.exit(1);
  });
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM RECEIVED. Shutting down gracefully'.yellow);
  server.close(() => {
    console.log('💤 Process terminated!'.yellow);
  });
});

module.exports = server;