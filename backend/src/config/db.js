const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing');
  }

  // Avoid reconnect storms in dev
  if (mongoose.connection.readyState === 1) return;

  await mongoose.connect(uri, {
    autoIndex: process.env.NODE_ENV !== 'production'
  });

  // eslint-disable-next-line no-console
  console.log('MongoDB connected');
}

module.exports = { connectDB };

