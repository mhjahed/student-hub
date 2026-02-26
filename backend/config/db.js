const mongoose = require('mongoose');
const colors = require('colors');

const connectDB = async () => {
  try {
    mongoose.set('strictQuery', false);
    
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Modern Mongoose 8.x doesn't need these options
      // but adding for clarity
    });

    console.log(`\n${'═'.repeat(60)}`.cyan);
    console.log(`📦 MongoDB Connected Successfully!`.green.bold);
    console.log(`${'─'.repeat(60)}`.cyan);
    console.log(`   Host: ${conn.connection.host}`.white);
    console.log(`   Database: ${conn.connection.name}`.white);
    console.log(`   Port: ${conn.connection.port}`.white);
    console.log(`${'═'.repeat(60)}\n`.cyan);

    // Connection event listeners
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB connection error: ${err}`.red);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected'.yellow);
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected'.green);
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed due to app termination'.yellow);
      process.exit(0);
    });

  } catch (error) {
    console.error(`\n❌ Database Connection Error:`.red.bold);
    console.error(`   ${error.message}`.red);
    console.log(`\n💡 Troubleshooting Tips:`.yellow);
    console.log(`   1. Make sure MongoDB is running`.white);
    console.log(`   2. Check your MONGO_URI in .env file`.white);
    console.log(`   3. Verify network connectivity\n`.white);
    process.exit(1);
  }
};

module.exports = connectDB;