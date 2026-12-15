const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./db/userModel');

// Tu dong ket thuc neu ket noi bi treo
const timeout = setTimeout(() => {
  console.error('TIMEOUT: MongoDB connection is stuck!');
  console.error('Mongoose cannot complete the connection.');
  process.exit(2);
}, 20000);

async function checkMongo() {
  let exitCode = 0;

  try {
    if (!process.env.DB_URL) {
      throw new Error('DB_URL is missing!');
    }

    console.log('Connecting to MongoDB Atlas...');

    await mongoose.connect(process.env.DB_URL, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 5000,
      family: 4,
    });

    console.log('MongoDB connected successfully!');

    const count = await User.countDocuments();

    console.log('Total users:', count);
  } catch (error) {
    console.error('Connection failed!');
    console.error('Error:', error.name);
    console.error('Message:', error.message);
    exitCode = 1;
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }

    clearTimeout(timeout);
    process.exit(exitCode);
  }
}

checkMongo();
