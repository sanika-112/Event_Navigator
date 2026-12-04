const mongoose = require('mongoose');

let mongod = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventnavigator';

  // Attempt connection with primary URI
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // Quick timeout to failover if local mongod is not running
    });
    console.log(`[Database] MongoDB Connected to host: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.warn(`[Database] Primary MongoDB connection failed (${err.message}).`);

    if (process.env.NODE_ENV === 'production') {
      console.error('[Database] Refusing to fall back to in-memory MongoDB in production.');
      throw err;
    }

    // Automatic fallback to embedded MongoDB Memory Server for instant development readiness
    try {
      console.log('[Database] Starting embedded MongoDB server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongod = await MongoMemoryServer.create({
        instance: {
          dbName: 'eventnavigator',
        },
      });
      const inMemoryUri = mongod.getUri();
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`[Database] Connected to embedded MongoDB at: ${inMemoryUri}`);
      return conn;
    } catch (fallbackErr) {
      console.error('[Database] Failed to initialize embedded MongoDB:', fallbackErr.message);
      throw fallbackErr;
    }
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
    console.log('[Database] MongoDB connection closed');
  } catch (err) {
    console.error('[Database] Error closing DB connection:', err.message);
  }
};

module.exports = { connectDB, disconnectDB };
