import mongoose from 'mongoose';
import 'dotenv/config';

const mongodb_uri=process.env.MONGODB_URI;
const db=process.env.DB;

const mongodb = async function () {
  try {
    if (!mongodb_uri || !db) throw new Error('MONGODB_URI and DB are required');
    // Keep Atlas query parameters intact; select the database with the driver.
    await mongoose.connect(mongodb_uri, { dbName: db, serverSelectionTimeoutMS: 10000 });
    console.log('connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

export default mongodb;
