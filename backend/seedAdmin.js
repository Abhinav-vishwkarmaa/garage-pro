require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/user.model');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/garage_booking');
    console.log('Connected to MongoDB');

    const adminEmail = 'admin@garagepro.com';
    const adminPassword = 'adminpassword123';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('Admin account already exists.');
      process.exit(0);
    }

    // Create Admin
    await User.create({
      name: 'System Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'ADMIN'
    });

    console.log('------------------------------------');
    console.log('SUCCESS: Admin account created!');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log('------------------------------------');
    
    process.exit(0);
  } catch (err) {
    console.error('Error seeding admin:', err.message);
    process.exit(1);
  }
};

seedAdmin();
