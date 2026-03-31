const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    if (process.env.NODE_ENV === 'mock') {
      console.log('--- STARTING IN MOCK MODE (IN-MEMORY DB) ---');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
    }

    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in .env and MOCK mode is disabled');
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed sample data if in mock mode
    if (process.env.NODE_ENV === 'mock') {
      const User = require('../models/user.model');
      const Garage = require('../models/garage.model');
      const Service = require('../models/service.model');

      const adminExists = await User.findOne({ role: 'ADMIN' });
      if (!adminExists) {
        console.log('--- GENERATING MASSIVE MOCK DATASET ---');
        
        // 1. Create Admins (2)
        for (let i = 1; i <= 2; i++) {
          await User.create({
            name: `Admin ${i}`,
            email: `admin${i}@garagepro.com`,
            password: 'adminpassword123',
            role: 'ADMIN'
          });
        }

        // 2. Create Users (10)
        for (let i = 1; i <= 10; i++) {
          await User.create({
            name: `User ${i}`,
            email: `customer${i}@example.com`,
            password: 'password123',
            role: 'USER'
          });
        }

        // 3. Create Owners (10)
        const owners = [];
        for (let i = 1; i <= 10; i++) {
          const owner = await User.create({
            name: `Owner ${i}`,
            email: `owner${i}@example.com`,
            password: 'password123',
            role: 'GARAGE_OWNER'
          });
          owners.push(owner);
        }

        // 4. Create Garages (100) & Services
        const garageSuffixes = ['Workshop', 'Station', 'Garage', 'Motors', 'Auto Care', 'Pit Stop', 'Repair Hub', 'Speed Shop', 'Clinic', 'Zone'];
        const locations = ['Portland', 'Seattle', 'New York', 'Austin', 'San Francisco', 'Chicago', 'Miami', 'Denver', 'Houston', 'Boston'];

        for (let i = 1; i <= 100; i++) {
          const owner = owners[Math.floor(Math.random() * owners.length)];
          const name = `Pro-Unit ${i} ${garageSuffixes[i % garageSuffixes.length]}`;
          const city = locations[i % locations.length];
          
          const garage = await Garage.create({
            name,
            location: { address: `${100 + i} Engine Ave, ${city}` },
            contactNumber: `555-0${200 + i}`,
            description: `Exclusive professional unit ${i}. Specially serving the ${city} district with premium tech.`,
            owner: owner._id,
            approvalStatus: 'APPROVED'
          });

          // Create 3 UNIQUE services ONLY for this specific garage
          await Service.create([
            { 
              name: `Ultra-Specialist Service - ${name}`, 
              description: `A unique precision protocol exclusive to ${name}.`, 
              price: 150 + (i % 50), 
              garageId: garage._id 
            },
            { 
              name: `Elite Maintenance - ${name}`, 
              description: `Multi-point inspection signature series.`, 
              price: 85 + (i % 20), 
              garageId: garage._id 
            },
            { 
              name: `Dynamic Rapid Tune - ${name}`, 
              description: `Performance optimization for city driving in ${city}.`, 
              price: 220 + (i % 100), 
              garageId: garage._id 
            }
          ]);
        }

        console.log(`- Seeded 100 Garages with 300 UNIQUE, isolated services.`);
        
        console.log('-------------------------------------------');
        console.log('MOCK DATA SUMMARY:');
        console.log('Admins: admin1@garagepro.com / adminpassword123');
        console.log('Owners: owner1@example.com ... owner10@example.com');
        console.log('Users: customer1@example.com ... customer10@example.com');
        console.log('-------------------------------------------');
      }
    }
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
