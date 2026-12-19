const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  let conn;
  try {
    conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
  } catch (error) {
    const isSrvRefused =
      mongoUri.startsWith('mongodb+srv://') &&
      /query(Srv|Txt)\s+ECONNREFUSED/i.test(error.message || '');

    if (!isSrvRefused) {
      throw error;
    }

    // Windows/Node c-ares can default to 127.0.0.1 and refuse SRV lookups; retry with public DNS.
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
  }

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
