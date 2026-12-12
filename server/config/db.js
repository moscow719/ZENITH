const mongoose = require('mongoose');

const cached = global.__atelierWardrobeMongo || {
  connection: null,
  promise: null,
};

global.__atelierWardrobeMongo = cached;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  if (cached.connection && cached.connection.readyState === 1) {
    return cached.connection;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URI, { dbName: 'atelier_wardrobe' })
      .then((mongooseInstance) => {
        cached.connection = mongooseInstance.connection;
        console.log(`MongoDB Connected: ${cached.connection.host}`);
        return cached.connection;
      })
      .catch((error) => {
        cached.promise = null;
        cached.connection = null;
        throw error;
      });
  }

  return cached.promise;
};

module.exports = connectDB;
