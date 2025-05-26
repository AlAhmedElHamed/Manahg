const mongoose = require('mongoose');
const { Pool } = require('pg');

// PostgreSQL Connection
const pgPool = new Pool({
  user: process.env.PG_USER || 'postgres',
  host: process.env.PG_HOST || 'localhost',
  database: process.env.PG_DATABASE || 'coursefunnels',
  password: process.env.PG_PASSWORD || 'postgres',
  port: process.env.PG_PORT || 5432,
});

// MongoDB Connection
const connectMongoDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/coursefunnels';
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Test PostgreSQL Connection
const testPgConnection = async () => {
  try {
    const res = await pgPool.query('SELECT NOW()');
    console.log('PostgreSQL connected:', res.rows[0]);
    return res;
  } catch (error) {
    console.error('PostgreSQL connection error:', error);
    return null;
  }
};

module.exports = {
  pgPool,
  connectMongoDB,
  testPgConnection
};