const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const adminName = process.env.ADMIN_NAME?.trim() || 'Admin';

if (!uri) {
  console.error('Missing MONGO_URI or MONGODB_URI in server/.env');
  process.exit(1);
}

if (!adminEmail || !adminPassword) {
  console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env');
  process.exit(1);
}

async function run() {
  await mongoose.connect(uri);

  try {
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    const admin = await User.findOneAndUpdate(
      { email: adminEmail },
      {
        $set: {
          name: adminName,
          password: hashedPassword,
          role: 'admin',
          isActive: true,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    if (!admin || admin.role !== 'admin' || admin.isActive !== true) {
      throw new Error('Admin user state verification failed');
    }

    console.log('Admin user created or updated successfully.');
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(`Admin initialization failed (${error.name || 'UnknownError'}).`);
  process.exitCode = 1;
});
